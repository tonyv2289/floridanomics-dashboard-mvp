export type EdrViewTab = "gr" | "funds" | "mix";
export type EdrPresetId = "edr" | "capex" | "slow" | "shock" | "custom";

export interface EdrFiscalYearRow {
  fy: string;
  isForecast: boolean;
  sales: number;
  cit: number;
  doc: number;
  ins: number;
  earn: number;
  gaming: number;
  covid: number;
  netGR: number;
  trust: number;
  local: number;
  fed: number;
  pctIncome: number;
  realPerCapita2012: number;
}

export interface EdrScenarioParams {
  preset: EdrPresetId;
  salesRate: number;
  citRate: number;
  otherRate: number;
  shockMode: boolean;
}

export interface EdrSourceLink {
  id: string;
  label: string;
  url: string;
  dateNote: string;
}

export const EDR_FCST_START_INDEX = 20; // FY 2026-27
export const EDR_FY2930_INDEX = 23;     // FY 2029-30 (LRO Year 3)
export const EDR_LRO_FY2930_BASE_BALANCE_M = -1000; // Fall 2026 LRO projects just over $1.0B deficit in FY 2029-30

// EDR Monthly Revenue Report, p. 2. Amounts in millions. The published
// variance is independently rounded from the displayed receipts and estimate.
export const EDR_YTD = {
  period: "July to October 2026",
  report: {
    id: "monthly-oct-2026",
    label: "Monthly Revenue Report (October 2026)",
    url: "https://edr.state.fl.us/Content/revenues/reports/monthly-revenue-report/newsletters/nloct26.pdf",
    dateNote: "Posted Dec. 3, 2026 · FY 2026–27 receipts through October",
  },
  actualNetGR: 16261.4,
  estimateNetGR: 15385.9,
  overageNetGR: 875.4,
  overagePct: 5.7,
  citOverage: 512.9,
  citYoYPct: 52.7,
  salesOverage: 122.5,
  docStampYoYPct: -23.2,
};

export const EDR_TAX_HANDBOOK_2026_CARDS = [
  {
    kicker: "General Revenue Base (FY 26-27)",
    stat: "$52.34B",
    detail:
      "Sales tax supplies 72.5% ($37.94B) and corporate income tax supplies 11.2% ($5.89B). Total state receipts reach $130.54B including $39.13B in federal funds.",
  },
  {
    kicker: "Local Property Tax Surge (FY 19-20 to 26-27)",
    stat: "$61.68B (+73.5%)",
    detail:
      "Statewide ad valorem levies rose from $35.56B in FY 19-20 to $61.68B est. in FY 26-27 on a $3.97T school tax base before Amendment 3 phases in.",
  },
  {
    kicker: "Static Scoring vs. Real-Economy Return",
    stat: "~$700M (<1%)",
    detail:
      "Combined manufacturing, R&D, space, semiconductor, data center, and CITC preferences equal under 1% of Florida's $72.7B major state taxes. EDR's static Tax Handbook and s. 288.005 fiscal-ROI tables omit net GDP and private capital leveraged.",
  },
];

export const EDR_SOURCES: EdrSourceLink[] = [
  {
    id: "grec-aug-2026",
    label: "General Revenue Estimating Conference (Aug. 14, 2026)",
    url: "https://edr.state.fl.us/Content/conferences/generalrevenue/grchng.pdf",
    dateNote: "FY 25-26 actuals & FY 26-27 to FY 31-32 consensus",
  },
  {
    id: "ltra-vol-41",
    label: "Long-Term Revenue Analysis Vol. 41",
    url: "https://edr.state.fl.us/Content/conferences/longtermrevenue/2025longtermrevenueanalysis_revised.pdf",
    dateNote: "FY 06-07 to FY 24-25 actuals, Trust & Federal funds, % of FL income",
  },
  {
    id: "tax-handbook-2026",
    label: "2026 Florida Tax Handbook",
    url: "https://edr.state.fl.us/Content/revenues/reports/tax-handbook/taxhandbook.pdf",
    dateNote: "Posted Nov. 17, 2026; FY 26-27 All Funds ($130.54B) & Ad Valorem",
  },
  EDR_YTD.report,
  {
    id: "lro-fall-2026",
    label: "Fall 2026 Long-Range Financial Outlook",
    url: "https://edr.state.fl.us/Content/long-range-financial-outlook/3-Year-Plan_Fall-2026_2029-2030.pdf",
    dateNote: "Adopted Sep. 11, 2026; FY 27-28 to FY 29-30 surplus/deficit",
  },
];

