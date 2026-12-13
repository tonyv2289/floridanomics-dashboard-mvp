export type TimePoint = {
  date: string;
  value: number;
};

export type Delta = {
  years: number;
  baseDate: string;
  absolute: number;
  percent: number | null;
};

export type MetricUnit = "percent" | "persons" | "thousands_jobs" | "count" | "usd_millions";
export type MetricSource = "BLS" | "FRED" | "Census_via_FRED";
export type SourceClassification =
  | "official_data"
  | "official_announcement"
  | "industry_research"
  | "advocacy_analysis";

export type DashboardSource = {
  id: string;
  name: string;
  url: string;
  notes: string;
  classification?: SourceClassification;
};

export type MetricVintage = {
  metricId: string;
  label: string;
  observationDate: string;
  observationPeriod: string;
  releaseDate: string | null;
  nextExpectedRelease: string | null;
  revisionStatus: string;
  sourceClass: SourceClassification;
  sourceLabel: string;
  sourceUrl: string;
};

export type ReleaseCalendarItem = {
  id: string;
  label: string;
  cadence: "monthly" | "quarterly" | "annual";
  latestPeriod: string;
  latestReleaseDate: string | null;
  nextExpectedRelease: string | null;
  sourceLabel: string;
  sourceUrl: string;
  note: string;
};

export type DataTrustLayer = {
  methodologyVersion: string;
  review?: { reviewedAt: string; summary: string; sections: Array<{ label: string; note: string }> };
  metricVintages: MetricVintage[];
  releaseCalendar: ReleaseCalendarItem[];
  sourceClasses: Array<{
    id: SourceClassification | "editorial_inference";
    label: string;
    description: string;
  }>;
  correctionPolicy: {
    reviewedAt: string;
    contact: string;
    commitment: string;
  };
};

export type Metric = {
  id: string;
  label: string;
  unit: MetricUnit;
  trendDirection: "up_good" | "down_good";
  latest: TimePoint;
  deltas: {
    oneYear: Delta | null;
    threeYear: Delta | null;
    fiveYear: Delta | null;
  };
  sparkline: TimePoint[];
  series: TimePoint[];
  source: MetricSource;
};

export type PopulationMetric = {
  id: "population";
  label: "Population";
  unit: "persons";
  trendDirection: "up_good";
  latest: TimePoint;
  deltas: {
    oneYear: Delta | null;
    threeYear: Delta | null;
    fiveYear: Delta | null;
  };
  sparkline: TimePoint[];
  series: TimePoint[];
  source: "Census_via_FRED";
};

export type IndustrySector = {
  id: string;
  label: string;
  latest: TimePoint;
  deltas: Metric["deltas"];
  sparkline: TimePoint[];
  source: "BLS";
};

export type MetroSnapshot = {
  id: string;
  name: string;
  unemploymentRate: Pick<Metric, "latest" | "deltas" | "sparkline">;
  laborForce: Pick<Metric, "latest" | "deltas" | "sparkline">;
  employmentLevel: Pick<Metric, "latest" | "deltas" | "sparkline">;
};

export type LeadingSignalChange = {
  label: string;
  absolute: number;
  percent: number | null;
};

export type LeadingSignal = {
  id: string;
  label: string;
  cadence: "daily" | "weekly" | "monthly";
  unit: "index" | "claims" | "units";
  trendDirection: "up_good" | "down_good";
  latest: TimePoint;
  changes: {
    recent: LeadingSignalChange | null;
    yearOver: LeadingSignalChange | null;
  };
  leads: string;
  source: { label: string; url: string };
  series: TimePoint[];
};

export type LeadingSection = {
  headline: string;
  summary: string;
  signals: LeadingSignal[];
};

export type BenchmarkWageRow = {
  stateId: string;
  name: string;
  avgWeeklyWage: number;
  yoyPercent: number | null;
};

export type BenchmarkPowerRow = {
  stateId: string;
  name: string;
  industrialCentsPerKwh: number;
  period: string;
};

