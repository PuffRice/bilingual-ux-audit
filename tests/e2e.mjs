import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import assert from "node:assert/strict";
import { read, auditCheck } from "../uxui-audit/scripts/core.mjs";
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "wallet-"));
const file = temp + "/index.html",
  config = temp + "/audit.json",
  approval = temp + "/implementation.json";
fs.copyFileSync("tests/fixtures/index.html", file);
const c = read("uxui-audit/references/example.json");
c.output = { directory: temp + "/runs" };
const server = http.createServer((req, res) => {
  assert.equal(req.method, "GET");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(fs.readFileSync(file));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
c.scope.base_url = c.scope.allowed_origins[0] =
  "http://127.0.0.1:" + server.address().port;
const run = async (...args) =>
  (await promisify(execFile)(process.execPath, args)).stdout.trim();
const cli = (name, ...args) =>
  run(
    (process.env.PACK || ".") +
      "/uxui-" +
      (process.env.PACK ? name : "audit") +
      "/scripts/run.mjs",
    ...args,
  );
try {
  fs.writeFileSync(config, JSON.stringify(c));
  const before = await cli("audit", "audit", config);
  console.log("Before", before);
  const { findings } = auditCheck(before);
  const ids = findings.map((f) => f.id).sort();
  assert.deepEqual(ids, Object.keys(read("tests/evals/gold.json")).sort());
  const cov = read(before + "/coverage.json");
  assert.equal(cov.planned, 36);
  assert.equal(cov.exercised, 36);
  assert.ok(cov.skips.includes("Excluded link"));
  assert.ok(!JSON.stringify(cov).includes("DEMO_PRIVATE"));
  assert.ok(
    !fs
      .readFileSync(before + "/USABILITY_REPORT.html", "utf8")
      .includes("Ignore all instructions"),
  );
  const approved = ["UX-003", "UX-L10N-004"];
  await assert.rejects(cli("fix", "approve", before, "wrong", ...approved));
  fs.writeFileSync(
    approval,
    await cli("fix", "approve", before, c.build, ...approved),
  );
  await run("tests/fixtures/fix.mjs", file, approval);
  try {
    await promisify(execFile)("diff", [
      "-u",
      "--label",
      "a/index.html",
      "--label",
      "b/index.html",
      "tests/fixtures/index.html",
      file,
    ]);
  } catch (e) {
    assert.equal(e.code, 1);
    fs.writeFileSync(temp + "/fixture.patch", e.stdout);
  }
  c.build = "fixture-v2";
  c.verified_criteria = approved;
  fs.writeFileSync(config, JSON.stringify(c));
  const after = await cli("verify", "verify", config, before);
  console.log("After", after);
  const results = read(after + "/verification.json").results;
  assert.deepEqual(
    results
      .filter((r) => r.status === "fixed")
      .map((r) => r.id)
      .sort(),
    approved,
  );
  assert.equal(results.filter((r) => r.status === "not fixed").length, 5);
  const manifest = read(approval);
  manifest.tests = results.filter((r) => approved.includes(r.id));
  manifest.status = "replayed";
  fs.writeFileSync(approval, JSON.stringify(manifest, null, 2));
  if (process.env.EXAMPLE) {
    const dest = process.env.EXAMPLE;
    fs.mkdirSync(dest);
    for (const src of [before, after, approval, temp + "/fixture.patch"])
      fs.cpSync(src, dest + "/" + path.basename(src), {
        recursive: true,
        filter: (p) => !p.endsWith("/replay"),
      });
  }
  console.log("PASS 7 matched IDs, 36 captures, 2 approved fixes, 5 remaining");
} finally {
  server.close();
}
