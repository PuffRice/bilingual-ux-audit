import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { execFileSync } from "node:child_process";
import {
  validate,
  guard,
  read,
  redact,
  localeSignals,
  allowedTerm,
  annotate,
  cite,
  auditCheck,
  picture,
  start,
} from "../uxui-audit/scripts/core.mjs";
import { authorize, routeKey, browse } from "../uxui-audit/scripts/browser.mjs";
import { createRequire } from "node:module";
const require = createRequire(
  new URL("../uxui-audit/package.json", import.meta.url),
);
const { PNG } = require("pngjs");
const base = fs.mkdtempSync(path.join(os.tmpdir(), "suite-"));
const fixture = () => read("uxui-audit/references/example.json");
test("configuration, incomplete finding and pending citations", () => {
  validate("config", fixture());
  assert.throws(() => validate("config", {}));
  assert.throws(() => validate("finding", { id: "UX-001" }));
  assert.throws(() => cite("Academy", "pending"));
  assert.throws(() => cite("Golden", "WCAG"));
  assert.match(cite("Golden", "8 Memory load").url, /umd.edu/);
});
test("route canonicalization and action scope", () => {
  const s = fixture().scope;
  assert.equal(routeKey("/x/?p=1", s), routeKey("/x#frag", s));
  assert.throws(() => routeKey("https://example.org/", s));
  assert.throws(() => authorize({ op: "click", selector: "#unknown" }, s));
  s.allowed_actions.push("click #delete");
  assert.throws(() => authorize({ op: "click", selector: "#delete" }, s));
  assert.throws(() => picture(base, "../secret.png"));
});
test("mixed script, glossary overrides, secret filtering", () => {
  assert.deepEqual(localeSignals("bn-BD", "OTP দিন"), {
    lang: "bn-BD",
    bengali: true,
    latin: true,
  });
  assert.ok(allowedTerm("OTP"));
  assert.ok(
    !allowedTerm("OTP", { "fintech.code": { preferred: "কোড", allowed: [] } }),
  );
  assert.doesNotMatch(
    redact(
      "secret=opaque alice@example.org https://a/?token=opaque Bearer opaque",
    ),
    /opaque|alice/,
  );
});
test("annotation scales CSS pixels and preserves original", () => {
  const img = new PNG({ width: 100, height: 100 });
  img.data.fill(255);
  const buf = PNG.sync.write(img);
  const after = PNG.sync.read(annotate(buf, [10, 10, 15, 12], 2, 12));
  assert.equal(after.data[(20 * 100 + 18) * 4], 170);
  assert.equal(after.data[(10 * 100 + 8) * 4], 255);
  assert.equal(PNG.sync.read(buf).height, 100);
  assert.throws(() => annotate(buf, [0, 0, 200, 200], 1, 1));
});
test("image import, escaping, honest mode, tamper detection", () => {
  const folder = start(base);
  fs.writeFileSync(
    folder + "/one.png",
    PNG.sync.write(new PNG({ width: 120, height: 80 })),
  );
  const c = fixture();
  c.output = { directory: base };
  c.reviewed_redaction = true;
  c.notes = [
    {
      image: 1,
      rule: "UX-001",
      actual: "<script>alert(1)</script>",
      expected: "text",
      box: [0, 0, 40, 20],
    },
  ];
  c.rules["UX-001"].type = "observed";
  function run() {
    fs.writeFileSync(base + "/c.json", JSON.stringify(c));
    return execFileSync(
      process.execPath,
      ["uxui-audit/scripts/run.mjs", "images", base + "/c.json", folder],
      { encoding: "utf8", stdio: "pipe" },
    ).trim();
  }
  const out = run();
  assert.equal(auditCheck(out).meta.mode, "screenshot-only");
  const html = fs.readFileSync(out + "/USABILITY_REPORT.html", "utf8");
  assert.ok(!html.includes("<script>") && html.includes("&lt;script&gt;"));
  fs.appendFileSync(out + "/screenshots/original/1.png", "a");
  assert.throws(() => auditCheck(out));
  c.rules["UX-001"].dimension = 2;
  assert.throws(run);
});
test("bounded traversal, failed action and masked pixels", async () => {
  const seen = [];
  const server = http.createServer((req, res) => {
    seen.push(req.url);
    res.setHeader("Content-Type", "text/html");
    res.end(
      '<div style="position:fixed;top:0;left:0;width:50px;height:50px" data-sensitive>secret=abc</div><a href="/one">One</a><a href="/two">Two</a><a href="/one">Again</a><button id="bad">Delete</button>',
    );
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    const c = fixture(),
      s = c.scope;
    s.base_url = s.allowed_origins[0] =
      "http://127.0.0.1:" + server.address().port;
    s.allowed_paths = ["/", "/one", "/two"];
    s.max_routes = 2;
    s.axe = false;
    s.allowed_actions = ["click #bad"];
    s.viewports.length = 1;
    c.localization.locales.length = 1;
    c.journeys = [
      {
        id: "test",
        path: "/",
        steps: [
          { id: "initial" },
          { id: "blocked", actions: [{ op: "click", selector: "#bad" }] },
        ],
      },
    ];
    const out = start(base),
      r = await browse(c, out);
    assert.deepEqual(seen, ["/", "/one"]);
    assert.equal(r.rows[1].reason, "Dangerous control");
    assert.ok(r.skips.includes("Route budget reached"));
    assert.deepEqual(
      [...PNG.sync.read(picture(out, r.rows[0].original)).data.slice(0, 4)],
      [255, 0, 255, 255],
    );
  } finally {
    server.close();
  }
});
test("installed skill structure and local references", () => {
  for (const k of ["audit", "fix", "verify"]) {
    const dir = "dist/uxui-" + k;
    const doc = fs.readFileSync(dir + "/SKILL.md", "utf8");
    const data = require("yaml").parse(doc.split("---")[1]);
    assert.equal(data.name, path.basename(dir));
    assert.ok(data.description.length <= 1024);
    for (const [, file] of doc.matchAll(/\]\(([^)]+)\)/g))
      assert.ok(fs.existsSync(dir + "/" + file));
  }
});
