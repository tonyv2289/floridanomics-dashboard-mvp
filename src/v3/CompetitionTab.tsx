import { SectionLead, ViewChooser } from "./SectionLead";
import { formatDateLabel } from "../lib/dashboard";
import clsx from "clsx";
import {
  formatNullablePercent,
  formatNullableSignedPercent,
  formatNullableThousands,
  formatNullableUsdBillions,
  getDirectionArrow,
  getMomentumArrow,
} from "./format";
import {
  COMPETITION_VIEW_OPTIONS,
  type CompetitionViewId,
} from "./constants";
import { CompetitionSourceList, Frame } from "./primitives";
import { ProjectCapexLedger } from "./ProjectCapexLedger";
import { GovernmentGrantsLedger } from "./GovernmentGrantsLedger";
import { StateInvestmentView } from "./StateInvestmentView";
import type { DashboardDataset } from "../types/dashboard";

function reviewPeriod(entries: { lastVerifiedDate: string }[]) {
  const dates = entries.map((entry) => entry.lastVerifiedDate).sort();
  if (!dates.length) return "Selected records";
  return dates[0] === dates[dates.length - 1]
    ? `Reviewed ${formatDateLabel(dates[0])}`
    : `Checked ${formatDateLabel(dates[0], { month: "short", day: "numeric" })} to ${formatDateLabel(dates[dates.length - 1])}`;
}

function CompetitionHero({ dataset, view }: { dataset: DashboardDataset; view: CompetitionViewId }) {
  const { stateInvestment, metroComparison, internationalMetroComparison, fdiScoreboard } = dataset.competition;
  const { projects } = dataset.terminal.projectLedger;
  const { awards } = dataset.terminal.governmentGrantsLedger;
  const florida = fdiScoreboard.observatory.deltas.find((state) => state.id === "FL");
  switch (view) {
    case "states":
      return (
        <SectionLead
          section="State comparison"
          period={
            stateInvestment ? `Through ${formatDateLabel(stateInvestment.evidenceCutoff)}` : "Selected states"
          }
          title={
            <>
              How does Florida compete for <em>investment?</em>
            </>
          }
          landmark="panhandle"
        >
          Compare Florida with {stateInvestment?.peerStates.length ?? "other"} competing states on project size,
          jobs, and the industries behind each deal.
        </SectionLead>
      );
    case "projects":
      return (
        <SectionLead
          section="Capital investment"
          period={reviewPeriod(projects)}
          title={
            <>
              <em>{projects.filter((project) => project.isFlorida).length} Florida projects</em> in focus
            </>
          }
          landmark="space-coast"
        >
          Follow {projects.length} selected projects in Florida and competing states from announcement to
          operation. Compare disclosed investment, jobs promised, and progress at each site.
        </SectionLead>
      );
    case "grants":
      return (
        <SectionLead
          section="Government awards"
          period={reviewPeriod(awards)}
          title={
            <>
              What did <em>public funding</em> deliver?
            </>
          }
          landmark="northeast"
        >
          Trace {awards.length} selected awards in Florida and competing states. Compare the public contribution
          with documented investment and jobs.
        </SectionLead>
      );
    case "metro":
      return (
        <SectionLead
          section="U.S. metros"
          period={metroComparison.asOf.split(";")[0]}
          title={
            <>
              <em>{metroComparison.regions.length} labor markets</em> side by side
            </>
          }
          landmark="south-florida"
        >
          Compare local hiring conditions using the same federal survey for each metro. These figures retain
          seasonal changes.
        </SectionLead>
      );
    case "international":
      return (
        <SectionLead
          section="International metros"
          period={internationalMetroComparison.asOf.split("; ").at(-1) ?? "Selected case studies"}
          title={
            <>
              What can Florida learn from <em>other cities?</em>
            </>
          }
          landmark="tampa-bay"
        >
          Explore how {internationalMetroComparison.regions.length} cities attract investment through ports,
          talent, technology, and public policy. Each profile includes its own sources.
        </SectionLead>
      );
    case "fdi":
      return (
        <SectionLead
          section="Foreign direct investment"
          period="BEA · 2025"
          title={
            <>
              Florida drew <em>{formatNullableUsdBillions(florida?.latestExpendituresUsdBillions ?? null)}</em> in
              new FDI
            </>
          }
          landmark="south-florida"
        >
          {fdiScoreboard.summary}
          {florida && <CompetitionSourceList dataset={dataset} sourceIds={florida.sourceIds} />}
        </SectionLead>
      );
  }
}

