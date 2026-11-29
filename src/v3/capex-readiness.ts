export type CapExPillarId = "site" | "workforce" | "climate" | "exec" | "closing";
export type CapExChipTone = "green" | "amber" | "red" | "info";
export type CapExPeerSortKey =
  | "state"
  | "projects"
  | "perM"
  | "footloosePerM"
  | "tfOverall"
  | "rpp"
  | "gdp"
  | "domMig";

export interface CapExIndicatorProvenance {
  id: string;
  label: string;
  value: string;
  unit: string;
  year: string;
  sourceLabel: string;
  sourceUrl: string;
  retrievedOn: string;
}

export interface CapExLeadHighlight {
  id: string;
  headline: string;
  detail: string;
  sourceUrl: string;
}

export interface CapExPillarSubRow {
  tone: CapExChipTone;
  label: "STRONG" | "MIXED" | "GAP" | "CONTEXT" | "RESEARCH";
  title: string;
  detail: string;
}

export interface CapExPillar {
  id: CapExPillarId;
  num: string;
  name: string;
  role: string;
  weight: number;
  headline: string;
  summary: string;
  subs: CapExPillarSubRow[];
}

export interface CapExPolicyChange {
  id: string;
  pillar: CapExPillarId;
  indicators: string;
  infraFirst: boolean;
  title: string;
  detail: string;
  timeline: string;
  hasRevenueTradeoff: boolean;
}

export interface CapExTradeoff {
  title: string;
  detail: string;
}

export interface CapExPeerRow {
  id: "FL" | "TX" | "NC" | "GA" | "OH" | "LA";
  state: string;
  isFlorida: boolean;
  projects: number;
  perM: number;
  footloose: number;
  footloosePerM: number;
  tfOverall: number;
  tfCorp: number;
  rpp: number;
  gdp: number;
  gdpLabel: string;
  domMig: number;
  domLabel: string;
}

export interface CapExSectorRow {
  label: string;
  highlight?: boolean;
  values: {
    FL: string;
    NC: string;
    GA: string;
    OH: string;
    TX: string;
    LA: string;
  };
}

export interface CapExStrategyTile {
  kicker: string;
  title: string;
  detail: string;
  accent?: boolean;
}

export interface CapExSourceLink {
  label: string;
  detail: string;
  url?: string;
}

export const CAPEX_METADATA = {
  publishedOn: "Nov. 29, 2026",
  publisher: "Floridanomics",
  indicatorYears: "2022 to 2026 (labeled per metric)",
  mode: "Verified public indicators (50-state composite pending)",
  disclosure:
    "The author served as Florida's Deputy Secretary of Economic Development from 2023 to 2024.",
  inventoryCsvPath: "data/megaprojects-1b-2022-2026.csv",
  inventoryStrictTotal: 287,
  inventoryStrictTotalYmOnly: 286,
  floridaStrictCount: 5,
  floridaStrictRankLabel: "Tied #17 of 50",
} as const;

