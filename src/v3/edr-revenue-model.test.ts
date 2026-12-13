import { describe, expect, it } from "vitest";
import {
  EDR_FCST_START_INDEX,
  EDR_PRESETS,
  EDR_REVENUE_ROWS,
  EDR_SOURCES,
  EDR_YTD,
  EDR_TAX_HANDBOOK_2026_CARDS,
  computeModeledNetGR,
  formatBillions,
  formatSignedBillions,
  getAdjustedNetGR,
  getAllFundsTotal,
  summarizeModelImpact,
} from "./edr-revenue-model";

describe("EDR state revenue dataset and forecast model", () => {
  it("contains 26 uninterrupted fiscal years from FY 06-07 through FY 31-32", () => {
    expect(EDR_REVENUE_ROWS).toHaveLength(26);
    expect(EDR_REVENUE_ROWS[0].fy).toBe("06-07");
    expect(EDR_REVENUE_ROWS[EDR_FCST_START_INDEX - 1].fy).toBe("25-26");
    expect(EDR_REVENUE_ROWS[EDR_FCST_START_INDEX - 1].isForecast).toBe(false);
    expect(EDR_REVENUE_ROWS[EDR_FCST_START_INDEX].fy).toBe("26-27");
    expect(EDR_REVENUE_ROWS[EDR_FCST_START_INDEX].isForecast).toBe(true);
    expect(EDR_REVENUE_ROWS[25].fy).toBe("31-32");
  });

  it("reconciles FY 25-26 actuals, FY 26-27 All Funds, and COVID federal transfers", () => {
    const fy2122 = EDR_REVENUE_ROWS.find((row) => row.fy === "21-22")!;
    expect(fy2122.covid).toBeCloseTo(5725.1, 1);
    expect(getAdjustedNetGR(fy2122, true)).toBeCloseTo(43905.3, 1);
    expect(getAdjustedNetGR(fy2122, false)).toBeCloseTo(49630.4, 1);

    const fy2627 = EDR_REVENUE_ROWS.find((row) => row.fy === "26-27")!;
    expect(fy2627.netGR).toBeCloseTo(52339.9, 1);
    expect(getAllFundsTotal(fy2627, true)).toBeCloseTo(130541.5, 1);
  });

  it("returns exact EDR consensus baseline when EDR preset is active", () => {
    const modeled = computeModeledNetGR(EDR_PRESETS.edr.params, true);
    const summary = summarizeModelImpact(modeled);
    expect(summary.sixYearDeltaM).toBe(0);
    expect(summary.fy3132ModeledM).toBeCloseTo(58849.4, 1);
    expect(formatBillions(summary.fy3132EdrM)).toBe("$58.85B");
  });

  it("models higher 6-year revenues under CapEx Growth and sharp contraction under 2008 Shock", () => {
    const capex = summarizeModelImpact(computeModeledNetGR(EDR_PRESETS.capex.params, true));
    const slow = summarizeModelImpact(computeModeledNetGR(EDR_PRESETS.slow.params, true));
    const shock = summarizeModelImpact(computeModeledNetGR(EDR_PRESETS.shock.params, true));

    expect(capex.sixYearDeltaM).toBeGreaterThan(15000);
    expect(capex.impliedFy2930BalanceM).toBeGreaterThan(0);
    expect(slow.sixYearDeltaM).toBeLessThan(-10000);
    expect(shock.sixYearDeltaM).toBeLessThan(slow.sixYearDeltaM);
    expect(formatSignedBillions(capex.sixYearDeltaM).startsWith("+$")).toBe(true);
    expect(formatSignedBillions(shock.sixYearDeltaM).startsWith("-$")).toBe(true);
  });

  it("uses official edr.state.fl.us source URLs and avoids em dashes in copy", () => {
    for (const src of EDR_SOURCES) {
      expect(src.url.startsWith("https://edr.state.fl.us/")).toBe(true);
      expect(src.label).not.toContain("—");
    }
    for (const card of EDR_TAX_HANDBOOK_2026_CARDS) {
      expect(card.detail).not.toContain("—");
    }
  });
});

it("keeps cumulative receipts and the October EDR source together, separate from the forecast", () => {
  expect(EDR_SOURCES).toContain(EDR_YTD.report);
  expect(EDR_YTD.report.url).toMatch(/nloct26\.pdf$/);
  expect(EDR_YTD.period).toBe("July to October 2026");
  expect(EDR_YTD.overageNetGR).toBe(875.4);
  expect(Math.abs(EDR_YTD.actualNetGR - EDR_YTD.estimateNetGR - EDR_YTD.overageNetGR)).toBeLessThan(0.11);
  expect(100 * EDR_YTD.overageNetGR / EDR_YTD.estimateNetGR).toBeCloseTo(EDR_YTD.overagePct, 1);
});
