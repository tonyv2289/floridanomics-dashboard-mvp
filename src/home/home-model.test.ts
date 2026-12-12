import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import regionalEconomy from "../../public/data/regional-economy.json";
import type { DashboardDataset } from "../types/dashboard";
import type { RegionalEconomy } from "../regions/geographies";
import { buildHomeModel, formatCountyChange, parseScaled } from "./home-model";

const dataset = () => JSON.parse(readFileSync(new URL("../../public/data/florida-economy.json", import.meta.url), "utf8")) as DashboardDataset;
const model = () => buildHomeModel(dataset(), regionalEconomy as RegionalEconomy);

describe("homepage model", () => {
  it("builds the hero from the published metrics, with dated labels and signed changes", () => {
    const hero = model().hero;
    const data = dataset();
    expect(hero).toHaveLength(4);
    expect(hero[0].value).toBe(Math.round(data.metrics.nonfarmPayrolls.latest.value * 1000).toLocaleString("en-US"));
    expect(hero[0].label).toMatch(/^Payroll jobs, [A-Z][a-z]+ \d{4}$/);
    expect(hero[1].value).toBe(`${data.metrics.unemploymentRate.latest.value.toFixed(1)}%`);
    expect(hero[3].value).toMatch(/^\$\d+\.\dB$/);
  });

  it("names the comparison month in the hero when no figure exists a year back", () => {
    const data = dataset();
    // BLS has no October 2025 household data, so an October 2026 rate is measured from September 2025.
    data.metrics.unemploymentRate.latest = { ...data.metrics.unemploymentRate.latest, date: "2026-10-01" };
    data.metrics.unemploymentRate.deltas.oneYear = { years: 1, baseDate: "2025-09-01", absolute: 0.1, percent: 2.4 };
    data.metrics.nonfarmPayrolls.latest = { ...data.metrics.nonfarmPayrolls.latest, date: "2026-10-01" };
    data.metrics.nonfarmPayrolls.deltas.oneYear = { years: 1, baseDate: "2025-10-01", absolute: 100.2, percent: 1.0 };
    const hero = buildHomeModel(data, regionalEconomy as RegionalEconomy).hero;
    expect(hero[1].delta).toBe("+0.1 pts since September 2025");
    expect(hero[0].delta).toBe("+100,200 in a year");
  });

  it("travels the eight regions in geographic order with every benchmark county placed on the map", () => {
    const { regions, countyCount } = model();
    expect(regions.map((region) => region.id)).toEqual(["panhandle", "north-central", "northeast", "orlando-osceola", "space-coast", "tampa-bay", "southwest", "south-florida"]);
    expect(countyCount).toBe((regionalEconomy as RegionalEconomy).counties.length);
    for (const region of regions) {
      expect(region.counties.length).toBeGreaterThan(0);
      expect(region.note.length).toBeGreaterThan(10);
      expect(region.href).toMatch(new RegExp(`/regions/${region.id}/$`));
    }
  });

  it("derives region notes from the data rather than fixed text", () => {
    const counties = (regionalEconomy as RegionalEconomy).counties.filter((county) => county.employmentChangePercent !== null);
    const fastest = counties.reduce((a, b) => ((b.employmentChangePercent ?? 0) > (a.employmentChangePercent ?? 0) ? b : a));
    const note = model().regions.find((region) => region.counties.some((county) => county.fips === fastest.fips))?.note ?? "";
    if ((fastest.employmentChangePercent ?? 0) > 0) expect(note).toContain(`${fastest.name} grew jobs`);
    expect(model().regions.find((region) => region.id === "space-coast")?.note).toMatch(/launches in \d{4}/);
  });

  it("charts the facility-project climb from the year-by-year table", () => {
    const climb = model().climb!;
    const florida = dataset().competition.stateInvestment!.facilityHistory!.states.find((row) => row.state === "Florida")!;
    expect(climb.ranks).toEqual(florida.rankPerMillion);
    expect(climb.title).toMatch(/^From \d+(st|nd|rd|th) to \d+(st|nd|rd|th) per resident\.$/);
    expect(climb.body).toMatch(/(below|above) the 50-state median/);
  });

  it("reads the flows from the published distinctives and parses printed figures", () => {
    expect(parseScaled("1.115M TEUs")).toBeCloseTo(1_115_000);
    expect(parseScaled("$3.3B")).toBeCloseTo(3_300_000_000);
    expect(parseScaled("126,392 TEUs")).toBe(126_392);
    expect(parseScaled("Almost")).toBeNull();
    const { launches, ports, migration } = model();
    expect(launches?.count).toBeGreaterThan(0);
    expect(ports?.bars.length).toBeGreaterThan(0);
    expect(ports?.bars.every((bar) => bar.share > 0 && bar.share <= 1)).toBe(true);
    expect(migration?.value).not.toMatch(/hr/);
  });

  it("lists every state comparison measure, best relative rank first", () => {
    const ledger = model().ledger;
    expect(ledger).toHaveLength(dataset().competition.stateInvestment!.measures.length);
    expect(ledger.every((row, i) => i === 0 || row.position >= ledger[i - 1].position)).toBe(true);
    expect(ledger.every((row) => row.position >= 0 && row.position <= 1)).toBe(true);
  });

  it("formats county changes with a true minus sign and never uses an em dash (brand rule)", () => {
    expect(formatCountyChange(-2.1)).toBe("−2.1%");
    expect(formatCountyChange(2.1)).toBe("+2.1%");
    expect(formatCountyChange(null)).toBe("n/a");
    expect(JSON.stringify(model())).not.toContain("—");
  });
});