export type BenchmarksSection = {
  headline: string;
  summary: string;
  wages: {
    period: string;
    rows: BenchmarkWageRow[];
    source: { label: string; url: string };
  };
  power: {
    rows: BenchmarkPowerRow[];
    source: { label: string; url: string };
  } | null;
};

export type InnovationMetricId =
  | "informationEmployment"
  | "professionalBusinessEmployment"
  | "businessApplications"
  | "realGsp"
  | "constructionEmployment";

export type InnovationResource = {
  id: string;
  name: string;
  category: "Capital" | "Programs" | "Ecosystem" | "Policy" | "Infrastructure";
  region: "Statewide" | "Miami" | "Tampa Bay" | "Orlando" | "Jacksonville";
  summary: string;
  url: string;
};

export type InsightSource = {
  label: string;
  url: string;
};

export type InsightStat = {
  label: string;
  value: string;
  context: string;
  source?: InsightSource;
  note?: string;
};

export type InsightSection = {
  eyebrow: string;
  title: string;
  summary: string;
  stats: InsightStat[];
  interpretation: string[];
  sources: InsightSource[];
};

export type FloridaBrainNote = {
  id: string;
  kicker: string;
  status: string;
  title: string;
  summary: string;
  ctaLabel?: string;
  href?: string;
  sources: InsightSource[];
};

export type PeerStateSnapshot = {
  id: "FL" | "TX" | "GA" | "NC" | "TN" | "AZ" | "UT" | "CA";
  name: string;
  shortName: string;
  positioning: string;
  watch: string;
  unemploymentRate: Pick<Metric, "latest" | "deltas" | "sparkline">;
  laborForce: Pick<Metric, "latest" | "deltas" | "sparkline">;
  nonfarmPayrolls: Pick<Metric, "latest" | "deltas" | "sparkline">;
  sources: InsightSource[];
};

export type BenchmarkExample = {
  id: string;
  name: string;
  model: string;
  takeaway: string;
  source: InsightSource;
};

export type StrategyCluster = {
  id: string;
  title: string;
  thesis: string;
  bottleneck: string;
  proof: string;
  whatToTrack: string;
  sources: InsightSource[];
};

export type StrategyScenario = {
  id: "base" | "ambition" | "risk";
  label: string;
  status: string;
  summary: string;
  signals: string[];
  sources: InsightSource[];
};

export type StrategyLayer = {
  headline: string;
  summary: string;
  peerStates: PeerStateSnapshot[];
  benchmarkExamples: BenchmarkExample[];
  clusters: StrategyCluster[];
  talentPipeline: InsightSection;
  scenarios: StrategyScenario[];
};

export type TalentSource = {
  id: string;
  label: string;
  url: string;
  note: string;
};

export type TalentInstitution = {
  name: string;
  region: "Central Florida" | "North Florida" | "South Florida" | "Southwest Florida" | "Statewide";
  graduates: number;
  employedPercent: number | null;
  fullTimePercent: number | null;
  averageAnnualWageUsd: number | null;
};

export type TalentDemandSignal = {
  occupation: string;
  soc: string;
  baseYear: number;
  projectedYear: number;
  baseEmployment: number;
  projectedEmployment: number;
  growthPercent: number;
  annualOpenings: number;
};

export type TalentPipelineSignal = {
  program: string;
  cip: string;
  credential: "Bachelor's degree";
  academicYear: string;
  graduates: number;
  employed: number;
  employedPercent: number;
  fullTimeEmployed: number;
  fullTimePercent: number;
  averageAnnualWageUsd: number;
  continuingEducation: number;
  continuingEducationPercent: number;
};

export type TalentCluster = {
  id: string;
  label: string;
  shortLabel: string;
  question: string;
  read: string;
  demand: TalentDemandSignal;
  pipeline: TalentPipelineSignal;
  institutions: TalentInstitution[];
  projectIds: string[];
  sourceIds: string[];
};