export const CAPEX_INDICATORS: CapExIndicatorProvenance[] = [
  {
    id: "fl-gdp-scale",
    label: "Florida nominal economy",
    value: "$1.9 trillion",
    unit: "USD (14th largest globally)",
    year: "2026",
    sourceLabel: "Florida Scorecard",
    sourceUrl: "https://thefloridascorecard.org/",
    retrievedOn: "2026-11-29",
  },
  {
    id: "fl-real-gdp-2025",
    label: "Florida real GDP growth",
    value: "+2.83%",
    unit: "annual percent change (#11 of 50)",
    year: "2025",
    sourceLabel: "BEA SAGDP9",
    sourceUrl: "https://apps.bea.gov/regional/zip/SAGDP.zip",
    retrievedOn: "2026-11-29",
  },
  {
    id: "fl-business-apps-2025",
    label: "Florida business applications",
    value: "649,800",
    unit: "applications (#1 U.S.)",
    year: "2025",
    sourceLabel: "Census Business Formation Statistics",
    sourceUrl: "https://www.census.gov/econ/bfs/csv/bfs_monthly.csv",
    retrievedOn: "2026-11-29",
  },
  {
    id: "fl-net-agi-2023-2024",
    label: "Florida net AGI inflow",
    value: "+$15.8 billion",
    unit: "net adjusted gross income (#1 U.S.)",
    year: "2023 to 2024",
    sourceLabel: "IRS SOI State-to-State Migration",
    sourceUrl: "https://www.irs.gov/statistics/soi-tax-stats-migration-data-2023-2024",
    retrievedOn: "2026-11-29",
  },
  {
    id: "fl-rpp-2024",
    label: "Florida all-items price level (RPP)",
    value: "103.4",
    unit: "index (U.S. = 100; Miami MSA 114.2)",
    year: "2024",
    sourceLabel: "BEA SARPP and MARPP (Feb. 19, 2026)",
    sourceUrl: "https://apps.bea.gov/regional/zip/SARPP.zip",
    retrievedOn: "2026-11-29",
  },
  {
    id: "fl-dom-mig-2025",
    label: "Florida net domestic migration",
    value: "+22,517",
    unit: "residents (#8 of 50)",
    year: "2025",
    sourceLabel: "U.S. Census Vintage 2025",
    sourceUrl:
      "https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/state/totals/NST-EST2025-ALLDATA.csv",
    retrievedOn: "2026-11-29",
  },
  {
    id: "fl-tax-foundation-2027",
    label: "Florida Tax Foundation overall and corporate rank",
    value: "#4 overall / #25 corporate",
    unit: "rank of 50 states",
    year: "2027",
    sourceLabel: "Tax Foundation 2027 State Tax Competitiveness Index",
    sourceUrl:
      "https://taxfoundation.org/research/all/state/2027-state-tax-competitiveness-index/",
    retrievedOn: "2026-11-29",
  },
  {
    id: "fl-csx-sites-2026",
    label: "Florida CSX Select Sites",
    value: "9",
    unit: "certified rail sites across 7 counties",
    year: "2026",
    sourceLabel: "CSX 2026 Florida Fact Sheet",
    sourceUrl:
      "https://www.csx.com/share/wwwcsx15/assets/File/About_Us/State_Facts/CSXT-003696_2026-Florida-State-Fact-Sheet.pdf",
    retrievedOn: "2026-11-29",
  },
  {
    id: "fl-mfg-jobs-2022-2025",
    label: "Florida manufacturing jobs growth",
    value: "+4.2%",
    unit: "percent change (#4 of 50; U.S. -1.3%)",
    year: "2022 to 2025",
    sourceLabel: "BLS Current Employment Statistics",
    sourceUrl: "https://www.bls.gov/sae/",
    retrievedOn: "2026-11-29",
  },
  {
    id: "fl-jggf-rif-fy2026-27",
    label: "Florida project infrastructure appropriations",
    value: "$62 million",
    unit: "FY 2026-27 (JGGF $40M + Rural Infrastructure Fund $22M)",
    year: "FY 2026-27",
    sourceLabel: "Florida Senate FY 2026-27 Budget Summary",
    sourceUrl:
      "https://www.flsenate.gov/PublishedContent/Offices/President/Budget_Release_and_Summary_Combined.pdf",
    retrievedOn: "2026-11-29",
  },
];

export const CAPEX_LEADS: CapExLeadHighlight[] = [
  {
    id: "apps",
    headline: "1st · Business apps",
    detail: "About 649,800 filings in 2025 (Census BFS)",
    sourceUrl: "https://www.census.gov/econ/bfs/csv/bfs_monthly.csv",
  },
  {
    id: "agi",
    headline: "1st · Net AGI inflow",
    detail: "+$15.8 billion net AGI (IRS, 2023 to 2024)",
    sourceUrl: "https://www.irs.gov/statistics/soi-tax-stats-migration-data-2023-2024",
  },
  {
    id: "taxes",
    headline: "4th · Overall taxes",
    detail: "Best of six peers (Tax Foundation, 2027)",
    sourceUrl:
      "https://taxfoundation.org/research/all/state/2027-state-tax-competitiveness-index/",
  },
];

