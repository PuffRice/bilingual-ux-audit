import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";
import {
  config,
  start,
  read,
  now,
  guard,
  hash,
  save,
  auditCheck,
  picture,
} from "./core.mjs";
import { browse, versions } from "./browser.mjs";
import { bundle, key, md } from "./report.mjs";
const [cmd, file, arg, ...ids] = process.argv.slice(2);
function importImages(c, dir, source) {
  const folder = fs.statSync(source).isDirectory();
  const list = folder
    ? fs
        .readdirSync(source)
        .filter((n) => n.endsWith(".png"))
        .sort()
        .map((file) => ({ file }))
    : read(source).images;
  guard(
    list.length && c.reviewed_redaction === true,
    "Require inspected, sanitized PNGs",
  );
  const rows = list.map((item, index) => {
    const root = fs.realpathSync(folder ? source : path.dirname(source));
    const location = fs.realpathSync(path.resolve(root, item.file));
    guard(
      location.startsWith(root + path.sep) && location.endsWith(".png"),
      "Unsafe image path",
    );
    const data = fs.readFileSync(location);
    const { width, height } = PNG.sync.read(data);
    const original = "screenshots/original/" + (index + 1) + ".png";
    fs.writeFileSync(path.join(dir, original), data);
    const scale = item.scale ?? 1;
    const checks = (c.notes || [])
      .filter((v) => v.image === index + 1)
      .map((v) => ({ ...v, pass: false, kind: "visual" }));
    return {
      original,
      hash: hash(data),
      timestamp: now(),
      scale,
      viewport: { width: width / scale, height: height / scale },
      role: item.role || "unknown",
      locale: item.locale || "unknown",
      journey: item.journey || "visual",
      step: item.step || String(index + 1),
      state: item.state || "unknown",
      route: item.route || "unknown",
      steps: ["Inspect image " + (index + 1)],
      checks,
      status: checks.length ? "fail" : "partial",
      reason: "Visual inspection only",
      redaction: "Input reviewed by operator",
    };
  });
  return { rows, skips: [] };
}
function verify(dir, before, c, result) {
  const { findings, meta } = auditCheck(before);
  const old = read(path.join(before, "coverage.json")).rows;
  guard(
    meta.mode !== "screenshot-only" &&
      meta.fixture === c.fixture &&
      meta.browserVersion === result.browserVersion,
    "Replay environment mismatch",
  );
  const same = (a, b) =>
    key(a) === key(b) &&
    a.locale === b.locale &&
    a.scale === b.scale &&
    JSON.stringify(a.steps) === JSON.stringify(b.steps);
  const out = [],
    files = Object.fromEntries(
      result.rows.filter((r) => r.original).map((r) => [r.original, r.hash]),
    );
  const report = [
    "# Verification",
    "Original run " + md(meta.run) + " • New build " + md(c.build),
  ];
  for (const f of findings) {
    const targets = old.filter((r) => r.checks?.some((q) => q.rule === f.id));
    const evidence = [];
    for (const r of targets) {
      const after = result.rows.find((a) => same(a, r) && a.original);
      const q = r.checks.find((x) => x.rule === f.id);
      const test = after?.checks.find(
        (x) =>
          x.rule === f.id &&
          x.expected === q.expected &&
          x.kind === q.kind &&
          x.selector === q.selector,
      );
      if (!test || test.pass === undefined) {
        evidence.push({ status: "blocked" });
        continue;
      }
      const previous = "screenshots/original/" + path.basename(r.original),
        next = after.original;
      for (const [dest, data] of [
        [previous, picture(before, r.original)],
        [next, picture(dir, next)],
      ]) {
        files[dest] = hash(data);
        // After captures live in a separate folder during replay.
        fs.writeFileSync(path.join(dir, dest), data);
      }
      evidence.push({
        status: test.pass ? "pass" : q.pass ? "regressed" : "fail",
        before: previous,
        after: next,
        locale: r.locale,
        viewport: r.viewport,
        role: r.role,
        step: r.step,
        actual: test.actual,
        expected: test.expected,
        measurements: test.measurements,
      });
    }
    const states = evidence.map((e) => e.status);
    const status = !states.length
      ? "not retested"
      : states.includes("regressed")
        ? "regressed"
        : states.includes("blocked")
          ? "blocked"
          : states.includes("fail")
            ? evidence.some(
                (e, i) =>
                  e.status === "pass" &&
                  targets[i].checks.some((q) => q.rule === f.id && !q.pass),
              )
              ? "partially fixed"
              : "not fixed"
            : c.verified_criteria?.includes(f.id)
              ? "fixed"
              : "partially fixed";
    out.push({ id: f.id, status, evidence });
    report.push("## " + f.id + " — " + status);
    for (const e of evidence)
      if (e.before)
        report.push(
          md(
            [
              e.locale,
              e.viewport.width,
              e.role,
              e.step,
              e.status,
              e.actual,
              "expected",
              e.expected,
            ].join(" • "),
          ) +
            " [Before](" +
            e.before +
            ") [After](" +
            e.after +
            ")",
        );
  }
  const risk =
    "Only matched checks covered. Inspect unmatched states, visual changes, axe and assistive technology manually.";
  report.push(risk);
  save(dir, "verification", {
    schema: 1,
    run: meta.run,
    build: c.build,
    results: out,
    risk,
  });
  save(dir, "coverage", result);
  save(dir, "evidence-manifest", { schema: 1, files });
  fs.writeFileSync(
    path.join(dir, "VERIFICATION_REPORT.md"),
    report.join("\n\n"),
  );
}
async function main() {
  if (cmd === "validate" || cmd === "approve") {
    const { findings, meta } = auditCheck(file);
    if (cmd === "approve") {
      guard(
        arg === meta.build &&
          arg !== "unknown" &&
          ids.length &&
          ids.every((id) =>
            findings.some(
              (f) =>
                f.id === id && f.status === "open" && f.confidence !== "low",
            ),
          ),
        "Stale, unknown or unapproved scope",
      );
      console.log(
        JSON.stringify({
          run: meta.run,
          revision: arg,
          approved: ids,
          changes: [],
          tests: [],
          status: "awaiting implementation",
        }),
      );
    } else console.log("Valid", meta.run);
    return;
  }
  guard(
    ["audit", "images", "verify"].includes(cmd),
    "Expected audit, images, validate, approve or verify",
  );
  const c = config(file),
    dir = start(c.output?.directory);
  c.tools = versions;
  console.log(dir);
  if (cmd === "images")
    return bundle(c, dir, importImages(c, dir, arg), "screenshot-only");
  if (cmd === "verify") {
    const { meta } = auditCheck(arg);
    guard(
      c.build && meta.mode !== "screenshot-only" && meta.fixture === c.fixture,
      "Check build, fixture and input mode",
    );
    fs.mkdirSync(path.join(dir, "screenshots/after-fix"));
    const temp = start(path.join(dir, "replay"));
    const result = await browse(c, temp);
    for (const a of result.rows)
      if (a.original) {
        const next = "screenshots/after-fix/" + path.basename(a.original);
        fs.renameSync(path.join(temp, a.original), path.join(dir, next));
        a.original = next;
      }
    fs.rmSync(temp, { recursive: true });
    return verify(dir, arg, c, result);
  }
  const result = await browse(c, dir);
  for (const row of result.rows) {
    for (const q of row.checks ?? [])
      if (q.pass === false && !Object.hasOwn(c.rules || {}, q.rule)) {
        row.reason = "Failed check awaiting review and rule " + q.rule;
        q.unclassified = true;
      }
  }
  bundle(
    c,
    dir,
    result,
    c.journeys ? "live interactive" : "static browser capture",
  );
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