export type TalentMatchLayer = {
  headline: string;
  summary: string;
  coverageNote: string;
  methodology: string[];
  sources: TalentSource[];
  clusters: TalentCluster[];
};

export type TerminalSource = {
  id: string;
  label: string;
  url: string;
  tier: "official" | "industry" | "policy" | "benchmark" | "press" | "internal";
  note: string;
};

export type TerminalMetric = {
  id: string;
  label: string;
  value: string;
  context: string;
  read: string;
  sourceIds: string[];
};

export type TerminalIndexFactor = {
  id: string;
  label: string;
  score: number;
  maxScore: number;
  read: string;
  sourceIds: string[];
};

export type ProjectStage = "announced" | "site_selected" | "under_construction" | "operational";

export type ProjectAmountQualifier = "exact" | "minimum" | "undisclosed";

export type ProjectJobsQualifier = "exact" | "minimum" | "maximum" | "supports" | "undisclosed";

export type TerminalProject = {
  id: string;
  company: string;
  project: string;
  stateId: string;
  state: string;
  geography: string;
  isFlorida: boolean;
  sector: string;
  capexUsdMillions: number | null;
  amountQualifier: ProjectAmountQualifier;
  jobsAnnounced: number | null;
  jobsQualifier: ProjectJobsQualifier;
  averageWageUsd: number | null;
  stage: ProjectStage;
  stageDetail: string;
  announcedDate: string;
  expectedOperationalDate: string | null;
  expectedOperationalWindow?: string;
  facilityScale: string | null;
  lastVerifiedDate: string;
  strategicRead: string;
  sourceIds: string[];
};

export type ProjectHeadlineContext = {
  id: string;
  label: string;
  headline: string;
  treatment: string;
  sourceIds: string[];
};

export type ProjectCapexLedger = {
  headline: string;
  summary: string;
  coverageNote: string;
  methodology: string[];
  context: ProjectHeadlineContext[];
  projects: TerminalProject[];
};

export type GrantFundingType = "grant" | "cooperative_agreement";

export type GrantFundingLevel = "federal" | "state";

export type GrantStage = "awarded" | "active" | "completed";

export type GrantAmountQualifier = "exact" | "minimum";

export type GovernmentGrantAward = {
  id: string;
  recipient: string;
  recipientType: "state_agency" | "local_government" | "university" | "nonprofit" | "business";
  fundingAgency: string;
  administeringAgency: string | null;
  program: string;
  stateId: string;
  state: string;
  geography: string;
  isFlorida: boolean;
  sector: string;
  fundingType: GrantFundingType;
  fundingLevel: GrantFundingLevel;
  awardAmountUsdMillions: number;
  amountQualifier: GrantAmountQualifier;
  leveragedCapitalUsdMillions: number | null;
  jobsCreated: number | null;
  jobsRetained: number | null;
  stage: GrantStage;
  stageDetail: string;
  awardDate: string;
  performanceEndDate: string | null;
  assistanceListing: string | null;
  awardId: string | null;
  countInTotals: boolean;
  strategicRead: string;
  lastVerifiedDate: string;
  sourceIds: string[];
};

export type GovernmentGrantContext = {
  id: string;
  category: "appropriation" | "opportunity" | "contract";
  label: string;
  headline: string;
  treatment: string;
  sourceIds: string[];
};

export type GovernmentGrantsLedger = {
  headline: string;
  summary: string;
  coverageNote: string;
  methodology: string[];
  context: GovernmentGrantContext[];
  awards: GovernmentGrantAward[];
};

export type TerminalForecast = {
  id: string;
  claim: string;
  horizon: string;
  confidence: "low" | "medium" | "high";
  mechanism: string;
  leadingIndicators: string[];
  laggingIndicators: string[];
  baseCase: string;
  ambitionCase: string;
  riskCase: string;
  counterCase: string;
  updateTrigger: string;
  sourceIds: string[];
};

