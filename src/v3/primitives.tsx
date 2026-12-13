import { startTransition, type ReactNode } from "react";
import clsx from "clsx";
import {
  CORE_METRIC_IDS,
  type AnyMetric,
  type CoreMetricId,
  deltaTone,
  formatCompact,
  formatDelta,
  formatMetricValue,
  yearAgoLabel,
} from "../lib/dashboard";
import { SECTION_TABS, sectionForTab, type V3TabId } from "./constants";
import type { DashboardDataset, InsightSection } from "../types/dashboard";

export function SourceAnchor({ source }: { source?: { label: string; url: string } }) {
  if (!source) {
    return null;
  }

  return (
    <a className="v3-source-link" href={source.url} target="_blank" rel="noreferrer">
      source
    </a>
  );
}

export function SourceList({ sources }: { sources: Array<{ label: string; url: string }> }) {
  return (
    <div className="v3-source-pills">
      {sources.map((source) => (
        <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
          {source.label}
        </a>
      ))}
    </div>
  );
}

export function TerminalSourceList({ dataset, sourceIds }: { dataset: DashboardDataset; sourceIds: string[] }) {
  const sourceById = new Map(dataset.terminal.sources.map((source) => [source.id, source]));

  return (
    <div className="v3-terminal-source-list">
      {sourceIds.map((sourceId) => {
        const source = sourceById.get(sourceId);
        if (!source) {
          return null;
        }

        return (
          <a key={source.id} href={source.url} target="_blank" rel="noreferrer">
            <span>{source.tier}</span>
            {source.label}
          </a>
        );
      })}
    </div>
  );
}

export function CompetitionSourceList({ dataset, sourceIds }: { dataset: DashboardDataset; sourceIds: string[] }) {
  const sourceById = new Map(dataset.competition.sources.map((source) => [source.id, source]));

  return (
    <div className="v3-competition-source-list">
      {sourceIds.map((sourceId) => {
        const source = sourceById.get(sourceId);
        if (!source) {
          return null;
        }

        const content = (
          <>
            <b>Public source</b>
            <i>{source.label}</i>
          </>
        );

        return (
          <a key={source.id} href={source.url} target="_blank" rel="noreferrer">
            {content}
          </a>
        );
      })}
    </div>
  );
}

export function Frame({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <section className="v3-frame">
      {label ? <p className="v3-kicker">{label}</p> : null}
      {children}
    </section>
  );
}

/** Caveats and definitions, closed by default: one click away instead of under every number. */
export function HowToRead({ children }: { children: ReactNode }) {
  return (
    <details className="v3-howto">
      <summary>How to read this</summary>
      <div className="v3-howto-body">{children}</div>
    </details>
  );
}

export function TabNav({ activeTab, onChange }: { activeTab: V3TabId; onChange: (tab: V3TabId) => void }) {
  const tabs = SECTION_TABS[sectionForTab(activeTab)];
  if (tabs.length < 2) return null;
  return (
    <nav className="section-tabs" aria-label="Section navigation">
      {tabs.length > 2 && (
        <select aria-label="Industry and investment view" value={activeTab} onChange={(event) => {
          const tab = tabs.find((option) => option.id === event.target.value);
          if (tab) startTransition(() => onChange(tab.id));
        }}>
          {tabs.map((tab) => <option value={tab.id} key={tab.id}>{tab.label}</option>)}
        </select>
      )}
      {tabs.map((tab) => <button key={tab.id} type="button" aria-current={activeTab === tab.id ? "page" : undefined} onClick={() => startTransition(() => onChange(tab.id))}>{tab.label}</button>)}
    </nav>
  );
}