export const CAPEX_PILLARS: CapExPillar[] = [
  {
    id: "site",
    num: "01",
    name: "Sites, power, and permitting",
    role: "First screen",
    weight: 30,
    headline: "9 CSX rail sites · FPL large-load tariff active · Duke rejected 5-0",
    summary:
      "Sites and power are the first screen for $1 billion projects. Florida has nine CSX-certified sites across seven counties and FPL large-load rates in place, while Duke Energy Florida's filing and advanced-reactor permitting remain unfinished.",
    subs: [
      {
        tone: "amber",
        label: "MIXED",
        title: "Certified industrial sites: nine CSX Select Sites, peer comparison pending",
        detail:
          "CSX certifies nine Florida sites across seven counties, none on the Space Coast (CSX, 2026). Okaloosa County's Shoal River Ranch (about 2,043 ready acres, 230 kV transmission on site) landed Williams International in 2025. A 50-state count of 500+ acre sites on a single acreage rule will anchor indicator P1c.",
      },
      {
        tone: "amber",
        label: "MIXED",
        title: "Large-load power rates: FPL in place, Duke sent back",
        detail:
          "The PSC approved FPL's large-load rates on Nov. 20, 2025 (effective Jan. 1, 2026). Ch. 2026-65 (CS/CS/SB 484, effective July 1, 2026) required every investor-owned utility to file a 50 MW+ tariff by Oct. 1, 2026; the PSC rejected Duke Energy Florida's filing 5-0 on Nov. 3, 2026. TECO and FPUC filings are pending. Municipal utilities and co-ops are outside the law.",
      },
      {
        tone: "amber",
        label: "MIXED",
        title: "Advanced nuclear permitting: passed the House, died in the Senate",
        detail:
          "CS/CS/HB 1461 passed the Florida House 108-0 on March 5, 2026 and died in Senate Rules on March 13, 2026. SB 1696 died in Senate Regulated Industries.",
      },
      {
        tone: "info",
        label: "CONTEXT",
        title: "Central Florida groundwater (unscored context)",
        detail:
          "The 2025 CFWI plan (Nov. 13, 2025) finds 760 MGD of sustainable groundwater against 856 MGD of projected 2045 demand (96 MGD gap across Orange, Osceola, Polk, Seminole, and southern Lake counties), and concludes demand can be met through 2045 with 167 supply and resource projects and 27 conservation projects.",
      },
      {
        tone: "info",
        label: "CONTEXT",
        title: "Local pauses on large data centers (unscored context)",
        detail:
          "More than 20 Florida counties and cities have considered or adopted pauses on large data centers in 2026. Context only: county land-use authority is a choice Florida protects.",
      },
    ],
  },
  {
    id: "workforce",
    num: "02",
    name: "Workforce and cost of living",
    role: "Second screen",
    weight: 25,
    headline: "+4.2% mfg jobs (#4 U.S.) · BEA 2024 price level 103.4 (highest of six peers)",
    summary:
      "Florida brings 23.5 million residents, top-five manufacturing job growth, and the leading aviation MRO cluster, alongside the highest all-items price level of the six states and private wages below the U.S. average.",
    subs: [
      {
        tone: "green",
        label: "STRONG",
        title: "23.5 million people; manufacturing jobs up 4.2% since 2022",
        detail:
          "Manufacturing jobs grew 4.2% from 2022 to 2025, 4th of 50, while the U.S. lost 1.3% (BLS CES). Florida ranks 1st in aviation MRO establishments, jobs, and revenue (SelectFlorida).",
      },
      {
        tone: "amber",
        label: "MIXED",
        title: "Manufacturing output per worker: 31st",
        detail:
          "$178,367 against $218,271 for the U.S. (2023 Florida Manufacturing Report, FloridaCommerce and FloridaMakes, 2022 data).",
      },
      {
        tone: "red",
        label: "GAP",
        title: "Prices above the U.S. average, pay below it",
        detail:
          "BEA 2024 all-items price level is 103.4 in Florida (Miami 114.2; U.S. = 100), above every competitor on this page (TX 97.1, GA 96.3, NC 94.3, OH 92.8, LA 88.2). Private-sector pay was 92% of the U.S. average in 2025 ($72,719, BLS QCEW). Net domestic migration fell from 310,892 in 2022 to 22,517 in 2025, 8th among states (Census Vintage 2025).",
      },
    ],
  },
  {
    id: "climate",
    num: "03",
    name: "Taxes and operating costs",
    role: "20-year cost",
    weight: 20,
    headline: "Tax Foundation 2027: 4th overall (best of six) · 25th corporate · 21st property",
    summary:
      "Florida ranks 4th overall on the Tax Foundation's 2027 index, ahead of Texas (5th) and North Carolina (11th), and provides statutory credits for $100M+ capital projects alongside a 5.5% statutory corporate rate.",
    subs: [
      {
        tone: "green",
        label: "STRONG",
        title: "4th overall on Tax Foundation 2027; no personal income tax",
        detail:
          "No personal income tax, which matters most to pass-through owners and high earners. Property tax component ranks 21st. Citizens Property Insurance declined from 1.41 million policies in Oct. 2023 to about 270,000 by Sept. 2026 following SB 2-A (2022) and HB 837 (2023), with private insurers taking policies back.",
      },
      {
        tone: "amber",
        label: "MIXED",
        title: "Corporate income tax: 5.5%, with credits for large projects",
        detail:
          "Rates for 2026: North Carolina 2.0% (1% in 2028, 0% after 2029), Georgia 4.99%, Louisiana 5.5% flat (franchise tax repealed 2026); Texas (0.75% margins) and Ohio (0.26% CAT) tax margins or gross receipts. Tax Foundation 2027 corporate rank: NC 4th, LA 10th, GA 16th, FL 25th, OH 45th, TX 46th. Florida offers the Capital Investment Tax Credit (s. 220.191, F.S.: up to 100% of a $100M+ project's corporate tax for up to 20 years) and sales-only apportionment for $250M+ of capital spending (s. 220.153, F.S.). Giroud and Rauh (2019): C-corporation jobs and establishments fall 0.4% to 0.5% per point of state corporate tax in the short run for existing multistate firms, about half from moves to other states.",
      },
      {
        tone: "info",
        label: "CONTEXT",
        title: "Amendment 3 property tax structure (passed 61.98%, Nov. 2026)",
        detail:
          "Raises the non-school homestead exemption to $150,000 in 2027 and $250,000 in 2028 (indexed) and cuts the yearly assessment cap on non-homestead property from 10% to 5% for non-school levies. New industrial plants expand the local tax base while reassessment of existing commercial parcels adds less each year.",
      },
    ],
  },
  {
    id: "exec",
    num: "04",
    name: "State execution: one team, clear timelines",
    role: "Speed",
    weight: 15,
    headline: "Document checklist (E1 to E5) · 3 regional $1B+ industrial wins",
    summary:
      "Measured from statutes, budgets, and public records rather than subjective calls. Five document-backed checks (E1 to E5) will anchor this pillar in the 50-state rubric.",
    subs: [
      {
        tone: "green",
        label: "STRONG",
        title: "Recent $1B+ wins in three regions",
        detail:
          "SpaceX in Brevard ($1.8B, Space Florida); Williams International in Okaloosa ($1.04B, Shoal River Ranch; Triumph Gulf Coast and a 2022 Job Growth Grant to the county, with Space Florida as a partner); Johnson & Johnson Vision in Duval ($1.0B).",
      },
      {
        tone: "green",
        label: "STRONG",
        title: "E4 · Independent evaluation of incentives required by law",
        detail:
          "Florida meets E4 through mandatory independent ROI reviews by the Office of Economic and Demographic Research (s. 288.0001, F.S.).",
      },
      {
        tone: "amber",
        label: "MIXED",
        title: "Permit timelines for major projects are not set in law (E3)",
        detail:
          "A public statutory permit clock for major industrial builds has been proposed but not enacted. Checklist items E1 (one lead deal team with commitment authority; s. 20.60 names the Secretary of Commerce as chief negotiator), E2 (public statewide site inventory with utility data), and E5 (dedicated site-readiness budget appropriation) will be verified identically across all 50 states.",
      },
    ],
  },
  {
    id: "closing",
    num: "05",
    name: "Public infrastructure and training",
    role: "Tiebreaker",
    weight: 10,
    headline: "$40M JGGF + $22M Rural Infra (FY 2026-27) · Cash giveaways excluded",
    summary:
      "Florida funds public infrastructure and training grants and does not write cash checks to companies. Cash bidding is not scored; comparable peer infrastructure and training budgets will be pulled from FY 2026-27 budget acts.",
    subs: [
      {
        tone: "amber",
        label: "MIXED",
        title: "Job Growth Grant Fund: $40M in FY 2026-27",
        detail:
          "Between $40M and $85M a year since 2017 for public infrastructure and training. Florida also funds the Rural Infrastructure Fund ($22M in FY 2026-27), Quick Response Training (CareerSource Florida), Triumph Gulf Coast in Northwest Florida, Space Florida financing, the Capital Investment Tax Credit, and sales-only apportionment. Peer budget amounts per capita will be populated from enacted state budgets.",
      },
      {
        tone: "info",
        label: "RESEARCH",
        title: "What the research finds (Bartik 2018; Slattery and Zidar 2020)",
        detail:
          "Typical incentives change 2% to 25% of location decisions (Bartik 2018; 12.7% median across all 34 studies, 3.4% median of the seven least-biased estimates). Bartik puts the cost per direct job created at about $90,000 for manufacturing extension, $96,000 for customized training, and $181,000 for infrastructure, against $509,000 for business tax incentives. Slattery and Zidar (2020): the average company-specific deal is $178M for 1,500 promised jobs, with no strong evidence of broader state growth.",
      },
    ],
  },
];

