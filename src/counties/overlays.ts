import data from "../../public/data/county-overlays.json";
import economy from "../../public/data/county-economy.json";

const annual = data.annual;
const survey = data.survey;
const tax = data.tax;
const industries = data.industries;
const startups = data.startups;
const byFips = <T>(rows: Record<string, T>, fips: string) => rows[fips];
export const migrationRow = (fips: string, lag = 0) => byFips(tax[lag].rows, fips);
export const residentRow = (fips: string, lag = 0) => byFips(annual[lag].rows, fips);
export const surveyRow = (fips: string) => byFips(survey.rows, fips);
export const sectors = {
  manufacturing: "Manufacturing",
  aerospace: "Aerospace manufacturing",
  finance: "Financial activities",
  professional: "Professional and business services",
  construction: "Construction",
  distribution: "Trade, transportation, and utilities",
  educationHealth: "Education and health services",
  hospitality: "Leisure and hospitality",
} as const;
export type Sector = keyof typeof sectors;
export const sectorKeys = Object.keys(sectors) as Sector[];
export const isSector = (key: string): key is Sector => Object.hasOwn(sectors, key);
export const industryRow = (key: Sector, fips: string, lag = 0) => byFips(industries[lag].sectors[key].rows, fips);
// Keep the profile and its social preview in sync. Skip suppressed and tiny
// counts. A 1.25 location quotient means a job share 25% above the US share.
export function featuredIndustry(fips: string) {
  let best: { key: Sector; jobs: number; lq: number } | undefined;
  for (const key of sectorKeys) {
    const row = industryRow(key, fips);
    if (!row || !Number.isFinite(row.lq) || !Number.isInteger(row.jobs) || row.lq < 1.25 || row.jobs < 100) continue;
    if (!best || row.lq > best.lq || (row.lq === best.lq && row.jobs > best.jobs)) {
      best = { key, jobs: row.jobs, lq: row.lq };
    }
  }
  return best;
}

const sectorMetrics = Object.fromEntries(
  sectorKeys.map((key) => [
    key,
    {
      label: sectors[key] + " concentration",
      period: industries[0].period,
      source: "BLS · QCEW",
      url: industries[0].sectors[key].url,
      note:
        "Private industry jobs as a share of all covered jobs, divided by the U.S. share. A location quotient of 2× means twice the national concentration. Gray counties lack a published figure and are excluded from rankings." +
        (key === "aerospace" ? " Aerospace covers aircraft, spacecraft, and related parts manufacturing." : ""),
    },
  ]),
) as Record<Sector, { label: string; period: string; source: string; url: string; note: string }>;
const irs = {
  source: "IRS · Migration",
  url: "https://www.irs.gov/statistics/soi-tax-stats-migration-data-2023-2024",
  period: tax[0].period,
};
const acs = (table: string) => ({
  source: "Census · ACS",
  url: "https://data.census.gov/table/ACSDT5Y2024." + table,
  period: survey.period,
});
const bfs = {
  source: "Census · Business applications",
  url: "https://www.census.gov/econ/bfs/data/county.html",
  period: annual[0].period,
};
const bds = "https://www2.census.gov/programs-surveys/bds/tables/time-series/2023/bds2023_st_cty_fac.csv";
const acsNote = " Five-year estimate. The 90% margins of error can overlap, especially in small counties.";
export const overlayMetrics = {
  gdpResident: {
    label: "GDP per resident",
    period: annual[0].period,
    source: "BEA · County GDP",
    url: economy.sources.gdp,
    note: "Current-dollar GDP divided by the same year’s BEA population. Commuters and visitors can increase local output per resident. Personal income measures what residents receive.",
  },
  agi: {
    label: "Net income migration",
    ...irs,
    note: "Adjusted gross income on incoming returns less outgoing returns, using second-year income. Includes domestic and foreign moves. A positive balance means incoming filers reported more income. Florida excludes moves within the state.",
  },
  returns: {
    label: "Net tax returns",
    ...irs,
    note: "Returns moving in less returns moving out, based on changes of filing address. One return can cover several people. The Florida row excludes moves within Florida.",
  },
  burden: {
    label: "Rent burden",
    ...acs("B25070"),
    note:
      "Share of renter households spending at least 30% of income on gross rent, among households with a reported ratio. The margin is approximate and expressed in percentage points." +
      acsNote,
  },
  earnings: {
    label: "Median earnings",
    ...acs("B20002"),
    note:
      "Annual earnings for people age 16 or older with earnings, in 2024 dollars. Includes part-time work." +
      acsNote,
  },
  rent: {
    label: "Median gross rent",
    ...acs("B25064"),
    note: "Monthly rent including applicable utility costs for homes paying cash rent, in 2024 dollars." + acsNote,
  },
  ...sectorMetrics,
  startups: {
    label: "New employer firms",
    source: "Census · Business Dynamics",
    url: "https://www.census.gov/programs-surveys/bds/data.Datasets.html",
    period: startups[0].period,
    note: "Employer firms in their first year of paid employment (firm age zero). A firm can appear in multiple counties. Florida uses the separate state count. These data arrive later than applications.",
  },
  applications: {
    label: "Business applications",
    ...bfs,
    note: "Annual business applications based on federal employer identification number filings. An application does not establish that a business opened or hired. Florida sums the 67 published county counts.",
  },
  appRate: {
    label: "Applications per 1,000",
    ...bfs,
    note: "Annual business applications per 1,000 residents, using the same year’s BEA population. Florida uses the sum of county filings. An application may never become an employer.",
  },
  appGrowth: {
    label: "Application growth",
    ...bfs,
    note: "Percent change in annual business applications from a year earlier. Small filing counts can produce large swings. The Florida comparison uses the sum of county filings.",
  },
};
export type Overlay = keyof typeof overlayMetrics;
export const isOverlay = (k: string): k is Overlay => Object.hasOwn(overlayMetrics, k);
export const isSurvey = (k: string): k is "earnings" | "burden" | "rent" =>
  ["earnings", "burden", "rent"].includes(k);
