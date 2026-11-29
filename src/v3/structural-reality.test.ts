import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { DashboardDataset } from "../types/dashboard";

const dataset = JSON.parse(
  readFileSync(new URL("../../public/data/florida-economy.json", import.meta.url), "utf8"),
) as DashboardDataset;

describe("structural reality module", () => {
  it("exposes verified 2024-2026 household cost, migration, income, and tax benchmarks", () => {
    const section = dataset.structuralReality;
    expect(section).toBeDefined();
    expect(section!.metrics.map((m) => m.id)).toEqual([
      "domestic-migration-2025",
      "bea-rpp-2024",
      "passive-income-share",
      "citizens-policies-2026",
      "corporate-tax-rate",
      "real-gdp-2025",
    ]);
    expect(section!.peerTable.rows.map((r) => r.state)).toEqual([
      "Florida",
      "Texas",
      "North Carolina",
      "Georgia",
      "Ohio",
      "Louisiana",
    ]);
    for (const metric of section!.metrics) {
      expect(metric.source.url.startsWith("https://")).toBe(true);
    }
    expect(section!.metrics.find((m) => m.id === "bea-rpp-2024")?.value).toBe("103.4");
    expect(section!.peerTable.rows.find((r) => r.state === "Florida")?.rpp2024).toBe("103.4 (Miami 114.2)");
  });

  it("frames finalists around structural state constraints rather than calling out local EDO defeats", () => {
    const finalists = dataset.competition.stateInvestment!.finalists;
    expect(finalists.read).toContain("5.5% corporate income tax");
    expect(finalists.read).toContain("13 mid-sized multistate project competitions");
    expect(finalists.read).not.toContain("Boom Supersonic");
    expect(finalists.read).not.toContain("Pratt & Whitney");
  });
});