export const EDR_PRESETS: Record<Exclude<EdrPresetId, "custom">, { label: string; params: EdrScenarioParams }> = {
  edr: {
    label: "EDR Baseline",
    params: { preset: "edr", salesRate: 2.5, citRate: 0.7, otherRate: 0.6, shockMode: false },
  },
  capex: {
    label: "CapEx Growth",
    params: { preset: "capex", salesRate: 4.25, citRate: 4.5, otherRate: 2.5, shockMode: false },
  },
  slow: {
    label: "Mild Slowdown",
    params: { preset: "slow", salesRate: 0.75, citRate: -2.0, otherRate: -1.0, shockMode: false },
  },
  shock: {
    label: "2008-Style Shock",
    params: { preset: "shock", salesRate: -3.5, citRate: -8.0, otherRate: -4.0, shockMode: true },
  },
};

const RAW_YEARS = [
  "06-07","07-08","08-09","09-10","10-11","11-12","12-13","13-14","14-15",
  "15-16","16-17","17-18","18-19","19-20","20-21","21-22","22-23","23-24",
  "24-25","25-26","26-27","27-28","28-29","29-30","30-31","31-32",
];

const RAW = {
  sales:  [19435.2,18428.9,16531.4,16014.7,16638.3,17422.0,18417.6,19707.7,21062.7,21998.0,22987.4,24138.7,25385.3,24591.3,27158.1,34039.7,35800.2,36014.0,36907.0,37437.3,37942.5,38799.9,39917.0,40973.3,42146.8,43352.6],
  cit:    [2443.7, 2216.8, 1833.4, 1790.0, 1874.5, 2010.8, 2081.0, 2042.5, 2236.3, 2272.1, 2366.4, 2413.0, 3139.9, 2473.5, 3395.6, 3761.6, 5517.2, 6015.8, 5808.9, 5919.1, 5888.7, 5877.8, 5958.4, 6016.0, 6092.5, 6172.2],
  doc:    [625.5,  203.4,  130.2,  143.3,  167.2,  208.6,  381.0,  603.7,  756.3,  744.1,  762.2,  867.2,  912.1,  983.1,  1432.5, 2054.2, 1357.9, 1257.0, 1309.6, 1558.8, 1451.6, 1498.8, 1549.1, 1602.9, 1660.1, 1721.1],
  ins:    [697.4,  672.1,  614.7,  649.2,  660.5,  662.6,  675.9,  675.6,  666.9,  682.8,  708.4,  799.6,  877.1,  972.5,  1095.1, 1230.7, 1604.7, 1739.8, 1831.2, 1682.9, 2023.5, 1901.4, 1971.4, 2040.3, 2118.6, 2199.5],
  earn:   [473.1,  446.3,  126.8,  118.1,  135.6,  117.3,  107.3,  75.6,   106.5,  115.8,  131.0,  136.1,  224.4,  370.6,  342.9,  181.8,  493.8,  1093.9, 1537.7, 1554.3, 1430.1, 1243.4, 1103.6, 992.3,  960.8,  959.5],
  gaming: [0,      0,      0,      287.5,  139.7,  146.3,  221.6,  230.3,  248.5,  207.7,  116.0,  328.5,  247.7,  0,      0,      187.5,  0,      179.3,  32.7,   1044.3, 1139.6, 1179.5, 1237.9, 1300.4, 1364.1, 1428.6],
  covid:  [0,0,0,0,0,0,0,0,0,0,0,0,0,5855.8,6351.5,5725.1,0,0,0,0,0,0,0,0,0,0],
  netGR:  [26404.1,24112.1,21025.6,21523.1,22551.6,23618.8,25314.6,26198.0,27681.1,28325.4,29694.5,31218.2,33440.5,37248.6,42370.0,49630.4,47354.4,48548.0,49702.7,51857.1,52339.9,53289.6,54616.8,55846.1,57315.3,58849.4],
  trust:  [16610.9,16081.1,15024.1,17149.0,18032.4,19406.6,20620.4,20382.5,21127.2,21142.3,21432.4,22633.7,23627.3,23788.6,26718.1,29493.5,31637.8,33401.0,34828.2,30966.5,32191.4,31210.9,31226.4,30460.1,29969.7,30247.8],
  local:  [4401.7, 4245.1, 3968.2, 3850.8, 3911.2, 3959.7, 4064.7, 4246.5, 4572.1, 4689.7, 5058.6, 4956.7, 5206.1, 5006.2, 5284.5, 6220.7, 6860.6, 6866.6, 6761.1, 6815.7, 6884.5, 7000.2, 7147.6, 7301.1, 7463.5, 7626.8],
  fed:    [17838.8,18245.5,21044.3,28784.9,29572.0,23016.5,22974.1,24050.4,24155.0,25160.8,25645.6,27090.2,28154.3,36159.1,55759.9,41588.7,43604.1,42071.3,36742.6,37694.1,39125.7,35148.0,36239.0,37294.0,38426.1,39581.7],
  pctInc: [3.7,3.3,3.0,3.1,3.0,3.0,3.1,3.2,3.1,3.0,3.0,3.0,3.0,3.1,3.3,3.7,3.2,3.1,3.0,2.8,2.8,2.7,2.6,2.6,2.5,2.4],
  realPC: [1585.5,1399.4,1213.8,1212.0,1224.1,1240.0,1293.6,1309.3,1351.6,1359.5,1375.4,1397.3,1448.3,1588.8,1733.9,1897.4,1745.4,1727.3,1720.1,1660.0,1652.2,1629.5,1622.5,1615.1,1608.1,1603.2],
};