export type TerminalPolicyMemo = {
  id: string;
  title: string;
  stance: string;
  whatChanged: string;
  mechanism: string;
  recommendation: string;
  whatNotToDo: string;
  nextMoves: string[];
  sourceIds: string[];
};

export type TerminalEvidenceBlock = {
  id: string;
  title: string;
  briefCopy: string;
  exportUse: string;
  sourceIds: string[];
};

export type CompetitionSource = {
  id: string;
  label: string;
  url: string;
  note: string;
};

export type CompetitionMetric = {
  id: string;
  label: string;
  value: string;
  context: string;
  read: string;
  sourceIds: string[];
};

export type FdiCompetitorState = {
  id: "FL" | "TX" | "CA" | "NY" | "GA" | "NC" | "TN";
  name: string;
  tier: string;
  fdiJobs: number;
  greenfieldProjects: number;
  fdiPpeUsdBillions: number | null;
  firstYearExpendituresUsdBillions: number | null;
  capitalIntensityRead: string;
  posture: string;
  sourceIds: string[];
};

export type FdiObservatoryScore = {
  id: "stock" | "flow" | "quality" | "pipeline";
  label: string;
  score: number;
  maxScore: number;
  value: string;
  delta: string;
  status: string;
  read: string;
  sourceIds: string[];
};

export type FdiDeltaState = {
  id: string;
  state: string;
  latestExpendituresUsdBillions: number | null;
  oneYearExpendituresPercent: number | null;
  currentEmploymentThousands: number | null;
  oneYearEmploymentPercent: number | null;
  greenfieldSharePercent: number | null;
  momentum: "accelerating" | "mixed" | "slowing" | "suppressed";
  read: string;
  sourceIds: string[];
};

export type CompetitionArrowDirection = "up" | "right" | "down" | "neutral";

export type MetroCompetitionSignal = {
  label: string;
  direction: CompetitionArrowDirection;
  value: string;
  detail: string;
};

export type MetroCompetitionRegion = {
  id: string;
  name: string;
  federalName: string;
  role: string;
  momentum: "accelerating" | "mixed" | "slowing";
  verdict: string;
  read: string;
  signals: MetroCompetitionSignal[];
  sourceIds: string[];
};

export type PolicyToolkitState = {
  id: string;
  state: string;
  competitorSignal: string;
  tools: string[];
  floridaGap: string;
  sourceIds: string[];
};

export type MigrationRank = {
  rank: number;
  state: string;
  netMigration2021: number;
  netMigration2022: number;
};

export type SemiconductorCommitment = {
  id: string;
  label: string;
  valueUsd: number;
  context: string;
};

export type StateInvestmentFormat = "decimal1" | "usd0" | "pct1" | "signedPct1";

export type StateInvestmentMeasure = {
  id: string;
  label: string;
  question: string;
  period: string;
  format: StateInvestmentFormat;
  florida: { value: number; rank: number; rankOf: number; rankScope: string };
  reference: { label: string; value: number } | null;
  states: Array<{ state: string; value: number }>;
  read: string;
  caveat: string;
  sourceIds: string[];
};

export type StateInvestmentFact = {
  id: string;
  label: string;
  value: string;
  read: string;
  sourceIds: string[];
};

// Year-by-year common-method facility counts for all 50 states; each array aligns with `years`. Ties share a rank.
export type StateFacilityHistoryRow = {
  state: string;
  projects: number[];
  perMillion: number[];
  rankPerMillion: number[];
  rankProjects: number[];
};

export type StateFacilityHistory = {
  label: string;
  question: string;
  years: number[];
  states: StateFacilityHistoryRow[];
  medianPerMillion: number[];
  medianProjects: number[];
  read: string;
  caveat: string;
  sourceIds: string[];
};

export type StateReportedQualifier = "more_than" | "at_least" | "about" | "up_to";

