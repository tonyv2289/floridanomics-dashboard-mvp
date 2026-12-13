import { SectionLead } from "./SectionLead";
import clsx from "clsx";
import {
  formatPeerLaborForceDelta,
  formatPeerPayrollDelta,
  formatPeerUnemploymentDelta,
  formatSignedCompact,
} from "./format";
import { Frame, InsightBlock, SourceAnchor, SourceList } from "./primitives";
import { PolicyMemo } from "./PolicyMemo";
import { deltaTone, formatDelta, formatMetricValue, yearAgoLabel } from "../lib/dashboard";

/** "YoY" for a true one-year change; otherwise the month the change is measured from. */
function yoyLabel(metric: { latest: { date: string }; deltas: { oneYear: Parameters<typeof yearAgoLabel>[1] } }): string {
  const label = yearAgoLabel(metric.latest.date, metric.deltas.oneYear);
  return label === "1Y" ? "YoY" : label;
}
import type { DashboardDataset } from "../types/dashboard";

function HighWageJobsMonitor({ dataset }: { dataset: DashboardDataset }) {
  const innovation = dataset.innovation.metrics;
  const rows = [
    { metric: innovation.professionalBusinessEmployment, note: "Largest high-wage employment base." },
    { metric: innovation.informationEmployment, note: "Information-sector jobs. Watch the trend." },
    { metric: innovation.realGsp, note: "Real output of Florida's whole economy." },
  ];

  return (
    <Frame label="High-wage sectors">
      <div className="v3-panel-head">
        <div>
          <h2>Where the high-wage base is heading.</h2>
          <p>See how information and professional services jobs are changing. <a href="?view=dashboard&tab=talent">Explore occupations and pay ↗</a></p>
        </div>
      </div>
      <div className="v3-table">
        {rows.map(({ metric }) => (
          <div key={metric.id} className="v3-table-row is-static">
            <span>{metric.label}</span>
            <strong>{formatMetricValue(metric, metric.latest.value)}</strong>
            <small className={clsx(`tone-${deltaTone(metric, metric.deltas.oneYear)}`)}>
              {formatDelta(metric, metric.deltas.oneYear)}
            </small>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function StrategyHero({ dataset }: { dataset: DashboardDataset }) {
  const peerStates = dataset.strategy.peerStates;
  const topPayroll = [...peerStates].sort(
    (a, b) =>
      (b.nonfarmPayrolls.deltas.oneYear?.percent ?? -Infinity) -
      (a.nonfarmPayrolls.deltas.oneYear?.percent ?? -Infinity),
  )[0];
  const tightestLabor = [...peerStates].sort(
    (a, b) => a.unemploymentRate.latest.value - b.unemploymentRate.latest.value,
  )[0];
  const florida = peerStates.find((state) => state.id === "FL");

  return (
    <>
      <SectionLead
        section="Strategy"
        period={`Labor · ${dataset.asOfLaborMarket}`}
        title={
          <>
            Florida and its <em>peer states</em>
          </>
        }
        landmark="space-coast"
      >
        {dataset.strategy.summary}
      </SectionLead>
      <Frame label="Labor market comparison">
        <div className="v3-strategy-hero-stats">
          <article>
            <span>Peer states</span>
            <strong>{peerStates.length}</strong>
            <p>{peerStates.map((state) => state.id).join(", ")}</p>
          </article>
          <article>
            <span>Fastest payroll growth</span>
            <strong>{topPayroll?.shortName ?? "n/a"}</strong>
            <p>{topPayroll ? formatPeerPayrollDelta(topPayroll) : "n/a"}</p>
          </article>
          <article>
            <span>Tightest labor market</span>
            <strong>{tightestLabor?.shortName ?? "n/a"}</strong>
            <p>
              {tightestLabor ? `${tightestLabor.unemploymentRate.latest.value.toFixed(1)}% unemployment` : "n/a"}
            </p>
          </article>
          <article>
            <span>Florida read</span>
            <strong>{florida ? `${florida.unemploymentRate.latest.value.toFixed(1)}%` : "n/a"}</strong>
            <p>
              {florida
                ? `${formatPeerUnemploymentDelta(florida)} ${yoyLabel(florida.unemploymentRate)}`
                : "BLS peer benchmark"}
            </p>
          </article>
        </div>
      </Frame>
    </>
  );
}

function PeerStateBenchmarks({ dataset }: { dataset: DashboardDataset }) {
  const rankedStates = [...dataset.strategy.peerStates].sort(
    (a, b) => (b.nonfarmPayrolls.deltas.oneYear?.percent ?? -Infinity) - (a.nonfarmPayrolls.deltas.oneYear?.percent ?? -Infinity),
  );

  return (
    <Frame label="Peer states">
      <div className="v3-panel-head">
        <div>
          <h2>Compare Florida with the states competing for the same investment and workers.</h2>
          <p>
            This comparison uses BLS unemployment, labor force, and nonfarm payrolls for the states
            Florida is measured against.
          </p>
        </div>
      </div>

      <div className="v3-peer-table">
        {rankedStates.map((state) => {
          const payrollTone = (state.nonfarmPayrolls.deltas.oneYear?.absolute ?? 0) >= 0 ? "good" : "warn";
          const unemploymentTone = (state.unemploymentRate.deltas.oneYear?.absolute ?? 0) <= 0 ? "good" : "warn";

          return (
            <article key={state.id} className={clsx("v3-peer-row", state.id === "FL" && "is-florida")}>
              <div>
                <strong>{state.name}</strong>
                <span>{state.positioning}</span>
              </div>
              <div>
                <span>Unemployment</span>
                <strong>{state.unemploymentRate.latest.value.toFixed(1)}%</strong>
                <small className={clsx(`tone-${unemploymentTone}`)}>{formatPeerUnemploymentDelta(state)} {yoyLabel(state.unemploymentRate)}</small>
              </div>
              <div>
                <span>Payrolls {yearAgoLabel(state.nonfarmPayrolls.latest.date, state.nonfarmPayrolls.deltas.oneYear)}</span>
                <strong className={clsx(`tone-${payrollTone}`)}>{formatPeerPayrollDelta(state)}</strong>
                <small>BLS CES</small>
              </div>
              <div>
                <span>Labor force {yearAgoLabel(state.laborForce.latest.date, state.laborForce.deltas.oneYear)}</span>
                <strong>{formatPeerLaborForceDelta(state)}</strong>
                <small>BLS LAUS</small>
              </div>
              <p>{state.watch}</p>
            </article>
          );
        })}
      </div>
    </Frame>
  );
}

function CostBenchmarks({ dataset }: { dataset: DashboardDataset }) {
  const benchmarks = dataset.benchmarks;
  if (!benchmarks) {
    return null;
  }

  const powerByState = new Map((benchmarks.power?.rows ?? []).map((row) => [row.stateId, row]));
  const hasPower = benchmarks.power !== null && powerByState.size > 0;

  return (
    <Frame label="Cost benchmarks">
      <div className="v3-panel-head">
        <div>
          <h2>{benchmarks.headline}</h2>
          <p>{benchmarks.summary}</p>
        </div>
      </div>

      <div className={clsx("v3-cost-table", !hasPower && "no-power")}>
        <div className="v3-cost-row v3-cost-head">
          <span>State</span>
          <span>Avg weekly wage ({benchmarks.wages.period})</span>
          <span>Wage growth YoY</span>
          {hasPower ? <span>Industrial power</span> : null}
        </div>
        {benchmarks.wages.rows.map((row) => {
          const power = powerByState.get(row.stateId);
          return (
            <div key={row.stateId} className={clsx("v3-cost-row", row.stateId === "FL" && "is-florida")}>
              <span>{row.name}</span>
              <strong>${row.avgWeeklyWage.toLocaleString()}/wk</strong>
              <small>
                {row.yoyPercent === null
                  ? "n/a"
                  : `${row.yoyPercent >= 0 ? "+" : ""}${row.yoyPercent.toFixed(1)}%`}
              </small>
              {hasPower ? <small>{power ? `${power.industrialCentsPerKwh.toFixed(1)} cents/kWh` : "n/a"}</small> : null}
            </div>
          );
        })}
      </div>

      {!hasPower ? (
        <p className="v3-note">Industrial power rates will appear after the next data refresh.</p>
      ) : null}
      <SourceList
        sources={[benchmarks.wages.source, ...(benchmarks.power ? [benchmarks.power.source] : [])]}
      />
    </Frame>
  );
}

function BenchmarkModels({ dataset }: { dataset: DashboardDataset }) {
  return (
    <Frame label="Models worth studying">
      <div className="v3-benchmark-grid">
        {dataset.strategy.benchmarkExamples.map((example) => (
          <article key={example.id} className="v3-benchmark-card">
            <span>{example.model}</span>
            <h3>{example.name}</h3>
            <p>{example.takeaway}</p>
            <SourceAnchor source={example.source} />
          </article>
        ))}
      </div>
    </Frame>
  );
}

function ClusterStrategy({ dataset }: { dataset: DashboardDataset }) {
  return (
    <Frame label="Cluster strategy">
      <div className="v3-panel-head">
        <div>
          <h2>Florida's main industry clusters and what each one needs.</h2>
          <p>
            Pennsylvania's dashboard is a useful model. It puts sectors, supply chains, workforce gaps, and emerging
            industries in one place.
          </p>
        </div>
      </div>

      <div className="v3-cluster-grid">
        {dataset.strategy.clusters.map((cluster) => (
          <article key={cluster.id} className="v3-cluster-card">
            <h3>{cluster.title}</h3>
            <p>{cluster.thesis}</p>
            <dl>
              <div>
                <dt>Bottleneck</dt>
                <dd>{cluster.bottleneck}</dd>
              </div>
              <div>
                <dt>Proof</dt>
                <dd>{cluster.proof}</dd>
              </div>
              <div>
                <dt>Track next</dt>
                <dd>{cluster.whatToTrack}</dd>
              </div>
            </dl>
            <SourceList sources={cluster.sources} />
          </article>
        ))}
      </div>
    </Frame>
  );
}

function MetroMomentumLayer({ dataset }: { dataset: DashboardDataset }) {
  const sortedMetros = [...dataset.metros].sort(
    (a, b) => (b.laborForce.deltas.oneYear?.percent ?? -Infinity) - (a.laborForce.deltas.oneYear?.percent ?? -Infinity),
  );

  return (
    <Frame label="Metro momentum">
      <div className="v3-panel-head">
        <div>
          <h2>Which Florida metros are gaining and which are slowing.</h2>
          <p>
            This view covers Florida's major metros, not every county. It shows whether labor force
            growth is spreading to more metros or to fewer.
          </p>
        </div>
      </div>

      <div className="v3-momentum-grid">
        {sortedMetros.map((metro) => (
          <article key={metro.id} className="v3-momentum-card">
            <span>{metro.name}</span>
            <strong>{metro.unemploymentRate.latest.value.toFixed(1)}%</strong>
            <p>Unemployment rate</p>
            <div>
              <small>Labor force {yearAgoLabel(metro.laborForce.latest.date, metro.laborForce.deltas.oneYear)}</small>
              <b>{formatSignedCompact(metro.laborForce.deltas.oneYear?.absolute ?? 0, 1)}</b>
            </div>
            <div>
              <small>Employment {yearAgoLabel(metro.employmentLevel.latest.date, metro.employmentLevel.deltas.oneYear)}</small>
              <b>{formatSignedCompact(metro.employmentLevel.deltas.oneYear?.absolute ?? 0, 1)}</b>
            </div>
          </article>
        ))}
      </div>
    </Frame>
  );
}

function ScenarioLayer({ dataset }: { dataset: DashboardDataset }) {
  return (
    <Frame label="Scenarios">
      <div className="v3-scenario-grid">
        {dataset.strategy.scenarios.map((scenario) => (
          <article key={scenario.id} className={clsx("v3-scenario-card", `scenario-${scenario.id}`)}>
            <span>{scenario.status}</span>
            <h3>{scenario.label}</h3>
            <p>{scenario.summary}</p>
            <ul>
              {scenario.signals.map((signal) => (
                <li key={signal}>{signal}</li>
              ))}
            </ul>
            <SourceList sources={scenario.sources} />
          </article>
        ))}
      </div>
    </Frame>
  );
}

export function StrategyTab({ dataset }: { dataset: DashboardDataset }) {
  return (
    <>
      <StrategyHero dataset={dataset} />
      <HighWageJobsMonitor dataset={dataset} />
      <PeerStateBenchmarks dataset={dataset} />
      <CostBenchmarks dataset={dataset} />
      <ClusterStrategy dataset={dataset} />
      <div className="v3-two-up">
        <InsightBlock section={dataset.strategy.talentPipeline} />
        <BenchmarkModels dataset={dataset} />
      </div>
      <MetroMomentumLayer dataset={dataset} />
      <ScenarioLayer dataset={dataset} />
      <PolicyMemo />
    </>
  );
}
