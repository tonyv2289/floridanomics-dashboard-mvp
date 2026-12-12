import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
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
describe("Ask Floridanomics", () => {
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
      "Which county has the highest unemployment?",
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