export const CAPEX_POLICY_CHANGES: CapExPolicyChange[] = [
  {
    id: "sb484_tariffs",
    pillar: "site",
    indicators: "P1b",
    infraFirst: true,
    title: "Approve remaining SB 484 large-load utility tariffs",
    detail:
      "Moves P1b from FPL-only approval toward full investor-owned utility coverage (Duke, TECO, FPUC). Preserves cost-causation shield.",
    timeline: "2026 to 2027 (Florida PSC orders)",
    hasRevenueTradeoff: false,
  },
  {
    id: "optin_sites",
    pillar: "site",
    indicators: "P1c, E2, E5",
    infraFirst: true,
    title: "Pre-clear opt-in inland sites and publish utility data",
    detail:
      "Use Space Florida's site and financing approach in counties that opt in; publish a statewide industrial site inventory with utility capacity.",
    timeline: "2027 to 2029 (requires county opt-in and budget line)",
    hasRevenueTradeoff: false,
  },
  {
    id: "permit_clock",
    pillar: "exec",
    indicators: "P1d, E3",
    infraFirst: true,
    title: "Set state permit timelines for major projects in law",
    detail:
      "Moves P1d and E3 from proposed to enacted in statute or rule, giving site selectors predictable review clocks.",
    timeline: "2027 Legislative Session",
    hasRevenueTradeoff: false,
  },
  {
    id: "infra_fund",
    pillar: "closing",
    indicators: "C2",
    infraFirst: true,
    title: "Expand public infrastructure and training grants",
    detail:
      "Raises C2 per-capita public infrastructure dollars (JGGF $40M + RIF $22M in FY 2026-27) for public roads, utilities, and training. No cash checks to companies.",
    timeline: "FY 2027-28 Budget",
    hasRevenueTradeoff: false,
  },
  {
    id: "nuclear_bill",
    pillar: "site",
    indicators: "P1 context",
    infraFirst: false,
    title: "Enact advanced-reactor permitting framework (HB 1461)",
    detail:
      "Permitting only (passed House 108-0 in March 2026, died in Senate Rules). Adds no baseload power in 2027 to 2029.",
    timeline: "2027 Session; power impact beyond 2030",
    hasRevenueTradeoff: false,
  },
  {
    id: "cit_review",
    pillar: "climate",
    indicators: "P3a, P3c",
    infraFirst: false,
    title: "Lower corporate rate or broaden CapEx expensing",
    detail:
      "Moves P3a (#25 corporate rank, 5.5% statutory rate) vs. North Carolina (2.0% in 2026, 0% after 2029). Significant state revenue trade-off alongside existing CITC and s. 220.153.",
    timeline: "2027 to 2029 (major fiscal decision)",
    hasRevenueTradeoff: true,
  },
];

