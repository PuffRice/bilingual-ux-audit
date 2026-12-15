import fs from "node:fs";
const read = (p) => JSON.parse(fs.readFileSync(p));
const cases = read(new URL("./triggers.json", import.meta.url));
if (!process.argv[2])
  console.log(
    JSON.stringify(
      cases.map(([prompt]) => prompt),
      null,
      2,
    ),
  );
else {
  const labels = read(process.argv[2]);
  if (labels.length !== cases.length)
    throw Error("One prediction per prompt required");
  const misses = cases.flatMap(([prompt, expected], i) =>
    labels[i] === expected ? [] : [{ prompt, expected, got: labels[i] }],
  );
  console.log({ total: cases.length, misses });
  process.exitCode = Number(misses.length > 0);
}