function MetroCompetitionView({
  dataset,
  comparison,
  label,
}: {
  dataset: DashboardDataset;
  comparison:
    | DashboardDataset["competition"]["metroComparison"]
    | DashboardDataset["competition"]["internationalMetroComparison"];
  label: string;
}) {
  return (
    <Frame label={label}>
      <details className="v3-method">
        <summary>How to compare these metros</summary>
        <p>{comparison.summary}</p>
        <p>{comparison.asOf}</p>
      </details>
      <div className="v3-metro-competition-grid">
        {comparison.regions.map((region) => (
          <article key={region.id} className={clsx("v3-metro-competition-card", `momentum-${region.momentum}`)}>
            <div className="v3-metro-competition-head">
              <span className="v3-fdi-momentum-label">
                <em aria-hidden="true">{getMomentumArrow(region.momentum)}</em>
                {region.momentum}
              </span>
              <b>{region.role}</b>
            </div>
            <h3>{region.name}</h3>
            <small>{region.federalName}</small>
            <p className="v3-metro-verdict">{region.verdict}</p>
            <p>{region.read}</p>

            <div className="v3-metro-signal-list">
              {region.signals.map((signal) => (
                <div key={signal.label} className={clsx("v3-metro-signal", `direction-${signal.direction}`)}>
                  <span aria-hidden="true">{getDirectionArrow(signal.direction)}</span>
                  <div>
                    <small>{signal.label}</small>
                    <strong>{signal.value}</strong>
                    <p>{signal.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <CompetitionSourceList dataset={dataset} sourceIds={region.sourceIds} />
          </article>
        ))}
      </div>

      <p className="v3-competition-read">
        Data: {comparison.asOf}. These comparisons describe each region's strengths and its conditions for
        investment. Definitions and geography differ from place to place, so the places are not ranked.
      </p>
    </Frame>
  );
}

// Reader-facing names for the retrieval status stored in the dataset.
const FEDERAL_STATUS_LABELS: Record<string, string> = {
  live: "live",
  fallback: "indirect source",
  needs_key: "not connected",
  download_required: "not yet included",
};

function FederalDataSpine({ dataset }: { dataset: DashboardDataset }) {
  const federal = dataset.federal;
  if (!federal) {
    return null;
  }

  const liveSignals = federal.signals.filter((item) => item.status === "live").length;

  return (
    <Frame label="Federal economic series">
      <div className="v3-federal-spine-head">
        <div>
          <h2>{federal.headline}</h2>
          <p>{federal.summary}</p>
        </div>
        <div className="v3-federal-spine-score">
          <strong>
            {liveSignals}/{federal.signals.length}
          </strong>
          <span>federal series live from the source agency</span>
        </div>
      </div>

      <div className="v3-federal-signal-grid">
        {federal.signals.map((signal) => (
          <article key={signal.id} className={clsx("v3-federal-signal", `status-${signal.status}`)}>
            <div>
              <span className="v3-federal-agency">{signal.geography}</span>
              <span className="v3-federal-status">{FEDERAL_STATUS_LABELS[signal.status] ?? signal.status.replace(/_/g, " ")}</span>
            </div>
            <strong>{signal.value}</strong>
            <small>
              {signal.label} | {signal.period}
            </small>
            <p>{signal.read}</p>
            {signal.caveat ? <p className="v3-federal-caveat">{signal.caveat}</p> : null}
            <a href={signal.sourceUrl} target="_blank" rel="noreferrer">
              source
            </a>
          </article>
        ))}
      </div>

    </Frame>
  );
}

function FdiScoreboard({ dataset }: { dataset: DashboardDataset }) {
  const observatory = dataset.competition.fdiScoreboard.observatory;

  return (
    <Frame label="FDI scoreboard">
      <div className="v3-fdi-observatory">
        <div className="v3-fdi-observatory-head">
          <div>
            <h3>{observatory.headline}</h3>
            <p>{observatory.summary}</p>
          </div>
          <strong>2025 preliminary estimates</strong>
        </div>

        <div className="v3-fdi-score-grid">
          {observatory.scores.map((score) => {
            const scorePercent = Math.min(100, Math.max(0, (score.score / score.maxScore) * 100));

            return (
              <article key={score.id} className={clsx("v3-fdi-score-card", `is-${score.id}`)}>
                <span>{score.label}</span>
                <strong>{score.value}</strong>
                <div className="v3-fdi-score-meter" aria-label={`${score.label} score ${score.score} of ${score.maxScore}`}>
                  <i style={{ width: `${scorePercent}%` }} />
                </div>
                <small>
                  {score.score}/{score.maxScore} | {score.status}
                </small>
                <p className="v3-fdi-delta">{score.delta}</p>
                <p>{score.read}</p>
                <CompetitionSourceList dataset={dataset} sourceIds={score.sourceIds} />
              </article>
            );
          })}
        </div>

        <div className="v3-fdi-delta-table" aria-label="FDI momentum deltas by state">
          {observatory.deltas.map((state) => (
            <article
              key={state.id}
              className={clsx("v3-fdi-delta-row", `momentum-${state.momentum}`, state.id === "FL" && "is-florida")}
            >
              <div>
                <span className="v3-fdi-momentum-label">
                  <em aria-hidden="true">{getMomentumArrow(state.momentum)}</em>
                  {state.momentum}
                </span>
                <strong>{state.state}</strong>
                <p>{state.read}</p>
              </div>
              <div>
                <span>2025 first-year expenditures</span>
                <strong>{formatNullableUsdBillions(state.latestExpendituresUsdBillions)}</strong>
                <small>{formatNullableSignedPercent(state.oneYearExpendituresPercent)} YoY</small>
              </div>
              <div>
                <span>Employment</span>
                <strong>{formatNullableThousands(state.currentEmploymentThousands)}</strong>
                <small>{formatNullableSignedPercent(state.oneYearEmploymentPercent)} YoY</small>
              </div>
              <div>
                <span>Greenfield share</span>
                <strong>{formatNullablePercent(state.greenfieldSharePercent)}</strong>
                <small>first-year capex mix</small>
              </div>
              <CompetitionSourceList dataset={dataset} sourceIds={state.sourceIds} />
            </article>
          ))}
        </div>
      </div>

    </Frame>
  );
}

export function CompetitionTab({
  dataset,
  activeView,
  onSelectView,
}: {
  dataset: DashboardDataset;
  activeView: CompetitionViewId;
  onSelectView: (view: CompetitionViewId) => void;
}) {
  return (
    <>
      <ViewChooser label="Comparison" options={COMPETITION_VIEW_OPTIONS} active={activeView} onChange={onSelectView} />
      <CompetitionHero dataset={dataset} view={activeView} />
      {activeView === "states" ? <StateInvestmentView dataset={dataset} /> : null}
      {activeView === "projects" ? <ProjectCapexLedger dataset={dataset} /> : null}
      {activeView === "grants" ? <GovernmentGrantsLedger dataset={dataset} /> : null}
      {activeView === "metro" ? (
        <MetroCompetitionView dataset={dataset} comparison={dataset.competition.metroComparison} label="US metros" />
      ) : null}
      {activeView === "international" ? (
        <MetroCompetitionView
          dataset={dataset}
          comparison={dataset.competition.internationalMetroComparison}
          label="International metros"
        />
      ) : null}
      {activeView === "fdi" ? (
        <>
          <FdiScoreboard dataset={dataset} />
          <FederalDataSpine dataset={dataset} />
        </>
      ) : null}
    </>
  );
}