export const CAPEX_TRADEOFFS: CapExTradeoff[] = [
  {
    title: "No corporate cash bidding",
    detail:
      "Florida funds public infrastructure and training grants instead of discretionary cash checks to companies (consistent with Bartik 2018 and Slattery and Zidar 2020).",
  },
  {
    title: "Ratepayer protection by law (Ch. 2026-65)",
    detail:
      "Investor-owned utilities must ensure 50 MW+ loads cover their own costs. The PSC rejected Duke Energy Florida's filing 5-0 on Nov. 3, 2026 under that rule.",
  },
  {
    title: "County land-use authority",
    detail:
      "More than 20 Florida counties and cities weighed or adopted data center pauses in 2026. Local zoning stays with local voters; state tools back opt-in counties.",
  },
  {
    title: "Physical and water realities",
    detail:
      "Groundwater permitting, hurricane exposure, and commercial windstorm insurance are structural facts tracked here until comparable 50-state indicators exist.",
  },
];

export const CAPEX_PEERS: readonly CapExPeerRow[] = [
  {
    id: "TX",
    state: "Texas",
    isFlorida: false,
    projects: 41,
    perM: 1.3,
    footloose: 12,
    footloosePerM: 0.38,
    tfOverall: 5,
    tfCorp: 46,
    rpp: 97.1,
    gdp: 2.85,
    gdpLabel: "+2.8%",
    domMig: 67299,
    domLabel: "+67,299",
  },
  {
    id: "NC",
    state: "North Carolina",
    isFlorida: false,
    projects: 14,
    perM: 1.3,
    footloose: 13,
    footloosePerM: 1.16,
    tfOverall: 11,
    tfCorp: 4,
    rpp: 94.3,
    gdp: 1.83,
    gdpLabel: "+1.8%",
    domMig: 84064,
    domLabel: "+84,064",
  },
  {
    id: "GA",
    state: "Georgia",
    isFlorida: false,
    projects: 10,
    perM: 0.9,
    footloose: 7,
    footloosePerM: 0.62,
    tfOverall: 24,
    tfCorp: 16,
    rpp: 96.3,
    gdp: 2.89,
    gdpLabel: "+2.9%",
    domMig: 27333,
    domLabel: "+27,333",
  },
  {
    id: "OH",
    state: "Ohio",
    isFlorida: false,
    projects: 16,
    perM: 1.3,
    footloose: 6,
    footloosePerM: 0.5,
    tfOverall: 36,
    tfCorp: 45,
    rpp: 92.8,
    gdp: 2.39,
    gdpLabel: "+2.4%",
    domMig: 11926,
    domLabel: "+11,926",
  },
  {
    id: "LA",
    state: "Louisiana",
    isFlorida: false,
    projects: 21,
    perM: 4.5,
    footloose: 6,
    footloosePerM: 1.3,
    tfOverall: 23,
    tfCorp: 10,
    rpp: 88.2,
    gdp: 1.54,
    gdpLabel: "+1.5%",
    domMig: -14387,
    domLabel: "-14,387",
  },
  {
    id: "FL",
    state: "Florida",
    isFlorida: true,
    projects: 5,
    perM: 0.2,
    footloose: 3,
    footloosePerM: 0.13,
    tfOverall: 4,
    tfCorp: 25,
    rpp: 103.4,
    gdp: 2.83,
    gdpLabel: "+2.8%",
    domMig: 22517,
    domLabel: "+22,517",
  },
];

