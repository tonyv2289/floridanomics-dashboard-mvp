import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import projections from "../../public/data/florida-projections.json";
import economy from "../../public/data/county-economy.json";
import dataset from "../../public/data/florida-economy.json";
import regional from "../../public/data/regional-economy.json";
import { type DashboardDataset } from "../types/dashboard";
import { resolveAppView } from "../lib/routing";
import {
  counties,
  countyCsv,
  current,
  format,
  history,
  keys,
  metrics,
  order,
  periods,
  rank,
  slug,
  value,
} from "./facts";
import { ask } from "./answers";
import { projects } from "./projects";
import { boundaries } from "./boundaries";
import { updateHistory } from "../../scripts/lib/county-series";

const d = dataset as unknown as DashboardDataset;
describe("county coverage and provenance", () => {
  it("uses one FIPS per county, with map geometry, canonical links, and annual history", () => {
    expect(new Set(counties.map(slug)).size).toBe(67);
    expect(Object.keys(boundaries).sort()).toEqual(counties.map((c) => c.fips).sort());
    for (const c of counties) {
      expect(c.annual.map((a) => a.year)).toEqual([2024, 2025]);
      expect(resolveAppView("", `/floridanomics-dashboard-mvp/counties/${slug(c)}/`)).toBe("counties");
      expect(ask("What is the weekly wage in " + c.name + " County?")?.places?.[0]).toBe(c);
    }
    expect(resolveAppView("?metric=jobs", "/counties/")).toBe("counties");
    expect(value(null, "population")).toBe(23462518);
    expect(value(null, "housing")).toBe(10789047);
    expect(value(null, "bridges")).toBe(13070);
  });
  it("keeps the 19 selected benchmarks aligned with the 67 county series", () => {
    expect(regional.employmentMonth).toBe(current.employmentMonth);
    expect(regional.sourceUrl).toBe(current.sourceUrl);
    for (const c of regional.counties)
      expect(current.rows[c.fips]).toMatchObject({
        wage: c.weeklyWage,
        jobs: c.jobs,
        growth: c.employmentChangePercent,
      });
  });
  it("keeps the official state total separate from county sums", () => {
    expect(history.length).toBeGreaterThanOrEqual(9);
    for (const entry of history) {
      expect(Object.keys(entry.rows)).toHaveLength(68);
      expect(entry.sourceUrl).toMatch(/^https:\/\/data\.bls\.gov/);
      for (const c of counties) expect(entry.rows[c.fips].wage).toBeGreaterThan(0);
    }
    expect(value(null, "jobs")).toBe(current.rows["12000"].jobs);
    expect(value(null, "permitIndex")).toBeCloseTo(100);
    expect(value(null, "wageIndex")).toBe(100);
  });
  it("rejects gaps and backdating and accepts same-quarter revisions", () => {
    expect(() => updateHistory(history, history[0])).toThrow();
    expect(() => updateHistory(history.slice(0, -2), current)).toThrow();
    expect(updateHistory(history, current)).toEqual(history);
  });
  it("ranks each dated series and exports every county observation with a source", () => {
    for (const k of keys) {
      expect(rank(order(k)[0], k)).toBe(1);
      expect(metrics[k].url).toMatch(/^https:\/\//);
      for (const c of counties)
        for (const offset of periods(k).keys()) {
          const v = value(c, k, offset);
          expect(v === null || Number.isFinite(v)).toBe(true);
        }
    }
    const csv = countyCsv(counties).split("\r\n");
    expect(csv.length).toBe(1 + 67 * keys.reduce((s, k) => s + periods(k).length, 0));
    expect(csv.slice(1).every((r) => r.includes("https://"))).toBe(true);
  });
  it("keeps dated project examples traceable to the public inventory", () => {
    const csv = readFileSync(new URL("../../public/data/megaprojects-1b-2022-2026.csv", import.meta.url), "utf8");
    for (const [name, p] of Object.entries(projects)) {
      const row = csv.split("\n").find((line) => line.startsWith(p.id + ","));
      for (const token of [name, p.checked, p.url]) expect(row).toContain(token);
    }
  });
});
describe("County output and workforce releases", () => {
  it("reconciles annual output in current dollars and uses same-vintage real output for growth", () => {
    expect(periods("gdp")).toEqual(["2025", "2024", "2023", "2022", "2021"]);
    for (const [lag, year] of economy.annual.entries()) {
      const sum = counties.reduce((acc, c) => acc + value(c, "gdp", lag)!, 0);
      expect(Math.abs(sum - value(null, "gdp", lag)!)).toBeLessThan(35000);
      for (const [fips, row] of Object.entries(year.rows)) {
        const c = counties.find((c) => c.fips === fips) ?? null;
        expect(value(c, "realGrowth", lag)).toBeCloseTo(
          (100 * (row.realGDP - row.priorRealGDP)) / row.priorRealGDP,
          8,
        );
        if (lag < 4)
          expect(row.priorRealGDP).toBe(economy.annual[lag + 1].rows[fips as keyof typeof year.rows].realGDP);
      }
    }
    expect(counties.filter((c) => value(c, "realGrowth")! > 0)).toHaveLength(58);
    expect(counties.filter((c) => value(c, "realGrowth")! < 0)).toHaveLength(9);
    const brevard = counties.find((c) => c.name === "Brevard")!;
    expect(value(brevard, "gdp")).toBe(44832548000);
    expect(value(brevard, "income")).toBe(68383);
    expect(format("realGrowth", value(brevard, "realGrowth"))).toBe("+4.54%");
    expect(countyCsv([brevard])).toContain('"GDP (USD)","2025","44832548000"');
    expect(value(brevard, "wageGrowth")).toBe(12.1);
  });
  it("compares LAUS to the unadjusted state row and previous month", () => {
    expect(periods("unemployment")).toEqual(["October 2026", "September 2026"]);
    expect(value(null, "unemployment")).toBe(4.1);
    expect(value(null, "unemployment", 1)).toBe(4.2);
    expect(ask("What is Florida’s unemployment rate?", d)?.text).toContain("4.3%");
  });
  it("matches seven SOC codes and keeps total openings distinct from annual openings", () => {
    expect(projections.rows.map((r) => r.soc).sort()).toEqual(d.talent.clusters.map((c) => c.demand.soc).sort());
    expect(projections.rows.reduce((sum, r) => sum + r.total, 0)).toBe(203769);
    for (const row of projections.rows)
      expect(row.projected - row.base + row.transfers + row.exits).toBe(row.total);
  });
});
describe("Ask Floridanomics", () => {
  it("identifies size, inflation-adjusted growth, income, unemployment, and weekly wage growth", () => {
    expect(ask("Which county has the largest GDP?", d)?.text).toContain("Miami-Dade");
    expect(ask("Where did real GDP grow fastest?", d)?.text).toContain("Glades");
    expect(ask("Compare Miami-Dade and Broward GDP", d)?.text).toContain("$97.46B");
    expect(ask("Compare Glades and Brevard real GDP growth", d)?.text).toContain("percentage points");
    expect(ask("What is Brevard’s GDP?", d)?.text).toContain("$44.83B");
    expect(ask("Which county has the highest income per capita?", d)?.places?.[0].name).toBe("Collier");
    expect(ask("Which county has the highest unemployment?", d)?.key).toBe("unemployment");
    expect(ask("How much did weekly wages grow in Brevard?", d)?.text).toContain("+12.1%");
  });
  it("distinguishes growth rates from jobs added, including small counties", () => {
    for (const [q, k] of [
      ["Who added the most jobs?", "added"],
      ["Who has the fastest job growth?", "growth"],
      ["Which county pays the most?", "wage"],
      ["Where is net migration highest?", "migration"],
    ] as const) {
      const a = ask(q, d)!;
      expect(a.key).toBe(k);
      expect(a.places?.[0]).toBe(order(k)[0]);
      expect(a.period).toBe(metrics[k].period);
      expect(a.url).toContain("https://");
    }
  });
  it("preserves place order and units, supports aliases and compares two counties", () => {
    const a = ask("Compare Orange and Hillsborough wages", d)!;
    expect(a.places?.map((c) => c.name)).toEqual(["Orange", "Hillsborough"]);
    expect(a.text).toContain(format("wage", current.rows["12095"].wage));
    expect(ask("Saint Johns vs. St. Lucie job growth", d)?.text).toContain("percentage points");
    expect(ask("How many people live in Miami Dade County?", d)?.text).toContain("2,802,029");
    expect(ask("Top 3 counties by housing units", d)?.places).toHaveLength(3);
    expect(ask("Lowest weekly wage by county", d)?.places?.[0]).toBe(order("wage", true)[0]);
  });
  it("answers state and metro questions using published measures", () => {
    for (const q of [
      "What is Florida unemployment?",
      "How many jobs did Florida add?",
      "How much is Florida industrial electricity?",
      "Tampa unemployment rate",
      "Florida initial claims",
      "Florida business applications",
      "Florida exports",
    ]) {
      const a = ask(q, d);
      expect(a?.period, q).toBeTruthy();
      expect(a?.url).toMatch(/^https:/);
    }
  });
  it("rejects unrecognized places, sector qualifiers and comparisons without a measure", () => {
    for (const q of [
      "Which Florida county has the most aerospace jobs?",
      "How many jobs did Florida add in Sarasota and Boston?",
      "Which county in Alabama has the most jobs?",
      "Orange vs Miami wages",
      "Compare Alachua and Orange",
      "What is the US dollar price of oranges in Florida?",
    ])
      expect(ask(q, d), q).toBeNull();
  });
  it("does not invent answers for unsupported places, periods, measures, or forecasts", () => {
    for (const q of [
      "How many people moved to Miami-Dade County?",
      "Which county added the most jobs per capita?",
      "Which county has the most GDP per resident?",
      "Orange County personal income growth",
      "Where did nominal GDP grow fastest?",
      "Broward unemployment change",
      "Which county has the most growth in migration?",
      "Which county has the highest GDP and wages?",
      "Forecast job growth for 2035",
      "Compare Tampa Bay and Texas wages",
      "How many tech jobs in Brevard?",
      "Miami-Dade median income",
      "How many jobs in Atlantis County?",
      "Orange County monthly rent",
      "Which county has the most job openings?",
      "2019 population in Alachua",
      "Why are wages falling?",
      "",
    ])
      expect(ask(q, d), q).toBeNull();
  });
});
