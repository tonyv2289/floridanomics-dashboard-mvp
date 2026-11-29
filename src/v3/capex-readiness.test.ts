import { describe, expect, it } from "vitest";
import {
  CAPEX_INDICATORS,
  CAPEX_LEADS,
  CAPEX_METADATA,
  CAPEX_PEERS,
  CAPEX_PILLARS,
  CAPEX_POLICY_CHANGES,
  CAPEX_SECTOR_ROWS,
  CAPEX_SOURCES,
  CAPEX_STRATEGY_TILES,
  CAPEX_TRADEOFFS,
  sortCapexPeers,
} from "./capex-readiness";

describe("CapEx readiness data contract and guardrails", () => {
  it("gives every tracked indicator a non-empty year, retrieval date, and public HTTPS source URL", () => {
    expect(CAPEX_INDICATORS.length).toBeGreaterThanOrEqual(8);
    for (const indicator of CAPEX_INDICATORS) {
      expect(indicator.id.trim().length).toBeGreaterThan(0);
      expect(indicator.value.trim().length).toBeGreaterThan(0);
      expect(indicator.unit.trim().length).toBeGreaterThan(0);
      expect(indicator.year.trim().length).toBeGreaterThan(0);
      expect(indicator.retrievedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(indicator.sourceUrl.startsWith("https://")).toBe(true);
    }
    for (const source of CAPEX_SOURCES) {
      if (source.url) {
        expect(source.url.startsWith("https://")).toBe(true);
      }
    }
  });

  it("uses identical measured schema across all six peers and never overwrites Florida's measured row", () => {
    expect(CAPEX_PEERS.map((r) => r.id).sort()).toEqual(["FL", "GA", "LA", "NC", "OH", "TX"]);
    const floridaBefore = CAPEX_PEERS.find((r) => r.isFlorida)!;
    const sorted = sortCapexPeers(CAPEX_PEERS, "rpp", false);
    expect(sorted[0]?.id).toBe("LA");
    expect(sorted[sorted.length - 1]?.id).toBe("FL");
    expect(sorted.filter((r) => r.isFlorida)).toHaveLength(1);
    expect(CAPEX_PEERS.find((r) => r.isFlorida)).toEqual(floridaBefore);
    expect(floridaBefore.rpp).toBe(103.4);
    expect(floridaBefore.tfOverall).toBe(4);
    expect(floridaBefore.projects).toBe(5);
  });

  it("uses verified BEA 2024 RPP, strict-window counts, and clean Pelayo voice with no em dashes or banned terms", () => {
    const serialized = JSON.stringify({
      CAPEX_METADATA,
      CAPEX_INDICATORS,
      CAPEX_LEADS,
      CAPEX_PILLARS,
      CAPEX_POLICY_CHANGES,
      CAPEX_TRADEOFFS,
      CAPEX_PEERS,
      CAPEX_SECTOR_ROWS,
      CAPEX_STRATEGY_TILES,
      CAPEX_SOURCES,
    });

    expect(serialized).not.toContain("\u2014");
    expect(serialized).not.toContain("\u2013");
    expect(serialized.toLowerCase()).not.toContain("unlock");
    expect(serialized.toLowerCase()).not.toContain("totally");
    expect(serialized.toLowerCase()).not.toContain("delve");
    expect(serialized.toLowerCase()).not.toContain("seamless");
    expect(serialized).not.toContain("100.6");
    expect(serialized).not.toContain("+$20.6B");
    expect(serialized).not.toContain("2.25%");
    expect(serialized).not.toContain("5 of 316");
    expect(serialized).not.toContain("Jan. 5, 2027");
  });
});
