import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { TalentMatchLayer } from "../types/dashboard";
import {
  filterTalentClusters,
  getTalentCoverage,
  getTalentCoverageBand,
  isTalentClusterId,
  isTalentFocus,
  isTalentSort,
  summarizeTalentMatch,
} from "./talent-match";

const layer = JSON.parse(
  readFileSync(join(process.cwd(), "data/talent-match.json"), "utf8"),
) as TalentMatchLayer;

describe("Talent Match", () => {
  it("keeps the seven strategic pathways in the curated layer", () => {
    expect(layer.clusters).toHaveLength(7);
    expect(isTalentClusterId("aerospace-space", layer)).toBe(true);
    expect(isTalentClusterId("tourism", layer)).toBe(false);
  });

  // Both vintages total 25,210 openings. Check the rows, including both employment levels.
  it("matches each Florida O*NET projection for 2024–34 and the published data", () => {
    const dashboard = JSON.parse(readFileSync(join(process.cwd(), "public/data/florida-economy.json"), "utf8"));
    expect(dashboard.talent).toEqual(layer);
    const observations = Object.fromEntries(layer.clusters.map(({ demand, read }) => {
      expect([demand.baseYear, demand.projectedYear]).toEqual([2024, 2034]);
      expect(read).toContain(demand.annualOpenings.toLocaleString("en-US") + " projected annual openings cover 2024–34");
      return [demand.soc, [demand.baseEmployment, demand.projectedEmployment, demand.growthPercent, demand.annualOpenings]];
    }));
    expect(observations).toEqual({
      "15-1252": [83090, 103280, 24, 6530],
      "17-2011": [3280, 3780, 15, 240],
      "17-2071": [7430, 8470, 14, 520],
      "29-1141": [220290, 248000, 13, 14390],
      "13-1081": [13540, 17140, 27, 1680],
      "13-2051": [22720, 26040, 15, 1810],
      "17-2031": [660, 720, 10, 40],
    });
  });

  it("calculates the directional coverage proxy", () => {
    const logistics = layer.clusters.find((cluster) => cluster.id === "logistics")!;
    const aerospace = layer.clusters.find((cluster) => cluster.id === "aerospace-space")!;

    expect(getTalentCoverage(logistics)).toBeCloseTo(152 / 1680);
    expect(getTalentCoverageBand(logistics)).toBe("thin");
    expect(getTalentCoverageBand(aerospace)).toBe("broad");
  });

  it("filters fast-growth and project-linked pathways", () => {
    expect(filterTalentClusters(layer.clusters, "fast-growth", "growth").map((cluster) => cluster.id)).toEqual([
      "logistics",
      "ai-software",
    ]);
    expect(
      filterTalentClusters(layer.clusters, "project-linked", "coverage").map((cluster) => cluster.id),
    ).toEqual(["aerospace-space", "life-sciences"]);
  });

  it("accepts only canonical shareable filter and sort values", () => {
    expect(isTalentFocus("under-50")).toBe(true);
    expect(isTalentFocus("thin")).toBe(false);
    expect(isTalentSort("wage")).toBe(true);
    expect(isTalentSort("earnings")).toBe(false);
  });

  it("summarizes covered openings, graduates, and project pressure", () => {
    const summary = summarizeTalentMatch(layer);
    expect(summary.totalAnnualOpenings).toBe(25210);
    expect(summary.coveredGraduates).toBe(9028);
    expect(summary.thinCoverageCount).toBe(3);
    expect(summary.linkedProjectCount).toBe(10);
    expect(summary.weightedAverageWage).toBeGreaterThan(70_000);
  });
});