export const CAPEX_SECTOR_ROWS: CapExSectorRow[] = [
  {
    label: "All $1B+ projects announced",
    values: { FL: "5", NC: "14", GA: "10", OH: "16", TX: "41", LA: "21" },
  },
  {
    label: "Data centers and AI",
    values: { FL: "2", NC: "1", GA: "3", OH: "10", TX: "17", LA: "4" },
  },
  {
    label: "LNG, oil and gas, chemicals, and mining",
    values: { FL: "0", NC: "0", GA: "0", OH: "0", TX: "12", LA: "11" },
  },
  {
    label: "Footloose manufacturing and industrial (excl. rows above)",
    highlight: true,
    values: { FL: "3", NC: "13", GA: "7", OH: "6", TX: "12", LA: "6" },
  },
  {
    label: "Footloose projects per million residents (2025 pop.)",
    highlight: true,
    values: { FL: "0.13", NC: "1.16", GA: "0.62", OH: "0.50", TX: "0.38", LA: "1.30" },
  },
  {
    label: "Expansion of an existing in-state employer (retention / grow)",
    values: {
      FL: "2 (40%)",
      NC: "7 (50%)",
      GA: "8 (80%)",
      OH: "8 (50%)",
      TX: "23 (56%)",
      LA: "6 (29%)",
    },
  },
];

