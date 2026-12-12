import annual from "../../public/data/county-annual.json";
import { buildCountyBenchmarks } from "./regional-qcew";

const places = [{ fips: "12000", name: "Florida" }, ...annual.counties.map(({ name, fips }) => ({ name, fips }))];

export function payrollQuarter(csv: string, year: number, quarter: number, retrievedAt: string) {
  if (places.length !== 68 || new Set(places.map((p) => p.fips)).size !== 68) throw Error("Invalid county roster");
  const { counties, ...meta } = buildCountyBenchmarks(csv, year, quarter, retrievedAt, places);
  return {
    ...meta,
    rows: Object.fromEntries(
      counties.map(({ fips, jobs, weeklyWage, employmentChangePercent, wageChangePercent, annualJobChange }) => [
        fips,
        { jobs, wage: weeklyWage, wageGrowth: wageChangePercent ?? null, growth: employmentChangePercent, added: annualJobChange ?? null },
      ]),
    ),
  };
}

export function updateHistory(
  history: ReturnType<typeof payrollQuarter>[],
  next: ReturnType<typeof payrollQuarter>,
) {
  const previous = history.at(-1);
  if (previous && previous.quarterEnd > next.quarterEnd) throw Error("Quarterly history cannot regress");
  const result = [...history.filter((row) => row.period !== next.period), next];
  for (let i = 1; i < result.length; i++) {
    const start = new Date(result[i - 1].employmentMonth);
    start.setUTCMonth(start.getUTCMonth() + 3);
    if (start.toISOString().slice(0, 10) !== result[i].employmentMonth)
      throw Error("Gap in county history. Backfill the missing quarter before publication.");
  }
  return result;
}