// One state-published total for a year and basis, as the state reported it. Absent fields were not published; notes and units
// say what each figure measures (they differ by state), and the figure cites the state's report.
export type StateReportedCell = {
  capital?: number;
  capitalQualifier?: StateReportedQualifier;
  capitalNote?: string;
  jobs?: number;
  jobsQualifier?: StateReportedQualifier;
  jobsNote?: string;
  count?: number;
  countUnit?: string;
  programOnly?: boolean;
  viaSiteSelection?: boolean;
  period?: string;
  sourceIds: string[];
};

// Calendar- and fiscal-year arrays align with `years`; null means the state published no total for that year and basis.
export type StateReportedRow = {
  state: string;
  calendar: Array<StateReportedCell | null>;
  fiscal: Array<StateReportedCell | null>;
};

// Year by year as each state reports it: never ranked or summarized, because scopes differ by state.
export type StateReportedHistory = {
  label: string;
  question: string;
  years: number[];
  states: StateReportedRow[];
  read: string;
  caveat: string;
};

// Exported by the Florida Brain state investment tracker (see docs/state-investment-comparison.md).
export type StateInvestmentComparison = {
  schemaVersion: 1;
  generatedOn: string;
  evidenceCutoff: string;
  headline: string;
  summary: string;
  peerStates: string[];
  measures: StateInvestmentMeasure[];
  dataCenters: { headline: string; facts: StateInvestmentFact[]; caveat: string };
  facilityHistory?: StateFacilityHistory;
  reportedHistory?: StateReportedHistory;
  finalists: { headline: string; read: string; caveat: string; sourceIds: string[] };
  method: string[];
};

export type StateCompetitionLayer = {
  headline: string;
  summary: string;
  publicationNote: string;
  sources: CompetitionSource[];
  stateInvestment?: StateInvestmentComparison;
  metroComparison: {
    headline: string;
    summary: string;
    asOf: string;
    regions: MetroCompetitionRegion[];
  };
  internationalMetroComparison: {
    headline: string;
    summary: string;
    asOf: string;
    regions: MetroCompetitionRegion[];
  };
  fdiScoreboard: {
    headline: string;
    summary: string;
    observatory: {
      headline: string;
      summary: string;
      scores: FdiObservatoryScore[];
      deltas: FdiDeltaState[];
    };
  };
};

export type FederalFeedStatus = "live" | "fallback" | "needs_key" | "download_required" | "error";

export type FederalSourceTier = "federal_api" | "federal_download" | "federal_via_fred";

export type FederalSource = {
  id: string;
  agency: string;
  label: string;
  tier: FederalSourceTier;
  url: string;
  apiUrl?: string;
  envKey?: string;
  status: FederalFeedStatus;
  note: string;
};

export type FederalSignal = {
  id: string;
  label: string;
  value: string;
  unit: string;
  geography: string;
  period: string;
  sourceId: string;
  status: FederalFeedStatus;
  read: string;
  retrievedAt: string;
  sourceUrl: string;
  caveat?: string;
};

export type FederalDataLayer = {
  headline: string;
  summary: string;
  refreshedAt: string;
  sources: FederalSource[];
  signals: FederalSignal[];
  missingKeys: string[];
  nextFeeds: string[];
};

export type TerminalLayer = {
  headline: string;
  thesis: string;
  operatingQuestion: string;
  sources: TerminalSource[];
  aiCapexIndex: {
    label: string;
    score: number;
    maxScore: number;
    rating: string;
    caveat: string;
    metrics: TerminalMetric[];
    factors: TerminalIndexFactor[];
  };
  highWageMonitor: {
    headline: string;
    summary: string;
    metrics: TerminalMetric[];
  };
  projectLedger: ProjectCapexLedger;
  governmentGrantsLedger: GovernmentGrantsLedger;
  forecasts: TerminalForecast[];
  policyMemos: TerminalPolicyMemo[];
  evidenceBlocks: TerminalEvidenceBlock[];
};

export type TradeHeadlineMetric = {
  id: string;
  label: string;
  value: number;
  unit: "usd_billions" | "percent" | "count";
  helper: string;
};