export const CAPEX_STRATEGY_TILES: CapExStrategyTile[] = [
  {
    kicker: "Core Strategy",
    title: "Attract",
    detail:
      "Recruit net-new talent, private capital, corporate expansions, and greenfield foreign investment.",
  },
  {
    kicker: "Core Strategy",
    title: "Grow",
    detail:
      "Scale existing Florida companies, founders, research anchors, and in-state supply chains.",
  },
  {
    kicker: "Core Strategy",
    title: "Retain",
    detail:
      "Keep employers expanding in Florida by removing friction on power, permitting, and living costs.",
  },
  {
    kicker: "Around all three",
    title: "Branding and Marketing",
    detail:
      "Companies form a view of a state before the first site visit. Accurate public data shapes that view.",
    accent: true,
  },
];

export const CAPEX_SOURCES: CapExSourceLink[] = [
  {
    label: "Florida Scorecard",
    detail: "$1.9 trillion economy, 14th globally",
    url: "https://thefloridascorecard.org/",
  },
  {
    label: "BEA SAGDP9",
    detail: "2025 real GDP growth (FL +2.83% #11, TX +2.85%, GA +2.89%, OH +2.39%, NC +1.83%, LA +1.54%)",
    url: "https://apps.bea.gov/regional/zip/SAGDP.zip",
  },
  {
    label: "BEA SARPP and MARPP",
    detail: "2024 Regional Price Parities (Feb. 19, 2026; next release Dec. 10, 2026: FL 103.4, Miami 114.2, TX 97.1, GA 96.3, NC 94.3, OH 92.8, LA 88.2)",
    url: "https://apps.bea.gov/regional/zip/SARPP.zip",
  },
  {
    label: "U.S. Census Vintage 2025",
    detail: "population and net domestic migration",
    url: "https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/state/totals/NST-EST2025-ALLDATA.csv",
  },
  {
    label: "Census Business Formation Statistics",
    detail: "Nov. 12, 2026 revision: about 649,800 Florida business applications in 2025, 1st",
    url: "https://www.census.gov/econ/bfs/csv/bfs_monthly.csv",
  },
  {
    label: "IRS SOI Migration Data (2023 to 2024)",
    detail: "Nov. 20, 2026: FL +$15.8B net AGI (1st), +21,808 net households (5th)",
    url: "https://www.irs.gov/statistics/soi-tax-stats-migration-data-2023-2024",
  },
  {
    label: "Tax Foundation 2027 State Tax Competitiveness Index",
    detail: "Nov. 5, 2026: overall and corporate ranks",
    url: "https://taxfoundation.org/research/all/state/2027-state-tax-competitiveness-index/",
  },
  {
    label: "CSX 2026 Florida Fact Sheet",
    detail: "nine certified Select Sites across seven counties (including Shoal River Ranch, Okaloosa)",
    url: "https://www.csx.com/share/wwwcsx15/assets/File/About_Us/State_Facts/CSXT-003696_2026-Florida-State-Fact-Sheet.pdf",
  },
  {
    label: "SelectFlorida Aerospace and Aviation",
    detail: "1st in aviation MRO establishments, jobs, and revenue",
    url: "https://selectflorida.org/why-florida/industries/aerospace-aviation",
  },
  {
    label: "Ch. 2026-65 (CS/CS/SB 484)",
    detail: "large-load utility cost-causation rule, effective July 1, 2026",
    url: "https://www.flsenate.gov/Session/Bill/2026/484",
  },
  {
    label: "Florida PSC FPL Settlement Order",
    detail: "large-load rates approved Nov. 20, 2025 (effective Jan. 1, 2026)",
    url: "https://www.psc.state.fl.us/news-links/12299",
  },
  {
    label: "CS/CS/HB 1461 (2026)",
    detail: "advanced nuclear permitting (passed House 108-0, died in Senate Rules)",
    url: "https://flsenate.gov/Session/Bill/2026/1461",
  },
  {
    label: "s. 220.191, F.S. (Capital Investment Tax Credit)",
    detail: "up to 100% corporate tax offset for qualifying $100M+ capital projects",
    url: "https://www.flsenate.gov/Laws/Statutes/2025/220.191",
  },
  {
    label: "2025 CFWI Regional Water Supply Plan",
    detail: "approved Nov. 13, 2025",
    url: "https://www.sfwmd.gov/news-events/news/sfwmd-governing-board-approves-central-florida-water-initiative-regional-water",
  },
  {
    label: "Bartik (2018), Slattery and Zidar (2020), and Giroud and Rauh (2019)",
    detail: "incentive effectiveness and corporate tax elasticity research",
    url: "https://research.upjohn.org/up_workingpapers/289",
  },
];

export function defaultSortDesc(key: CapExPeerSortKey): boolean {
  return !(key === "tfOverall" || key === "rpp" || key === "state");
}

export function sortCapexPeers(
  peers: readonly CapExPeerRow[],
  sortKey: CapExPeerSortKey,
  sortDesc: boolean,
): CapExPeerRow[] {
  return [...peers].sort((a, b) => {
    const va = a[sortKey];
    const vb = b[sortKey];
    if (typeof va === "string" && typeof vb === "string") {
      return sortDesc ? vb.localeCompare(va) : va.localeCompare(vb);
    }
    return sortDesc ? Number(vb) - Number(va) : Number(va) - Number(vb);
  });
}