export const EDR_REVENUE_ROWS: EdrFiscalYearRow[] = RAW_YEARS.map((fy, i) => ({
  fy,
  isForecast: i >= EDR_FCST_START_INDEX,
  sales: RAW.sales[i],
  cit: RAW.cit[i],
  doc: RAW.doc[i],
  ins: RAW.ins[i],
  earn: RAW.earn[i],
  gaming: RAW.gaming[i],
  covid: RAW.covid[i],
  netGR: RAW.netGR[i],
  trust: RAW.trust[i],
  local: RAW.local[i],
  fed: RAW.fed[i],
  pctIncome: RAW.pctInc[i],
  realPerCapita2012: RAW.realPC[i],
}));

export function getAdjustedNetGR(row: EdrFiscalYearRow, stripCovid: boolean): number {
  return stripCovid ? row.netGR - row.covid : row.netGR;
}

export function getAllFundsTotal(row: EdrFiscalYearRow, stripCovid: boolean): number {
  return getAdjustedNetGR(row, stripCovid) + row.trust + row.local + row.fed;
}

export function computeModeledNetGR(
  params: EdrScenarioParams,
  stripCovid: boolean,
): number[] {
  const base = EDR_REVENUE_ROWS.map((row) => getAdjustedNetGR(row, stripCovid));
  if (params.preset === "edr" && !params.shockMode) {
    return base;
  }

  const anchor = EDR_REVENUE_ROWS[EDR_FCST_START_INDEX - 1];
  let sales = anchor.sales;
  let cit = anchor.cit;
  let other = anchor.netGR - sales - cit;

  const out = [...base];
  for (let i = EDR_FCST_START_INDEX; i < EDR_REVENUE_ROWS.length; i += 1) {
    const step = i - EDR_FCST_START_INDEX;
    let sr = params.salesRate / 100;
    let cr = params.citRate / 100;
    let or = params.otherRate / 100;

    if (params.shockMode) {
      if (step === 0) {
        sr = -0.055;
        cr = -0.1;
        or = -0.08;
      } else if (step === 1) {
        sr = -0.065;
        cr = -0.14;
        or = -0.06;
      } else if (step === 2) {
        sr = 0.015;
        cr = 0.03;
        or = 0.01;
      } else {
        sr = 0.035;
        cr = 0.05;
        or = 0.02;
      }
    }

    sales *= 1 + sr;
    cit *= 1 + cr;
    other *= 1 + or;
    out[i] = sales + cit + other;
  }

  return out;
}

export function summarizeModelImpact(modeled: number[]) {
  let sixYearDeltaM = 0;
  for (let i = EDR_FCST_START_INDEX; i < EDR_REVENUE_ROWS.length; i += 1) {
    sixYearDeltaM += modeled[i] - EDR_REVENUE_ROWS[i].netGR;
  }
  const fy2930DeltaM = modeled[EDR_FY2930_INDEX] - EDR_REVENUE_ROWS[EDR_FY2930_INDEX].netGR;
  const impliedFy2930BalanceM = EDR_LRO_FY2930_BASE_BALANCE_M + fy2930DeltaM;
  return {
    fy2526ActualM: EDR_REVENUE_ROWS[EDR_FCST_START_INDEX - 1].netGR,
    fy3132EdrM: EDR_REVENUE_ROWS[EDR_REVENUE_ROWS.length - 1].netGR,
    fy3132ModeledM: modeled[modeled.length - 1],
    sixYearDeltaM,
    fy2930DeltaM,
    impliedFy2930BalanceM,
  };
}

export function formatBillions(millions: number): string {
  return `$${(millions / 1000).toFixed(2)}B`;
}

export function formatSignedBillions(millions: number): string {
  const sign = millions >= 0 ? "+" : "-";
  return `${sign}$${(Math.abs(millions) / 1000).toFixed(2)}B`;
}
