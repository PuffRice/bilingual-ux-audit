import fs from "node:fs";
import path from "node:path";
import {
  guard,
  validate,
  annotate,
  hash,
  picture,
  save,
  registry,
  cite,
  now,
  redact,
  auditCheck,
  read,
} from "./core.mjs";
export const key = (r) =>
  JSON.stringify([
    r.journey,
    r.step,
    r.role,
    r.viewport.width,
    r.viewport.height,
    r.route,
    r.state,
  ]);
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const md = (v) =>
  esc(v)
    .replace(/[\\*_\x60[\]#!|~(){}+]/g, "\\$&")
    .replace(/\s+/g, " ");
const style =
  'body{max-width:72rem;margin:auto;padding:4vw;font:1.08rem/1.6 system-ui,"Noto Sans Bengali",sans-serif;color:#182643;overflow-wrap:anywhere}h2{border-top:2px solid #23746b;padding-top:1rem}a{color:#07569b}img{width:auto;max-width:100%;max-height:36rem}p{margin:.55rem 0}h1,h2,h3{line-height:1.3}@media print{img{max-height:45vh}h2,h3{break-after:avoid}}';
function writer(title) {
  let m = "# " + md(title) + "\n\n",
    h =
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; img-src &#39;self&#39;; style-src &#39;unsafe-inline&#39;"><title>' +
      esc(title) +
      "</title><style>" +
      style +
      "</style><body><main><h1>" +
      esc(title) +
      "</h1>";
  return {
    line(v, level = 0) {
      const t = level ? "h" + level : "p";
      m += "#".repeat(level) + (level ? " " : "") + md(v) + "\n\n";
      h +=
        "<" +
        t +
        ">" +
        esc(v).replace(
          /[\u0980-\u09ff][\u0980-\u09ff ]*/g,
          '<span lang="bn-BD">$&</span>',
        ) +
        "</" +
        t +
        ">";
    },
    link(label, url, image = false) {
      m += (image ? "!" : "") + "[" + md(label) + "](" + url + ")\n\n";
      h += image
        ? '<figure><img loading="lazy" alt="' +
          esc(label) +
          '" src="' +
          esc(url) +
          '"></figure>'
        : '<p><a href="' + esc(url) + '">' + esc(label) + "</a></p>";
    },
    write(dir, name, html = false) {
      fs.writeFileSync(path.join(dir, name + ".md"), m, { flag: "wx" });
      if (html)
        fs.writeFileSync(
          path.join(dir, name + ".html"),
          h + "</main></body></html>",
          { flag: "wx" },
        );
    },
  };
}
export function bundle(c, dir, { rows, skips, browserVersion }, mode) {
  const timestamp = now(),
    build = c.build || "unknown",
    files = {},
    byID = new Map();
  const meta = {
    schema: 1,
    run: path.basename(dir),
    build,
    timestamp,
    mode,
    browserVersion,
    tools: c.tools,
    registry: registry.version,
    audience: c.product.audience,
    locales: c.localization.locales,
    viewports: c.scope.viewports,
    target: c.target || "WCAG 2.2 AA",
    budget: {
      routes: c.scope.max_routes ?? 30,
      actions: c.scope.max_actions_per_journey ?? 20,
      minutes: c.scope.max_duration_minutes ?? 30,
    },
    fixture: c.fixture || "unspecified",
    limitations:
      c.limitations ||
      "Bounded sample. No user study, field timing or conformance claim.",
    strengths: c.strengths || [],
    walkthrough: c.walkthrough || [],
  };
  const parity = Object.create(null);
  let count = 0;
  for (const r of rows) {
    const k = key(r);
    parity[k] ??= Object.fromEntries(
      meta.locales.map((l) => [l, "not tested"]),
    );
    parity[k][r.locale] = r.status;
    if (!r.original) continue;
    const buf = picture(dir, r.original);
    guard(hash(buf) === r.hash, "Image changed");
    files[r.original] = r.hash;
    for (const q of r.checks.filter(
      (q) => q.pass === false && !q.unclassified,
    )) {
      const rule = c.rules?.[q.rule];
      guard(rule, "Missing rule " + q.rule);
      const id = q.rule;
      guard(/^UX-(?:[A-Z0-9]+-)?[0-9]{3,}$/.test(id), "Unsafe ID");
      if (mode === "screenshot-only")
        guard(
          rule.type === "observed" &&
            q.kind === "visual" &&
            [3, 4, 5, 6, 7].includes(rule.dimension),
          "Visual review only",
        );
      if (!byID.has(id))
        byID.set(id, {
          confidence: "high",
          type: "measured",
          source: "unknown",
          dependencies: [],
          reach: "unknown",
          review: "Pending approval",
          ...rule,
          id,
          build,
          timestamp,
          audience: meta.audience,
          status:
            rule.severity === 0
              ? "observation"
              : rule.confidence === "low" || rule.type === "inferred"
                ? "investigate"
                : "open",
          references: rule.references.map(([id, section]) => cite(id, section)),
          instances: [],
        });
      const f = byID.get(id);
      const annotated = "screenshots/annotated/" + id + "-" + ++count + ".png";
      const data = annotate(buf, q.box, r.scale, count);
      fs.writeFileSync(path.join(dir, annotated), data);
      files[annotated] = hash(data);
      const {
        locale,
        route,
        role,
        viewport,
        scale,
        state,
        journey,
        step,
        steps,
        original,
      } = r;
      f.instances.push({
        locale,
        route,
        role,
        viewport,
        scale,
        state,
        journey,
        step,
        steps,
        original,
        timestamp: r.timestamp,
        actual: redact(q.actual) || "(empty)",
        expected: redact(q.expected),
        measurements: q.measurements || {},
        annotated,
        callout: count,
        coordinateSystem: "CSS viewport x y width height",
        box: q.box,
        pairs: rows
          .filter((o) => o.original && key(o) === k && o.locale !== locale)
          .map((o) => o.original),
      });
    }
  }
  const findings = [...byID.values()].sort(
    (a, b) =>
      Number(a.status === "investigate") - Number(b.status === "investigate") ||
      b.severity - a.severity ||
      a.id.localeCompare(b.id),
  );
  findings.forEach((f) => validate("finding", f));
  const coverage = {
    schema: 1,
    definition:
      "One planned journey step per route, role, viewport and locale. Exercised means image captured. Pass covers declared assertions only. Partial includes unchecked captures.",
    planned: rows.length,
    exercised: rows.filter((r) => r.original).length,
    rows,
    skips,
    parity,
  };
  save(dir, "coverage", coverage);
  save(dir, "findings", findings);
  save(dir, "run-metadata", meta);
  save(dir, "evidence-manifest", {
    schema: 1,
    files,
    coverageHash: hash(fs.readFileSync(path.join(dir, "coverage.json"))),
    findingsHash: hash(fs.readFileSync(path.join(dir, "findings.json"))),
  });
  render(dir);
}
function render(dir) {
  const { findings: fs, meta: m } = auditCheck(dir);
  const cov = read(path.join(dir, "coverage.json"));
  const report = writer("Usability audit"),
    fix = writer("Scoped implementation plan");
  fix.line(
    "Approval pending. Implement only explicitly approved open IDs after reproducing. Investigate uncertain cases first. Preserve design tokens, permissions and business rules. Exclude unrelated changes and real submissions.",
  );
  for (const w of [report, fix]) {
    w.line("Run " + m.run + " • Build " + m.build + " • " + m.timestamp);
    w.line(
      m.mode +
        " • " +
        m.audience +
        " • " +
        m.locales.join(", ") +
        " • " +
        m.fixture,
    );
    if (m.mode === "screenshot-only")
      w.line(
        "Visual evidence only. Keyboard, semantics, performance and task completion untested.",
      );
    w.line(m.limitations);
    w.line(
      fs.length +
        " findings across " +
        cov.exercised +
        " of " +
        cov.planned +
        " planned captures. " +
        [4, 3, 2, 1, 0]
          .map(
            (n) => "S" + n + " × " + fs.filter((f) => f.severity === n).length,
          )
          .join(" · "),
    );
    w.line("Priority order", 2);
    for (const f of fs)
      w.line(f.id + " • S" + f.severity + " • " + f.title + " • " + f.status);
  }
  report.line("Scope and methods", 2);
  report.line(
    [
      m.target,
      m.browserVersion ? "Chromium " + m.browserVersion : "Supplied images",
      ...Object.entries(m.tools).map(([k, v]) => k + " " + v),
    ].join(" • "),
  );
  if (m.browserVersion)
    report.line(
      m.viewports.map((v) => v.width + "×" + v.height).join(", ") +
        " • Limits of " +
        m.budget.routes +
        " routes, " +
        m.budget.actions +
        " actions per journey and " +
        m.budget.minutes +
        " minutes",
    );
  report.line("Strengths", 2);
  for (const v of m.strengths.length ? m.strengths : ["None recorded"])
    report.line(v);
  report.line("Cognitive walkthrough", 2);
  for (const v of m.walkthrough.length
    ? m.walkthrough
    : ["Manual review pending"])
    report.line(v);
  for (const f of fs)
    for (const w of [report, fix]) {
      w.line(f.id + " · " + f.title, 2);
      w.line(
        "S" +
          f.severity +
          " • Dimension " +
          f.dimension +
          " • " +
          f.category +
          " • " +
          f.type +
          " • " +
          f.confidence +
          " confidence • " +
          f.status,
      );
      for (const field of [
        "observation",
        "expected",
        "impact",
        "reach",
        "recovery",
        "priority",
        "source",
        "rationale",
        "alternative",
        "remediation",
        "constraints",
        "acceptance",
        "tests",
        "review",
      ])
        w.line(field.toUpperCase() + " — " + f[field]);
      w.line("Dependencies — " + (f.dependencies.join(", ") || "none"));
      for (const ref of f.references)
        w.link(ref.id + " · " + ref.section, ref.url);
      for (const i of f.instances) {
        w.line(
          i.locale +
            " · " +
            i.role +
            " · " +
            i.route +
            " · " +
            i.journey +
            "/" +
            i.step +
            " · " +
            i.state +
            " · " +
            i.viewport.width +
            "×" +
            i.viewport.height,
          3,
        );
        w.line(i.steps.join(" → "));
        w.line("Observed " + i.actual + " • Required " + i.expected);
        w.line(
          "Callout " +
            i.callout +
            " • " +
            i.box.join(", ") +
            " • " +
            Object.entries(i.measurements)
              .map(([k, v]) => k + " " + v)
              .join(" · "),
        );
        w.link("Original " + i.locale, i.original);
        w.link(
          f.id + " callout " + i.callout + " — " + f.title,
          i.annotated,
          w === report,
        );
        for (const pair of i.pairs) w.link("Matched locale " + pair, pair);
      }
    }
  report.line("Parity and coverage", 2);
  report.line(cov.definition);
  for (const [k, v] of Object.entries(cov.parity))
    report.line(
      JSON.parse(k).join(" · ") +
        " — " +
        Object.entries(v)
          .map(([l, s]) => l + " " + s)
          .join(" / "),
    );
  for (const row of cov.rows)
    if (row.reason)
      report.line([row.locale, row.journey, row.step, row.reason].join(" · "));
  for (const skip of new Set(cov.skips)) report.line(skip);
  report.line("Accessibility", 2);
  report.line(
    "Reviewed findings — " +
      (fs
        .filter((f) => f.dimension === 2)
        .map((f) => f.id)
        .join(", ") || "none classified") +
      ". Check axe candidates in coverage.json manually.",
  );
  report.line("Human review queue", 2);
  for (const f of fs) report.line(f.id + " — " + f.review);
  report.write(dir, "USABILITY_REPORT", true);
  fix.write(dir, "USABILITY_FIX");
}
