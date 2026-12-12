// Regenerate published quarters from cached BLS extracts or fetch the matching vintages.
// Write a candidate outside the site. A reviewer reconciles any revisions before replacing the series.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { payrollQuarter, updateHistory } from "./lib/county-series";

const cache = process.argv[2];
if (!cache) throw Error("Supply a working directory for the original files and the candidate.");
await mkdir(cache, { recursive: true });
const source = new URL("../public/data/county-payrolls.json", import.meta.url);
const quarters: { period: string; retrievedAt: string }[] = JSON.parse(await readFile(source, "utf8"));
let series: ReturnType<typeof payrollQuarter>[] = [];
for (const row of quarters) {
  const parsed = /^Q([1-4]) (20\d\d)$/.exec(row.period);
  if (!parsed) throw Error("Unexpected QCEW period");
  const quarter = Number(parsed[1]),
    year = Number(parsed[2]);
  const path = join(cache, `q${quarter}${year % 100}.csv`);
  let date = row.retrievedAt;
  let csv: string;
  try {
    csv = await readFile(path, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    const reply = await fetch(`https://data.bls.gov/cew/data/api/${year}/${quarter}/industry/10.csv`, {
      signal: AbortSignal.timeout(60000),
    });
    if (!reply.ok) throw Error(`${row.period} HTTP ${reply.status}`, {cause:e});
    csv = await reply.text();
    date = new Date().toISOString().slice(0, 10);
    await writeFile(path, csv, { flag: "wx" });
  }
  series = updateHistory(series, payrollQuarter(csv, year, quarter, date));
}
await writeFile(join(cache, "county-payrolls.candidate.json"), JSON.stringify(series) + "\n", { flag: "wx" });
console.log(`Verified ${series.length} periods for the state and 67 counties.`);
