import { useEffect, useState } from "react";
import clsx from "clsx";
import {
  deltaTone,
  formatDateLabel,
  formatDelta,
  formatMetricValue,
  formatTradeHero,
  yearAgoLabel,
} from "../lib/dashboard";
import { asSentence, firstSentence, formatSignedInteger, getMonthlyPayrollChange, resolveHref } from "./format";
import { EvidenceGrid, HowToRead } from "./primitives";
import { WhatChanged } from "./WhatChanged";
import { LeadingSignals } from "./LeadingSignals";
import { ExecutiveRead } from "./ExecutiveRead";
import { StructuralRealityPanel } from "./StructuralRealityPanel";
import type { DashboardDataset } from "../types/dashboard";

function useCountUp(target: number, durationMs = 900): number {
  const [value, setValue] = useState(target);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = reduceMotion ? 1 : Math.min(Math.max((now - start) / durationMs, 0), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return value;
}

function ReadHero({ dataset }: { dataset: DashboardDataset }) {
  const payrollChange = getMonthlyPayrollChange(dataset);
  const animatedChange = useCountUp(payrollChange);
  const payrollTone = payrollChange >= 0 ? "good" : "warn";
  const latestPayrollDate = dataset.metrics.nonfarmPayrolls.latest.date;
  const monthName = formatDateLabel(latestPayrollDate, { month: "long", year: "numeric" });
  const unemployment = dataset.metrics.unemploymentRate;
  const laborForce = dataset.metrics.laborForce;
  const exportMetric = dataset.trade.heroMetrics[0];
  const incomeMigration = dataset.scorecard2030.stats.find((stat) => /income migration/i.test(stat.label));
  const laborRelease = dataset.trust.releaseCalendar.find((release) => release.id === "florida-labor");
  const whyItMatters = dataset.narrative.whyItMatters[0];

  return (
    <header className="v3-hero">
      <div className="v3-hero-main">
        <p className="v3-kicker">Florida Today | {dataset.asOfLaborMarket}</p>
        <h1 className={clsx(`tone-${payrollTone}`)}>{formatSignedInteger(animatedChange)}</h1>
        <p className="v3-hero-line">
          Florida {payrollChange >= 0 ? "added" : "lost"} {Math.abs(payrollChange).toLocaleString()} nonfarm jobs in{" "}
          {monthName}.
        </p>
        <div className="v3-hero-meta">
          <span>BLS CES / LAUS</span>
          <span>
            {laborRelease?.latestReleaseDate
              ? `Released ${formatDateLabel(laborRelease.latestReleaseDate, { month: "short", day: "numeric" })}`
              : `Latest available ${monthName}`}
          </span>
          {laborRelease?.nextExpectedRelease ? (
            <span>
              Next expected {formatDateLabel(laborRelease.nextExpectedRelease, { month: "short", day: "numeric" })}
            </span>
          ) : null}
        </div>
        <HowToRead>
          <p>Read this monthly change next to the yearly change in jobs and the labor force.</p>
          {whyItMatters ? <p>{whyItMatters}</p> : null}
          <p>
            {exportMetric.label}: {asSentence(exportMetric.helper)}
          </p>
          {incomeMigration ? (
            <p>
              {incomeMigration.label}: {asSentence(incomeMigration.context)}
            </p>
          ) : null}
        </HowToRead>
      </div>

      <aside className="v3-hero-side">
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
        </div>
        {incomeMigration ? (
          <div>
            <span>{incomeMigration.label}</span>
            <strong>{incomeMigration.value}</strong>
          </div>
        ) : null}
      </aside>
    </header>
  );
}

function OperatingRead({ dataset }: { dataset: DashboardDataset }) {
  const payrollChange = getMonthlyPayrollChange(dataset);
  const businessApplications = dataset.innovation.metrics.businessApplications;
  const informationJobs = dataset.innovation.metrics.informationEmployment;
  const tradeDelta = dataset.trade.deltas.find((delta) => delta.id === "oneYear");

  const reads = [
    {
      label: "Payroll Change",
      value: formatSignedInteger(payrollChange),
      note: "latest monthly change",
      tone: payrollChange >= 0 ? "good" : "warn",
    },
    {
      label: "Business Applications",
      value: formatMetricValue(businessApplications, businessApplications.latest.value),
      note: `${yearAgoLabel(businessApplications.latest.date, businessApplications.deltas.oneYear)} ${formatDelta(businessApplications, businessApplications.deltas.oneYear)}`,
      tone: deltaTone(businessApplications, businessApplications.deltas.oneYear),
    },
    {
      label: "Information-Sector Jobs",
      value: formatMetricValue(informationJobs, informationJobs.latest.value),
      note: `${yearAgoLabel(informationJobs.latest.date, informationJobs.deltas.oneYear)} ${formatDelta(informationJobs, informationJobs.deltas.oneYear)}`,
      tone: deltaTone(informationJobs, informationJobs.deltas.oneYear),
    },
    {
      label: "Export growth",
      value: tradeDelta?.absolute === null || tradeDelta?.absolute === undefined ? "n/a" : `+$${tradeDelta.absolute.toFixed(1)}B`,
      note: tradeDelta?.baseLabel ?? "latest annual export read",
      tone: "good",
    },
  ] as const;

  return (
    <section className="v3-operating-read" aria-label="Operating read">
      {reads.map((read) => (
        <article key={read.label} className="v3-read-cell">
          <p>{read.label}</p>
          <strong className={clsx(`tone-${read.tone}`)}>{read.value}</strong>
          <span>{read.note}</span>
        </article>
      ))}
    </section>
  );
}

function FloridaBrainNotes({ dataset }: { dataset: DashboardDataset }) {
  return (
    <section className="v3-brain-notes" aria-label="Florida Brain notes">
      <div className="v3-brain-notes-head">
        <p className="v3-kicker">Florida Brain notes</p>
        <h2>Florida Economic Analysis</h2>
        <HowToRead>
          <p>
            Notes on Florida's investment, infrastructure, and industry, each linked to its sources.
            Each note separates what was reported from what we recommend.
          </p>
        </HowToRead>
      </div>

      <div className="v3-brain-note-grid">
        {dataset.brainNotes.map((note) => (
          <article key={note.id} className="v3-brain-note">
            <div>
              <p className="v3-kicker">{note.kicker}</p>
              <span>{note.status}</span>
            </div>
            <h3>{note.title}</h3>
            <p>{note.summary}</p>
            <div className="v3-note-source-list">
              {note.sources.map((source) => (
                <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                  {source.label}
                </a>
              ))}
            </div>
            {note.href && note.ctaLabel ? (
              <a className="v3-note-cta" href={resolveHref(note.href)}>
                {note.ctaLabel}
              </a>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}

export function BriefTab({ dataset }: { dataset: DashboardDataset }) {
  const watchItems = [
    firstSentence(dataset.narrative.softening[0] ?? "No major industry group has fewer jobs than a year ago."),
    firstSentence(dataset.innovation.narrative.signals[0] ?? "New business filings are the current innovation measure."),
    firstSentence(dataset.trade.narrative.watchOuts[0] ?? "Watch which products drive the change in exports."),
  ];

  return (
    <>
      <ReadHero dataset={dataset} />
      <OperatingRead dataset={dataset} />
      <ExecutiveRead />
      {dataset.structuralReality ? <StructuralRealityPanel section={dataset.structuralReality} /> : null}
      {dataset.leading ? (
        <LeadingSignals
          signals={dataset.leading.signals}
          headline={dataset.leading.headline}
          summary={dataset.leading.summary}
        />
      ) : null}
      <WhatChanged />
      <EvidenceGrid dataset={dataset} />
      <FloridaBrainNotes dataset={dataset} />

      <section className="v3-watch">
        <div>
          <p className="v3-kicker">What to watch</p>
          <h2>Developments to Watch</h2>
        </div>
        <ol>
          {watchItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>
    </>
  );
}
