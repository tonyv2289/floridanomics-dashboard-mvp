import { describe, it, expect } from "vitest";
import { counties, current, countyCsv, format, keys, order, periods, rank, shortValue, value } from "./facts";
import { ask } from "./answers";
import { industryRow, margin, migrationRow, residentRow, sectorKeys, sourcePair, surveyRow } from "./overlays";
const county = (name: string) => counties.find((c) => c.name === name)!;

describe("county map overlays", () => {
  it("keeps IRS income, returns, and people separate across both filing periods", () => {
    const palm = county("Palm Beach");
    expect(periods("agi")).toEqual(["2023–24", "2022–23"]);
    expect(value(palm, "agi")).toBe(2043946000);
    expect(value(palm, "returns")).toBe(-4146);
    expect(shortValue("agi", value(palm, "agi"))).toBe("+$2.04B");
    expect(shortValue("agi", -1300000000)).toBe("−$1.30B");
    for (const c of [...counties, null])
      for (const lag of [0, 1]) {
        const r = migrationRow(c?.fips ?? "12000", lag);
        expect(value(c, "agi", lag)).toBe(r.agiIn - r.agiOut);
        expect(value(c, "returns", lag)).toBe(r.returnsIn - r.returnsOut);
      }
    expect(value(null, "agi")).toBe(15756346000);
    expect(sourcePair("agi", 1)[1]).toContain("countyoutflow2223.csv");
  });
  it("uses only renters with a computed income share, and shows survey uncertainty", () => {
    expect(periods("burden")).toEqual(["2020–24"]);
    const dade = county("Miami-Dade");
    expect(format("burden", value(dade, "burden"))).toBe("64.4%");
    expect(value(dade, "earnings")).toBe(40293);
    expect(value(dade, "rent")).toBe(1829);
    expect(margin("burden", dade.fips)).toBeCloseTo(0.77, 2);
    for (const c of counties) {
      const r = surveyRow(c.fips);
      expect(r.burdened).toBeLessThan(r.renters);
      expect(value(c, "burden")).toBeCloseTo((100 * r.burdened) / r.renters);
      for (const k of ["burden", "earnings", "rent"]) expect(margin(k, c.fips)).toBeGreaterThan(0);
    }
  });
  it("uses BEA population from the same year as output and business applications", () => {
    expect(periods("gdpResident")).toEqual(periods("gdp"));
    for (const c of [...counties, null])
      for (const lag of periods("gdpResident").keys()) {
        const row = residentRow(c?.fips ?? "12000", lag);
        expect(value(c, "gdpResident", lag)! * row.residents).toBeCloseTo(value(c, "gdp", lag)!, 2);
        expect(value(c, "appRate", lag)).toBeCloseTo((value(c, "applications", lag)! * 1000) / row.residents);
      }
    expect(order("gdpResident")[0].name).toBe("Orange");
    expect(format("gdpResident", value(county("Orange"), "gdpResident"))).toBe("$111,005");
  });
  it("distinguishes age-zero employer firms from applications and uses a distinct state row", () => {
    expect(periods("startups")).toEqual(["2023", "2022", "2021", "2020", "2019"]);
    expect(periods("applications")[0]).toBe("2025");
    expect(value(null, "startups")).toBe(51518);
    expect(value(county("Miami-Dade"), "startups")).toBe(8449);
    expect(value(county("Miami-Dade"), "applications")).toBe(135758);
    expect(value(null, "applications")).toBe(counties.reduce((sum, c) => sum + value(c, "applications")!, 0));
    expect(value(county("Brevard"), "appGrowth")).toBeCloseTo(100 * (11649 / 11279 - 1));
  });
  it("excludes unavailable industry observations from rankings and keeps them blank in downloads", () => {
    expect(sectorKeys).toHaveLength(8);
    expect(order("aerospace")[0].name).toBe("Brevard");
    expect(industryRow("aerospace", "12009")).toEqual({ jobs: 11390, lq: 12.15 });
    expect(value(null, "aerospace")).toBe(1.01);
    const glades = county("Glades");
    expect(value(glades, "aerospace")).toBeNull();
    expect(rank(glades, "aerospace")).toBeNull();
    expect(counties.filter((c) => rank(c, "aerospace") !== null)).toHaveLength(19);
    expect(countyCsv([glades])).toContain(
      '"Aerospace manufacturing concentration (location quotient)","June 2026",""',
    );
    expect(countyCsv([county("Brevard")])).toContain('"","11390"');
    for (const key of sectorKeys) {
      expect(periods(key)[0]).toBe("June 2026");
      for (const c of counties) {
        const row = industryRow(key, c.fips);
        if (row) expect(row.jobs).toBeLessThanOrEqual(current.rows[c.fips].jobs);
        else expect(rank(c, key)).toBeNull();
      }
    }
    expect(keys.length).toBe(35);
  });
  it("answers only the requested unit and keeps locations, sectors, and dates distinct", () => {
    for (const [q, key] of [
      ["Which county gained the most net AGI?", "agi"],
      ["Compare Miami-Dade and Orange rent burden", "burden"],
      ["Where is aerospace most concentrated?", "aerospace"],
      ["Who leads in new employer firms?", "startups"],
      ["Which county has the most GDP per resident?", "gdpResident"],
      ["What is the median gross rent in Lee County?", "rent"],
      ["Brevard median earnings", "earnings"],
      ["What county has the most business applications?", "applications"],
      ["Compare Collier and Palm Beach net tax returns", "returns"],
      ["Brevard business applications per 1,000 residents", "appRate"],
      ["Where is application growth fastest?", "appGrowth"],
    ])
      expect(ask(q)?.key, q).toBe(key);
    for (const q of [
      "Aerospace concentration in Glades",
      "What is household income in Orange County?",
      "Which county has the most aerospace jobs?",
      "GDP per resident growth in Broward",
      "Compare Miami-Dade and New York rent burden",
      "Orange County real income migration",
      "Brevard monthly business applications",
    ])
      expect(ask(q), q).toBeNull();
  });
});
