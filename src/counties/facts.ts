import {
  overlayMetrics,
  isOverlay,
  isSector,
  industryRow,
  margin,
  overlayPeriods,
  overlayValue,
  sourcePair,
  unit,
} from "./overlays";
import annual from "../../public/data/county-annual.json";
import economy from "../../public/data/county-economy.json";
import payrolls from "../../public/data/county-payrolls.json";

export const counties = annual.counties;
export type County = (typeof counties)[number];
export type Pay = {
  jobs: number;
  wage: number;
  added: number | null;
  growth: number | null;
  wageGrowth: number | null;
};
export const history: Array<Omit<(typeof payrolls)[number], "rows"> & { rows: Record<string, Pay> }> = payrolls;
export const current = history[history.length - 1];
const month = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
export const jobMonth = month(current.employmentMonth);
export { slug, countyUrl } from "./paths";
export const int = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 0 });
const sources = annual.sources;
const qcew = { source: "BLS · QCEW", url: current.sourceUrl };
const permit = { source: "Census · Building Permits Survey", url: sources.permits, period: "2025" };
const census = { source: "Census · Population Estimates", url: sources.population, period: "July 2025" };
const wageNote = "Average weekly pay across covered jobs in all industries. Individual occupations can differ.";
type Account = (typeof economy.annual)[number]["rows"]["12000"];
const accounts: { year: string; rows: Record<string, Account> }[] = economy.annual;
const labor: { date: string; rows: Record<string, number> }[] = economy.labor;
const bea = { period: accounts[0].year, source: "BEA · County GDP", url: economy.sources.gdp };
export const metrics = {
  gdp: {
    label: "GDP",
    ...bea,
    note: "Value of goods and services produced in the county, in current dollars. Use real GDP growth to compare changes after inflation.",
  },
  realGrowth: {
    label: "Real GDP growth",
    ...bea,
    note: "Year-over-year change in output after inflation. Calculated from the same BEA release using chained 2017 dollars. Smaller economies can have large percentage swings.",
  },
  income: {
    label: "Income per capita",
    period: bea.period,
    source: "BEA · Personal income",
    url: economy.sources.income,
    note: "Personal income per resident in current dollars. Includes wages, investment income, and transfers. This is an average across all residents.",
  },
  ...overlayMetrics,
  unemployment: {
    label: "Unemployment rate",
    period: month(labor[0].date),
    source: "FloridaCommerce · LAUS",
    url: economy.sources.labor,
    note: "Unemployed residents as a share of the labor force. Both county and Florida rates here are unadjusted for seasonality. The statewide headline uses a seasonally adjusted rate.",
  },
  growth: {
    label: "Job growth",
    period: jobMonth,
    ...qcew,
    note: "Change in covered jobs from a year earlier. The BLS county files include changes in how employers report locations.",
  },
  added: {
    label: "Net jobs added",
    period: jobMonth,
    ...qcew,
    note: "BLS year-over-year change in the number of covered jobs. The file includes county reclassifications.",
  },
  jobs: {
    label: "Payroll jobs",
    period: jobMonth,
    ...qcew,
    note: "Covered jobs by workplace in the quarter’s final month. State totals include jobs without a county assignment.",
  },
  wage: { label: "Weekly wage", period: current.period, ...qcew, note: wageNote },
  wageGrowth: {
    label: "Weekly wage growth",
    period: current.period,
    ...qcew,
    note: "Change in average weekly pay from the same quarter a year earlier. The public BLS files include reclassifications that BLS adjusts for in its large-county news release.",
  },
  population: {
    label: "Population",
    ...census,
    note: "Estimated residents on July 1, from the 2025 Census vintage.",
  },
  migration: {
    label: "Net migration",
    ...census,
    period: "July 2024 to July 2025",
    note: "Domestic and international arrivals less departures over the year. Births and deaths are excluded.",
  },
  housing: {
    label: "Housing units",
    period: "July 2025",
    source: "Census · Housing Estimates",
    url: sources.housing,
    note: "Estimated housing stock, including vacant units.",
  },
  units: {
    label: "Homes permitted",
    ...permit,
    note: "New private housing units authorized. One multifamily permit can cover many homes.",
  },
  value: {
    label: "Permit value",
    ...permit,
    note: "Estimated value of new private residential construction authorized. Permits do not establish completed investment or commercial spending.",
  },
  bridges: {
    label: "Bridges",
    period: "2025",
    source: "FHWA · National Bridge Inventory",
    url: sources.bridges,
    note: "Count of Florida inventory records by assigned county. A larger count does not establish better capacity or condition.",
  },
  wageIndex: {
    label: "Wage index",
    period: current.period,
    ...qcew,
    note: "Floridanomics divides county weekly pay by Florida weekly pay and multiplies by 100. A reading of 110 means pay is 10% higher.",
  },
  permitIndex: {
    label: "Permit index",
    ...permit,
    note: "Floridanomics compares permitted homes per resident with the Florida rate. Florida equals 100. Uses July population estimates.",
  },
};
export type Key = keyof typeof metrics;
export const keys = Object.keys(metrics) as Key[];
const years = [0, 1].map((i) => {
  const sum = (key: keyof County["annual"][number]) => counties.reduce((v, c) => v + c.annual[i][key], 0);
  return {
    population: sum("population"),
    migration: sum("migration"),
    housing: sum("housing"),
    units: sum("units"),
    value: sum("value"),
    bridges: sum("bridges"),
  };
});
export const quarterly = (key: Key) =>
  ["growth", "added", "jobs", "wage", "wageIndex", "wageGrowth"].includes(key);