export type TradeDelta = {
  id: "oneYear" | "sevenYear" | "fiscalYear" | "mfgShare";
  label: string;
  absolute: number | null;
  percent: number | null;
  baseLabel: string;
};

export type TradePartner = {
  rank: number;
  country: string;
  region: "LATAM" | "North America" | "Europe" | "Asia" | "Middle East" | "Africa";
};

export type TradeCategory = {
  rank: number;
  label: string;
  valueUsdBillions: number;
};

export type TradeShowResult = {
  id: string;
  show: string;
  window: string;
  reportedSalesUsdMillions: number;
};

export type TradeSection = {
  headline: string;
  asOf: string;
  releaseDate: string;
  releaseTitle: string;
  releaseUrl: string;
  heroMetrics: TradeHeadlineMetric[];
  deltas: TradeDelta[];
  topMarkets: TradePartner[];
  topCategories: TradeCategory[];
  selectFlorida: {
    headline: string;
    businessesServed: number;
    businessesWindow: string;
    salesGeneratedUsdMillions: number;
    showResults: TradeShowResult[];
  };
  bilateralTrade: {
    label: string;
    valueUsdBillions: number;
    oneYearAbsoluteUsdBillions: number;
    oneYearPercent: number;
    sevenYearAbsoluteUsdBillions: number;
    sevenYearPercent: number;
  };
  narrative: {
    headline: string;
    whatStandsOut: string[];
    watchOuts: string[];
    whyItMatters: string[];
  };
};

export type StructuralRealityMetric = {
  id: string;
  label: string;
  value: string;
  period: string;
  context: string;
  tone: "good" | "warn" | "neutral";
  source: InsightSource;
};

export type StructuralPeerRow = {
  state: string;
  isFlorida?: boolean;
  pcpi2024: string;
  realGdp2025: string;
  domesticMigration2025: string;
  rpp2024: string;
  taxProfile: string;
};

export type StructuralRealitySection = {
  eyebrow: string;
  headline: string;
  summary: string;
  reviewedAt: string;
  metrics: StructuralRealityMetric[];
  peerTable: {
    caption: string;
    note: string;
    rows: StructuralPeerRow[];
  };
  interpretation: string[];
  sources: InsightSource[];
};

export type DashboardDataset = {
  generatedAt: string;
  asOfLaborMarket: string;
  asOfPopulation: string;
  sources: DashboardSource[];
  trust: DataTrustLayer;
  heroMetrics: Array<"unemploymentRate" | "laborForce" | "nonfarmPayrolls" | "population" | "employmentLevel">;
  metrics: {
    unemploymentRate: Metric;
    laborForce: Metric;
    employmentLevel: Metric;
    nonfarmPayrolls: Metric;
    population: PopulationMetric;
  };
  industry: {
    sectors: IndustrySector[];
    strongestGrowers: IndustrySector[];
    laggards: IndustrySector[];
  };
  metros: MetroSnapshot[];
  narrative: {
    headline: string;
    whatStandsOut: string[];
    improving: string[];
    softening: string[];
    whyItMatters: string[];
  };
  innovation: {
    heroMetrics: InnovationMetricId[];
    metrics: Record<InnovationMetricId, Metric>;
    narrative: {
      headline: string;
      signals: string[];
      development: string[];
      momentum: string[];
    };
    resources: InnovationResource[];
  };
  scorecard2030: InsightSection;
  brainNotes: FloridaBrainNote[];
  strategy: StrategyLayer;
  talent: TalentMatchLayer;
  competition: StateCompetitionLayer;
  federal: FederalDataLayer;
  terminal: TerminalLayer;
  distinctives: {
    snowbirdIndex: InsightSection;
    spaceCoastCadence: InsightSection;
    latamGateway: InsightSection;
  };
  trade: TradeSection;
  leading?: LeadingSection;
  benchmarks?: BenchmarksSection;
  structuralReality?: StructuralRealitySection;
};
