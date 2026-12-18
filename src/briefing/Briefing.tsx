import { useEffect, useState } from "react";
import clsx from "clsx";
import { useDashboardData } from "../hooks/useDashboardData";
import {
  deltaTone,
  formatDateLabel,
  yearAgoLabel,
  formatDelta,
  formatMetricValue,
  formatTradeHero,
} from "../lib/dashboard";
import { formatSignedInteger, getMonthlyPayrollChange } from "../v3/format";
import { changeTone, formatChange, formatSignalValue } from "../v3/signal-format";
import { BrandMark } from "../v3/BrandMark";
import { SignupForm } from "../components/SignupForm";
import { RegionalExplorer } from "./RegionalExplorer";
import { REGIONAL_PROFILES, regionalPath } from "../regions/profiles";
import { TJ_READ } from "./editorial";
import { FreshnessNotice } from "../components/FreshnessNotice";
import "./briefing.css";

type WhatChangedPayload = {
  generatedAt: string;
  items: Array<{ id: string; tone: "good" | "warn" | "flat"; headline: string }>;
};

function useWhatChanged(): WhatChangedPayload | null {
  const [payload, setPayload] = useState<WhatChangedPayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.BASE_URL}data/what-changed.json`, { cache: "no-cache" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: WhatChangedPayload | null) => {
        if (!cancelled && data && Array.isArray(data.items) && data.items.length > 0) {
          setPayload(data);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return payload;
}

function Briefing() {
  useEffect(() => {
    document.title = "Florida economic briefing | Floridanomics";
  }, []);

  const { data, error, status } = useDashboardData();
  const whatChanged = useWhatChanged();
  useEffect(() => {
    if (data && status === "ready" && window.location.hash === "#tj-read") {
      const column = document.getElementById("tj-read");
      column?.focus({ preventScroll: true });
      column?.scrollIntoView({ block: "start" });
    }
  }, [data, status]);

  if (status === "error") {
    return <main className="briefing-root" id="briefing-main"><p className="briefing-state">The briefing could not load the dataset. {error}</p><button type="button" className="briefing-retry" onClick={() => window.location.reload()}>Try again</button></main>;
  }

  if (!data || status === "loading") {
    return <main className="briefing-root" id="briefing-main"><p className="briefing-state">Preparing the briefing.</p></main>;
  }

  const payrollChange = getMonthlyPayrollChange(data);
  const unemployment = data.metrics.unemploymentRate;
  const laborForce = data.metrics.laborForce;
  const exportMetric = data.trade.heroMetrics[0];
  const payrollDate = data.metrics.nonfarmPayrolls.latest.date;

  const isSnapshot =
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("snapshot") === "1";

  return (
    <main className="briefing-root" id="briefing-main">
      <article className="briefing">
        <header className="briefing-masthead">
          <div className="briefing-brand">
            <BrandMark metric={data.metrics.nonfarmPayrolls} />
            <div>
              <p className="briefing-wordmark">
                FLORIDA<span>NOMICS</span>
              </p>
              <h1 className="briefing-doc-title">Florida economic briefing</h1>
            </div>
          </div>
          <div className="briefing-stamp">
            <strong>{formatDateLabel(data.generatedAt)}</strong>
            <span>Labor data: {data.asOfLaborMarket}</span>
          </div>
          {isSnapshot ? null : (
            <div className="briefing-actions">
              <a href="?view=dashboard&tab=brief">Open dashboard</a>
              <button type="button" onClick={() => window.print()}>
                Print or save PDF
              </button>
            </div>
          )}
        </header>

        <div className="briefing-map-layout">
        <section className="briefing-hero">
          <div className="briefing-hero-main">
            <p className="briefing-kicker">Monthly payroll change</p>
            <strong className={clsx(payrollChange >= 0 ? "tone-good" : "tone-warn")}>
              {formatSignedInteger(payrollChange)}
            </strong>
            <p>
              nonfarm jobs {payrollChange >= 0 ? "added" : "lost"} in{" "}
              {formatDateLabel(payrollDate, { month: "long", year: "numeric" })}
            </p>
          </div>
          <div className="briefing-hero-stats">
            <div>
              <span>Unemployment</span>
              <strong>{formatMetricValue(unemployment, unemployment.latest.value)}</strong>
              <small className={clsx(`tone-${deltaTone(unemployment, unemployment.deltas.oneYear)}`)}>
                {yearAgoLabel(unemployment.latest.date, unemployment.deltas.oneYear)} {formatDelta(unemployment, unemployment.deltas.oneYear)}
              </small>
            </div>
            <div>
              <span>Labor force</span>
              <strong>{formatMetricValue(laborForce, laborForce.latest.value)}</strong>
              <small className={clsx(`tone-${deltaTone(laborForce, laborForce.deltas.oneYear)}`)}>
                {yearAgoLabel(laborForce.latest.date, laborForce.deltas.oneYear)} {formatDelta(laborForce, laborForce.deltas.oneYear)}
              </small>
            </div>
            <div>
              <span>{exportMetric.label}</span>
              <strong>{formatTradeHero(exportMetric.value, exportMetric.unit)}</strong>
              <small>{exportMetric.helper}</small>
            </div>
          </div>
        </section>
        {isSnapshot ? null : <RegionalExplorer />}
        </div>

        {isSnapshot ? null : <FreshnessNotice dataset={data} />}
        <section className="tj-read" id="tj-read" tabIndex={-1} aria-labelledby="tj-read-title">
          <div className="tj-read-byline"><p>TJ’s Read</p><strong>{TJ_READ.author}</strong><span>{formatDateLabel(TJ_READ.publishedAt)}</span><small>Editorial analysis</small></div>
          <div>
            <h2 id="tj-read-title">{TJ_READ.title}</h2>
            {TJ_READ.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <div className="tj-read-sources">
              {TJ_READ.sources.map((source) => <a key={source.url} href={source.url}>{source.label} ↗</a>)}
            </div>
          </div>
        </section>

        {isSnapshot ? null : <section className="home-regions" aria-labelledby="home-regions-title"><div><p className="briefing-kicker">Across Florida</p><h2 id="home-regions-title">Florida's eight regions.</h2></div><div className="home-region-grid">{REGIONAL_PROFILES.map((region, index) => <a key={region.id} href={regionalPath(region.id, import.meta.env.BASE_URL)}><span>{String(index + 1).padStart(2, "0")}</span><h3>{region.title}</h3><p>{region.description}</p><strong>Read the profile →</strong></a>)}</div></section>}

        {data.leading ? (
          <section className="briefing-section">
            <h2>Early Economic Indicators</h2>
            <p className="briefing-note">{data.leading.summary}</p>
            <div className="briefing-signals">
              {data.leading.signals.map((signal) => (
                <div key={signal.id} className="briefing-signal">
                  <span>{signal.label}</span>
                  <strong>{formatSignalValue(signal)}</strong>
                  <small>As of {formatDateLabel(signal.latest.date)}</small>
                  <div>
                    {signal.changes.recent ? (
                      <small className={clsx(`tone-${changeTone(signal, signal.changes.recent)}`)}>
                        {formatChange(signal.changes.recent)}
                      </small>
                    ) : null}
                    {signal.changes.yearOver ? (
                      <small className={clsx(`tone-${changeTone(signal, signal.changes.yearOver)}`)}>
                        {formatChange(signal.changes.yearOver)}
                      </small>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {whatChanged ? (
          <section className="briefing-section">
            <h2>What changed in the latest data</h2>
            <ul className="briefing-changes">
              {whatChanged.items.map((item) => (
                <li key={item.id}>
                  <span className={clsx("briefing-dot", `tone-${item.tone}`)} aria-hidden="true" />
                  {item.headline}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {isSnapshot ? null : <SignupForm source="briefing" variant="briefing" />}

        <footer className="briefing-footer">
          <p>
            Sources: BLS CES and LAUS, FRED, US Census Bureau, US DOL, Indeed Hiring Lab, US Census USA Trade,
            SelectFlorida, Florida Chamber Foundation. Full charts and source links: <a href="https://www.floridanomics.com/?view=dashboard&tab=evidence">floridanomics.com</a>.
          </p>
          <p>Each figure describes the period shown and may be revised. Read a monthly change together with the longer trends in jobs, income, and investment.</p>
        </footer>
      </article>
    </main>
  );
}

export default Briefing;