export function value(c: County | null, key: Key, lag = 0): number | null {
  const fips = c?.fips ?? "12000";
  if (isOverlay(key)) return overlayValue(key, fips, lag);
  if (key === "unemployment") return labor[lag].rows[fips];
  if (key === "gdp" || key === "income" || key === "realGrowth") {
    const row = accounts[lag].rows[fips];
    return key === "realGrowth" ? (row.realGDP / row.priorRealGDP - 1) * 100 : row[key];
  }
  if (quarterly(key)) {
    const quarter = history[history.length - 1 - lag];
    const row = quarter.rows[fips];
    if (key === "wageIndex") return (row.wage / quarter.rows["12000"].wage) * 100;
    return row[key as keyof Pay];
  }
  const fl = years[1 - lag];
  const record = c ? c.annual[1 - lag] : fl;
  if (key === "permitIndex") return (record.units / record.population / (fl.units / fl.population)) * 100;
  return record[key as keyof typeof fl];
}
export function format(key: Key, n: number | null) {
  if (n == null) return "Unavailable";
  if (key === "agi") return (n > 0 ? "+" : n < 0 ? "−" : "") + "$" + int(Math.abs(n));
  if (isSector(key)) return n.toFixed(2) + "×";
  if (key === "appRate") return n.toFixed(1);
  if (key === "appGrowth") return (n > 0 ? "+" : "") + n.toFixed(1) + "%";
  if (key === "unemployment" || key === "burden") return n.toFixed(1) + "%";
  if (key === "realGrowth") return (n > 0 ? "+" : "") + n.toFixed(2) + "%";
  if (key === "growth" || key === "wageGrowth") return (n > 0 ? "+" : "") + n.toFixed(1) + "%";
  if (["gdp", "income", "value", "wage", "gdpResident", "rent", "earnings"].includes(key)) return "$" + int(n);
  if (key.endsWith("Index")) return n.toFixed(1);
  return ((key === "migration" || key === "added" || key === "returns") && n > 0 ? "+" : "") + int(n);
}
export function shortValue(key: Key, n: number | null) {
  if (key === "agi" && n !== null && Math.abs(n) >= 1e6) {
    const a = Math.abs(n);
    return (n > 0 ? "+" : "−") + "$" + (a >= 1e9 ? (a / 1e9).toFixed(2) + "B" : (a / 1e6).toFixed(2) + "M");
  }
  if ((key !== "value" && key !== "gdp") || n === null || n < 1e6) return format(key, n);
  if (n >= 1e12) return "$" + (n / 1e12).toFixed(3) + "T";
  return "$" + (n >= 1e9 ? (n / 1e9).toFixed(2) + "B" : (n / 1e6).toFixed(2) + "M");
}
export function order(key: Key, ascending = false) {
  return [...counties].sort((a, b) => {
    const x = value(a, key),
      y = value(b, key);
    if (x === y) return a.name.localeCompare(b.name);
    if (x === null || y === null) return x === null ? 1 : -1;
    return (ascending ? 1 : -1) * (x - y);
  });
}
export function rank(c: County, key: Key) {
  const n = value(c, key);
  return n == null ? null : 1 + counties.filter((other) => (value(other, key) ?? -Infinity) > n).length;
}
export function periods(key: Key) {
  if (isOverlay(key)) return overlayPeriods(key);
  if (key === "unemployment") return labor.map((q) => month(q.date));
  if (key === "gdp" || key === "realGrowth" || key === "income") return accounts.map((q) => q.year);
  if (!quarterly(key)) return ["2025", "2024"];
  return [...history]
    .reverse()
    .map((q) =>
      key === "wage" || key === "wageIndex" || key === "wageGrowth" ? q.period : month(q.employmentMonth),
    );
}
export function countyCsv(rows: County[]) {
  const result = [
    [
      "County",
      "FIPS",
      "Metric",
      "Period",
      "Value",
      "Source",
      "Additional source",
      "90% margin of error (USD or percentage points)",
      "Industry jobs (private)",
    ],
  ];
  for (const c of rows)
    for (const key of keys) {
      const spec = metrics[key];
      periods(key).forEach((date, lag) => {
        let url = spec.url;
        let extra = key === "permitIndex" ? sources.population : "";
        if (isOverlay(key)) [url, extra] = sourcePair(key, lag);
        else if (quarterly(key)) url = history[history.length - 1 - lag].sourceUrl;
        else if (lag && key === "bridges") url = sources.bridgesPrior;
        else if (lag && url === sources.permits) url = sources.permitsPrior;
        const n = value(c, key, lag);
        result.push([
          c.name,
          c.fips,
          spec.label +
            (isOverlay(key)
              ? unit(key)
              : key === "unemployment"
                ? " (%, unadjusted)"
                : ["growth", "realGrowth", "wageGrowth"].includes(key)
                  ? " (% YoY)"
                  : ["value", "wage", "income", "gdp"].includes(key)
                    ? " (USD)"
                    : ""),
          date,
          n === null ? "" : String(+n.toFixed(3)),
          url,
          extra,
          String(margin(key, c.fips) ?? ""),
          isSector(key) ? String(industryRow(key, c.fips, lag)?.jobs ?? "") : "",
        ]);
      });
    }
  return result.map((row) => row.map((field) => '"' + field.replaceAll('"', '""') + '"').join(",")).join("\r\n");
}