export function EvidenceGrid({ dataset }: { dataset: DashboardDataset }) {
  const sections = [
    dataset.scorecard2030,
    dataset.distinctives.snowbirdIndex,
    dataset.distinctives.spaceCoastCadence,
    dataset.distinctives.latamGateway,
  ];

  return (
    <section className="v3-evidence-grid">
      {sections.map((section) => (
        <article key={section.eyebrow} className="v3-evidence-card">
          <p className="v3-kicker">{section.eyebrow}</p>
          <h2>{section.title}</h2>
          <HowToRead>
            <p>{section.summary}</p>
          </HowToRead>
          <div className="v3-stat-row">
            {section.stats.slice(0, 3).map((stat) => (
              <div key={stat.label}>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
                <SourceAnchor source={stat.source} />
              </div>
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}

export function MetricTable({
  dataset,
  selectedMetricId,
  onSelect,
}: {
  dataset: DashboardDataset;
  selectedMetricId: CoreMetricId;
  onSelect: (metricId: CoreMetricId) => void;
}) {
  return (
    <Frame label="Scorecard">
      <div className="v3-panel-head">
        <div>
          <h2>Employment, labor force, and population</h2>
          <p>Select a row to chart it above.</p>
        </div>
      </div>

      <div className="v3-table">
        {CORE_METRIC_IDS.map((metricId) => {
          const metric = dataset.metrics[metricId];
          return (
            <button
              key={metric.id}
              type="button"
              aria-pressed={selectedMetricId === metricId}
              className={clsx("v3-table-row", selectedMetricId === metricId && "is-active")}
              onClick={() => startTransition(() => onSelect(metricId))}
            >
              <span>{metric.label}</span>
              <strong>{formatMetricValue(metric, metric.latest.value)}</strong>
              <small className={clsx(`tone-${deltaTone(metric, metric.deltas.oneYear)}`)}>
                {yearAgoLabel(metric.latest.date, metric.deltas.oneYear)} {formatDelta(metric, metric.deltas.oneYear)}
              </small>
            </button>
          );
        })}
      </div>
    </Frame>
  );
}

export function InsightBlock({ section }: { section: InsightSection }) {
  return (
    <Frame label={section.eyebrow}>
      <div className="v3-panel-head">
        <div>
          <h2>{section.title}</h2>
          <p>{section.summary}</p>
        </div>
      </div>

      <div className="v3-stat-grid">
        {section.stats.map((stat) => (
          <article key={stat.label} className="v3-stat-card">
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
            <p>{stat.context}</p>
            <SourceAnchor source={stat.source} />
          </article>
        ))}
      </div>

      <div className="v3-interpretation">
        {section.interpretation.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </Frame>
  );
}

export function MetroTable({ dataset }: { dataset: DashboardDataset }) {
  return (
    <Frame label="Metro pulse">
      <div className="v3-panel-head">
        <div>
          <h2>Florida is still a metro-by-metro economy.</h2>
          <p>The statewide number hides large differences between metros.</p>
        </div>
      </div>

      <div className="v3-table">
        {dataset.metros.map((metro) => (
          <div key={metro.id} className="v3-table-row is-static">
            <span>{metro.name}</span>
            <strong>{metro.unemploymentRate.latest.value.toFixed(1)}%</strong>
            <small>{formatCompact(metro.laborForce.latest.value, 1)} labor force</small>
          </div>
        ))}
      </div>
    </Frame>
  );
}

export function IndustryTable({ dataset }: { dataset: DashboardDataset }) {
  return (
    <Frame label="Industry mix">
      <div className="v3-panel-head">
        <div>
          <h2>Which industries are adding jobs.</h2>
          <p>The picture changes with the industry that is growing that month.</p>
        </div>
      </div>

      <div className="v3-table">
        {dataset.industry.sectors.map((sector) => (
          <div key={sector.id} className="v3-table-row is-static">
            <span>{sector.label}</span>
            <strong>{formatCompact(sector.latest.value * 1000, 1)}</strong>
            <small className={clsx(`tone-${deltaTone({ unit: "thousands_jobs", trendDirection: "up_good" } as AnyMetric, sector.deltas.oneYear)}`)}>
              {formatDelta({ unit: "thousands_jobs", trendDirection: "up_good" } as AnyMetric, sector.deltas.oneYear)}
            </small>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/**
 * The full source list belongs on the Sources page. Every other page gets one line that points there,
 * plus the policy links.
 */
export function SourceFooter({ dataset, compact = false }: { dataset: DashboardDataset; compact?: boolean }) {
  const classificationLabels = {
    official_data: "Official data",
    official_announcement: "Official announcement",
    industry_research: "Industry research",
    advocacy_analysis: "Advocacy / analysis",
  } as const;
  const policies = (
    <div className="v3-source-policies">
      <a href={`${import.meta.env.BASE_URL}?tab=evidence#methodology`}>Methodology</a>
      <a href={`${import.meta.env.BASE_URL}?tab=evidence#corrections`}>Corrections policy</a>
      <a href="https://floridanomics.substack.com/" target="_blank" rel="noreferrer">Briefings</a>
      <a href={`${import.meta.env.BASE_URL}about/`}>About</a>
      <a href={`${import.meta.env.BASE_URL}privacy/`}>Privacy</a>
      <a href={`${import.meta.env.BASE_URL}terms/`}>Terms</a>
    </div>
  );

  if (compact) {
    return (
      <footer className="v3-sources v3-sources-compact">
        <p className="v3-kicker">Sources</p>
        <p className="v3-source-disclosure">
          The <a href={`${import.meta.env.BASE_URL}?view=dashboard&tab=evidence`}>Sources page</a> lists all{" "}
          {dataset.sources.length} sources and the kind of evidence each one is.
        </p>
        {policies}
      </footer>
    );
  }

  return (
    <footer className="v3-sources">
      <p className="v3-kicker">Source stack</p>
      <h2>Every source is listed, along with the kind of evidence it is.</h2>
      <p className="v3-source-disclosure">
        Floridanomics uses official data, official announcements, industry research, and advocacy analysis. Our own
        analysis is editorial, not an official statistic.
      </p>
      <div className="v3-source-grid">
        {dataset.sources.map((source) => (
          <a key={source.id} href={source.url} target="_blank" rel="noreferrer">
            <small>{source.classification ? classificationLabels[source.classification] : "Source"}</small>
            <strong>{source.name}</strong>
            <span>{source.notes}</span>
          </a>
        ))}
      </div>
      {policies}
    </footer>
  );
}