describe("statewide headline", () => {
  it("keeps TJ’s Read in step with the payroll month and revisions to the annual gain", () => {
    const data = dataset();
    const payroll = data.metrics.nonfarmPayrolls;
    payroll.latest = { date: "2026-10-01", value: 10043.2 };
    payroll.series = [{ date: "2026-09-01", value: 10035.2 }, payroll.latest];
    payroll.deltas.oneYear = { years: 1, absolute: 100.2, percent: 1, baseDate: "2025-10-01" };
    const lead = () => buildHomeModel(data, regionalEconomy).lead;
    expect(lead().detail).toContain("October accounted for 8,000");
    expect(lead().read).toContain("October’s gain was 350 jobs below Florida’s monthly average of 8,350.");

    payroll.latest = { date: "2026-11-01", value: 10052.2 };
    payroll.series.push(payroll.latest);
    payroll.deltas.oneYear = { years: 1, absolute: 96, percent: 1, baseDate: "2025-11-01" };
    expect(lead().detail).toContain("November accounted for 9,000");
    expect(lead().read).toContain("November’s gain was 1,000 jobs above Florida’s monthly average of 8,000.");
    payroll.deltas.oneYear.absolute = 108;
    expect(lead().read).toContain("November’s gain matched Florida’s monthly average of 9,000.");
  });

  it("omits the monthly comparison for an uneven year, a gap, or a stale payroll series", () => {
    const data = dataset();
    const payroll = data.metrics.nonfarmPayrolls;
    payroll.latest = { date: "2027-01-01", value: 10010 };
    payroll.series = [{ date: "2026-12-01", value: 10000 }, payroll.latest];
    payroll.deltas.oneYear = { years: 1, absolute: 96, percent: 1, baseDate: "2025-12-01" };
    const lead = () => buildHomeModel(data, regionalEconomy).lead;
    expect(lead().read).toContain("January’s statewide numbers");
    payroll.deltas.oneYear.baseDate = "2026-01-01";
    expect(lead().read).toContain("2,000 jobs above");
    payroll.series[0].date = "2026-11-01";
    expect(lead().read).not.toContain("monthly average");
    payroll.series[0].date = "2026-12-01";
    payroll.latest = { date: "2027-01-01", value: 10002 };
    expect(lead().read).not.toContain("monthly average");
    expect(lead().detail).not.toContain("accounted for");
  });

  it("states the actual payroll comparison window and direction, including a decline", () => {
    const data = dataset();
    const payroll = data.metrics.nonfarmPayrolls;
    payroll.latest.date = "2026-10-01";
    payroll.deltas.oneYear = { years: 1, absolute: -2.3, percent: -0.02, baseDate: "2025-09-01" };
    expect(buildHomeModel(data, regionalEconomy).lead).toMatchObject({
      period: "September 2025 to October 2026", verb: "lost", amount: "2,300",
    });
  });
  it("falls back to the payroll level without inventing a change", () => {
    const data = dataset();
    data.metrics.nonfarmPayrolls.deltas.oneYear = null;
    const {lead, hero} = buildHomeModel(data, regionalEconomy);
    expect(lead.verb).toBe("had");
    expect(lead.amount).toBe(hero[0].value);
    expect(lead.period).not.toContain(" to ");
    expect(lead.read).not.toContain("monthly average");
  });
});
