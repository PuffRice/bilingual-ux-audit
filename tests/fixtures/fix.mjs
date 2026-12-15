import fs from "node:fs";
import assert from "node:assert/strict";
const [file, approval] = process.argv.slice(2);
const manifest = JSON.parse(fs.readFileSync(approval));
assert.deepEqual(manifest.approved, ["UX-003", "UX-L10N-004"]);
const input = fs.readFileSync(file, "utf8");
const output = input
  .replace("$('amount').value='';render()", "render()")
  .replace(
    "const n=$('amount').value",
    "const n=$('amount').value.replace(/[০-৯]/g,d=>String(d.charCodeAt(0)-0x9e6))",
  );
assert.notEqual(output, input);
fs.writeFileSync(file, output);
manifest.changes = [
  { file: "index.html", ids: manifest.approved, diff: "fixture.patch" },
];
manifest.status = "implemented, pending replay";
fs.writeFileSync(approval, JSON.stringify(manifest, null, 2));
