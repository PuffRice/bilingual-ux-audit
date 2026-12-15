import fs from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { PNG } from "pngjs";
import Ajv from "ajv";
import YAML from "yaml";
export const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
export const asset = (p) => read(new URL("../" + p, import.meta.url));
export const registry = asset("references/source-registry.json");
export const hash = (data) => createHash("sha256").update(data).digest("hex");
export const now = () => new Date().toISOString();
export const save = (dir, key, data) =>
  fs.writeFileSync(
    path.join(dir, key + ".json"),
    JSON.stringify(data, null, 2) + "\n",
    { flag: "wx" },
  );
export function start(base = "ux-audits") {
  const dir = path.join(
    base,
    now().replace(/[:.]/g, "-") + "-" + randomUUID().slice(0, 8),
  );
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  for (const k of ["original", "annotated"])
    fs.mkdirSync(path.join(dir, "screenshots", k), { recursive: true });
  return dir;
}
export function guard(ok, msg) {
  if (!ok) throw Error(msg);
}
const validators = {};
export function validate(k, data) {
  const check = (validators[k] ??= new Ajv({ strict: false }).compile(
    asset("schemas/" + k + ".v1.json"),
  ));
  guard(check(data), k + " invalid " + JSON.stringify(check.errors));
}
export function config(file) {
  const c = YAML.parse(fs.readFileSync(file, "utf8"));
  validate("config", c);
  return c;
}
export function redact(v) {
  return String(v)
    .replace(/https?:\/\/[^\s]+/gi, "[URL]")
    .replace(/[\w.+-]+@[\w.-]+\.\w+/g, "[email]")
    .replace(
      /(bearer\s+|(?:token|secret|password|api[_-]?key)\s*[:=]\s*)[^\s&]+/gi,
      "[redacted]",
    )
    .replace(/\b\d{10,}\b/g, "[number]");
}
export function localeSignals(lang, text) {
  return {
    lang: /^[\w-]{1,35}$/.test(lang) ? lang : "unknown",
    bengali: /\p{Script=Bengali}/u.test(text),
    latin: /[a-z]/i.test(text),
  };
}
export const allowedTerm = (term, overrides = {}) =>
  Object.values({ ...asset("references/glossary.json"), ...overrides }).some(
    (x) => [x.preferred, ...x.allowed].includes(term),
  );
export function cite(id, section) {
  const src = registry.sources.find((x) => x.id === id);
  guard(
    src?.status === "verified" && src.sections.includes(section),
    "Unverified citation",
  );
  return { id, section, url: src.url };
}
export function picture(dir, rel) {
  guard(
    /^screenshots\/(original|annotated|after-fix)\/[\w-]+\.png$/.test(rel),
    "Invalid evidence path",
  );
  const p = path.join(dir, rel);
  guard(
    fs.realpathSync(p).startsWith(fs.realpathSync(dir) + path.sep),
    "External evidence",
  );
  return fs.readFileSync(p);
}
export function annotate(buf, box, scale, num) {
  const img = PNG.sync.read(buf);
  const [x, y, w, h] = box.map((v) => Math.round(v * scale));
  guard(
    x >= 0 &&
      y >= 0 &&
      w > 0 &&
      h > 0 &&
      x + w <= img.width + 1 &&
      y + h <= img.height + 1,
    "Callout outside image",
  );
  const out = new PNG({ width: img.width, height: img.height + 32 });
  out.data.fill(255);
  PNG.bitblt(img, out, 0, 0, img.width, img.height, 0, 0);
  function rect(a, b, c, d, color = [170, 15, 58, 255]) {
    for (let j = Math.max(0, b); j < Math.min(b + d, out.height); j++)
      for (let i = Math.max(0, a); i < Math.min(a + c, out.width); i++)
        out.data.set(color, (j * out.width + i) * 4);
  }
  for (let t of [0, 1]) {
    rect(x - 2, y - 2 + t * (h + 2), w + 4, 2);
    rect(x - 2 + t * (w + 2), y - 2, 2, h + 4);
  }
  // Numeric legend below viewport keeps UI visible.
  const digits = [
    "111101101101111",
    "010110010010111",
    "111001111100111",
    "111001111001111",
    "101101111001001",
    "111100111001111",
    "111100111101111",
    "111001001001001",
    "111101111101111",
    "111101111001111",
  ];
  rect(0, img.height, out.width, 32);
  [...String(num)].forEach((d, k) =>
    [...digits[d]].forEach((v, i) => {
      if (v === "1")
        rect(
          8 + k * 16 + (i % 3) * 4,
          img.height + 6 + Math.floor(i / 3) * 4,
          4,
          4,
          [255, 255, 255, 255],
        );
    }),
  );
  return PNG.sync.write(out);
}
export function auditCheck(dir) {
  const findings = read(path.join(dir, "findings.json")),
    meta = read(path.join(dir, "run-metadata.json")),
    manifest = read(path.join(dir, "evidence-manifest.json"));
  guard(
    meta.schema === 1 &&
      Array.isArray(findings) &&
      new Set(findings.map((f) => f.id)).size === findings.length,
    "Incompatible run",
  );
  for (const k of ["coverage", "findings"])
    guard(
      hash(fs.readFileSync(path.join(dir, k + ".json"))) ===
        manifest[k + "Hash"],
      "Run data changed",
    );
  for (const [p, h] of Object.entries(manifest.files))
    guard(hash(picture(dir, p)) === h, "Evidence changed");
  for (const f of findings) {
    validate("finding", f);
    guard(f.build === meta.build, "Revision mismatch");
    for (const r of f.references)
      guard(cite(r.id, r.section).url === r.url, "Wrong citation");
    for (const i of f.instances)
      for (const p of [i.original, i.annotated, ...i.pairs])
        guard(manifest.files[p], "Missing evidence");
  }
  return { findings, meta };
}