export const isTax = (k: string) => k === "agi" || k === "returns";
export const isBusiness = (k: string) => ["applications", "appRate", "appGrowth", "startups"].includes(k);
export function margin(k: string, fips: string) {
  if (!isSurvey(k)) return null;
  const row = surveyRow(fips);
  return k === "earnings" ? row.earningsMoe : k === "rent" ? row.rentMoe : row.burdenMoe;
}
export function marginText(k: string, fips: string) {
  const n = margin(k, fips);
  return n === null ? "" : "±" + (k === "burden" ? n.toFixed(1) + " pp" : "$" + n.toLocaleString("en-US"));
}
export function overlayPeriods(k: Overlay) {
  if (isSurvey(k)) return [survey.period];
  const records = isSector(k) ? industries : isTax(k) ? tax : k === "startups" ? startups : annual;
  return records.map((r) => r.period);
}
export function overlayValue(k: Overlay, fips: string, lag: number): number | null {
  if (isSector(k)) return industryRow(k, fips, lag)?.lq ?? null;
  if (isSurvey(k)) {
    const s = surveyRow(fips);
    return k === "burden" ? (100 * s.burdened) / s.renters : s[k];
  }
  if (k === "agi" || k === "returns") {
    const t = migrationRow(fips, lag);
    return k === "agi" ? t.agiIn - t.agiOut : t.returnsIn - t.returnsOut;
  }
  if (k === "startups") return byFips(startups[lag].rows, fips);
  const r = residentRow(fips, lag);
  if (k === "applications") return r.applications;
  if (k === "appRate") return (1000 * r.applications) / r.residents;
  if (k === "appGrowth") return 100 * (r.applications / r.previous - 1);
  return byFips(economy.annual[lag].rows, fips).gdp / r.residents;
}
export function sourcePair(k: Overlay, lag: number): [string, string] {
  if (isSector(k))
    return [industries[lag].sectors[k].url, "https://www.bls.gov/cew/about-data/location-quotients-explained.htm"];
  if (isTax(k)) {
    const base = "https://www.irs.gov/pub/irs-soi/county";
    return [base + "inflow" + tax[lag].pair + ".csv", base + "outflow" + tax[lag].pair + ".csv"];
  }
  if (k === "startups") return [bds, overlayMetrics.startups.url];
  return [overlayMetrics[k].url, k === "appRate" || k === "gdpResident" ? economy.sources.income : ""];
}
export function unit(k: Overlay) {
  if (isSector(k)) return " (location quotient)";
  if (k === "agi" || k === "earnings" || k === "gdpResident" || k === "rent") return " (USD)";
  if (k === "burden") return " (%)";
  if (k === "appGrowth") return " (% YoY)";
  return "";
}
