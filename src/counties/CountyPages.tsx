import * as React from "react";
import { useDashboardData } from "../hooks/useDashboardData";
import { ask, seriesFor } from "./answers";
import {
  counties,
  current,
  countyUrl,
  countyCsv,
  format,
  shortValue,
  int,
  jobMonth,
  keys,
  metrics,
  order,
  periods,
  quarterly,
  rank,
  slug,
  value,
  type County,
  type Key,
} from "./facts";
import { download } from "./download";
import { Chart, CountyMap } from "./Graphics";
import { projects } from "./projects";
import annual from "../../public/data/county-annual.json";

function Sources({ metric }: { metric: Key }) {
  const spec = metrics[metric];
  return (
    <div className="cx-source">
      <a href={spec.url}>{spec.source} ↗</a> · {spec.period}
      {metric === "permitIndex" && (
        <>
          {" "}
          · <a href={annual.sources.population}>Census population ↗</a>
        </>
      )}
      <p>{spec.note}</p>
    </div>
  );
}
function TableValue({ metric, n }: { metric: Key; n: number | null }) {
  return <td title={metric === "value" ? format(metric, n) : undefined}>{shortValue(metric, n)}</td>;
}
function MetricSelect({ metric, onChange }: { metric: Key; onChange: (metric: Key) => void }) {
  return (
    <select value={metric} onChange={(e) => onChange(e.target.value as Key)} aria-label="Measure">
      {keys.map((k) => (
        <option key={k} value={k}>
          {metrics[k].label}
        </option>
      ))}
    </select>
  );
}
function Csv({ rows }: { rows: County[] }) {
  return (
    <button
      type="button"
      className="cx-download"
      onClick={() =>
        download(
          "floridanomics-" + (rows.length > 2 ? "counties" : rows.map(slug).join("-")) + ".csv",
          countyCsv(rows),
          "text/csv;charset=utf-8",
        )
      }
    >
      Download data ↓
    </button>
  );
}

const examples = [
  "Who has the fastest job growth?",
  "Who added the most jobs?",
  "Compare Orange and Hillsborough wages",
  "How many jobs did Florida add?",
  "Where is net migration highest?",
];
function Ask({ base, onMetric }: { base: string; onMetric: (k: Key, asc: boolean) => void }) {
  const [input, setInput] = React.useState("");
  const [query, setQuery] = React.useState("");
  const { data, status } = useDashboardData(!!query);
  const answer = query ? ask(query, data) : null;
  const submit = (q: string) => {
    setInput(q);
    setQuery(q.trim());
    const result = ask(q, data);
    if (result?.key) onMetric(result.key, !!result.ascending);
  };
  const { key, places } = answer ?? {};
  return (
    <section aria-labelledby="ask-title" className="cx-ask" id="ask">
      <p className="cx-eyebrow">Florida data • 67 counties</p>
      <h1 id="ask-title">Ask Floridanomics</h1>
      <p>Compare two counties, rank all 67, or check a statewide number.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
        role="search"
      >
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          autoComplete="off"
          maxLength={180}
          aria-label="Ask a question about Florida data"
          placeholder="Which county pays the most?"
          required
        />
        <button type="submit" disabled={!input.trim()}>
          Ask ↗
        </button>
      </form>
      <div className="cx-examples">
        {examples.map((q) => (
          <button key={q} onClick={() => submit(q)}>
            {q}
          </button>
        ))}
      </div>
      {query && (
        <div className="cx-answer" aria-live="polite">
          <div className="cx-line">
            <span className="cx-eyebrow">{answer?.period ?? "Question"}</span>
            <button onClick={() => submit("")}>Clear ×</button>
          </div>
          {answer ? (
            <>
              <h2>{answer.text}</h2>
              {key && places && (
                <>
                  <Chart
                    title={metrics[key].label + " · " + answer.period}
                    metric={key}
                    points={places.slice(0, 10).map((c) => ({ label: c.name, n: value(c, key) }))}
                    caption={answer.source + (key === "permitIndex" ? " + Census population" : "")}
                    filename={"florida-" + key}
                  />
                  {places.length === 2 && (
                    <a
                      className="cx-back"
                      href={countyUrl(base, places[0]) + "?compare=" + places[1].fips + "#compare"}
                    >
                      Compare all measures →
                    </a>
                  )}
                  <div className="cx-list">
                    {places.map((c) => (
                      <a key={c.fips} href={countyUrl(base, c)}>
                        {c.name} ↗
                      </a>
                    ))}
                  </div>
                </>
              )}
              <p className="cx-source">
                <a href={answer.url}>{answer.source} ↗</a>
                {key === "permitIndex" && (
                  <>
                    {" "}
                    · <a href={annual.sources.population}>Population ↗</a>
                  </>
                )}{" "}
                · {answer.note}
              </p>
            </>
          ) : status === "loading" || status === "idle" ? (
            <p>Checking the published tables…</p>
          ) : (
            <p>
              {status === "error"
                ? "The statewide dataset is unavailable. "
                : "I can’t verify that from these tables. "}
              Try a county’s payroll jobs, wages, migration, housing, permits, or bridges. For other questions,{" "}
              <a href={base + "?view=dashboard&tab=evidence"}>see the source guide</a>.
            </p>
          )}
        </div>
      )}
      <small>Answers use the latest figures in these tables. Your question stays in this browser.</small>
    </section>
  );
}

export function Directory({ base, initial = "growth" }: { base: string; initial?: Key }) {
  const [metric, setMetric] = React.useState<Key>(initial);
  const [ascending, setAscending] = React.useState(false);
  const [filter, setFilter] = React.useState("");
  const rows = order(metric, ascending).filter((c) =>
    slug(c)
      .replaceAll("-", "")
      .includes(filter.toLowerCase().replace(/[^a-z]/g, "")),
  );
  return (
    <main id="county-main" className="cx home-wrap">
      <div className="cx-hero">
        <Ask
          base={base}
          onMetric={(key, asc) => {
            setMetric(key);
            setAscending(asc);
            setFilter("");
          }}
        />
        <CountyMap metric={metric} base={base} />
      </div>
      <section aria-labelledby="cx-title" className="cx-section">
        <div className="cx-line">
          <h2 id="cx-title">Florida’s 67 counties</h2>
          <Csv rows={counties} />
        </div>
        <div className="cx-controls">
          <input
            type="search"
            aria-label="Find a county"
            placeholder="Find a county"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <MetricSelect metric={metric} onChange={setMetric} />
          <button onClick={() => setAscending(!ascending)}>
            {ascending ? "Lowest first ↑" : "Highest first ↓"}
          </button>
        </div>
        <Sources metric={metric} />
        <p className="cx-caption">
          Select a county for its history and a side-by-side comparison. Statewide rank runs from highest to
          lowest.
        </p>
        <table className="cx-table">
          <thead>
            <tr>
              <th scope="col">Rank</th>
              <th scope="col">County</th>
              <th scope="col">{metrics[metric].label}</th>
              <th scope="col">Year earlier</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.fips}>
                <td>{rank(c, metric) ?? "N/A"}</td>
                <th scope="row">
                  <a href={countyUrl(base, c)}>{c.name} ↗</a>
                </th>
                <TableValue metric={metric} n={value(c, metric)} />
                <TableValue metric={metric} n={value(c, metric, quarterly(metric) ? 4 : 1)} />
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <p>
            No county matches. <button onClick={() => setFilter("")}>Show all counties</button>
          </p>
        )}
      </section>
      <footer>
        County boundaries from the U.S. Census Bureau via{" "}
        <a href="https://github.com/topojson/us-atlas">US Atlas</a>. Map colors divide ranked observations into
        five groups. <a href={base + "?view=dashboard&tab=evidence"}>Sources and corrections →</a>
      </footer>
    </main>
  );
}

function ProfileRead({ c }: { c: County }) {
  const pay = value(c, "wage")!,
    state = value(null, "wage")!,
    gap = pay - state;
  const growth = value(c, "growth");
  return (
    <p className="cx-take">
      {c.name} County employers reported <b>{int(value(c, "jobs")!)} covered jobs</b> in {jobMonth}
      {growth == null
        ? "."
        : growth === 0
          ? ", unchanged from a year earlier."
          : `, ${growth > 0 ? "up" : "down"} ${Math.abs(growth).toFixed(1)}% from a year earlier.`}{" "}
      Average weekly pay in {current.period} was <b>{format("wage", pay)}</b>,{" "}
      {gap === 0
        ? "equal to the state average"
        : `$${int(Math.abs(gap))} ${gap > 0 ? "above" : "below"} Florida’s average`}
      .
    </p>
  );
}

export function Profile({ c, base, compare }: { c: County; base: string; compare?: County }) {
  const [metric, setMetric] = React.useState<Key>("jobs");
  const [peer, setPeer] = React.useState(compare?.fips ?? "");
  const project = projects[c.name];
  const other = counties.find((r) => r.fips === peer);
  const series = seriesFor(c, metric);
  const spec = metrics[metric];
  const quarterlyData = quarterly(metric);
  const prior = quarterlyData ? 4 : 1;
  const dates = periods(metric);
  return (
    <main id="county-main" className="cx home-wrap">
      <div className="cx-hero cx-profile">
        <section>
          <a className="cx-back" href={countyUrl(base)}>
            ← All 67 counties
          </a>
          <h1>{c.name} County</h1>
          <ProfileRead c={c} />
          <div className="cx-kpis">
            {(["population", "migration", "units"] as Key[]).map((k) => (
              <div key={k}>
                <span>{metrics[k].label}</span>
                <strong>{format(k, value(c, k))}</strong>
                <small>{k === "migration" ? "Year to July 2025" : metrics[k].period}</small>
              </div>
            ))}
          </div>
          <div className="cx-list">
            <a href="#compare">Compare counties ↓</a>
            <a href="#history">View history ↓</a>
            <Csv rows={[c]} />
          </div>
        </section>
        <CountyMap base={base} selected={c} metric={metric} />
      </div>
      <section className="cx-section" id="compare">
        <div className="cx-line">
          <h2>Compare {c.name}</h2>
          <label>
            With{" "}
            <select
              value={peer}
              aria-label="Compare with"
              onChange={(e) => {
                setPeer(e.target.value);
                const url = new URL(window.location.href);
                if (e.target.value) url.searchParams.set("compare", e.target.value);
                else url.searchParams.delete("compare");
                window.history.replaceState(null, "", url);
              }}
            >
              <option value="">Florida</option>
              {counties
                .filter((x) => x !== c)
                .map((x) => (
                  <option key={x.fips} value={x.fips}>
                    {x.name}
                  </option>
                ))}
            </select>
          </label>
          {other && <Csv rows={[c, other]} />}
        </div>
        <p className="cx-caption">
          Select a measure for its history and source. Rankings compare the 67 counties.
        </p>
        <table className="cx-table cx-comparison">
          <thead>
            <tr>
              <th scope="col">Measure</th>
              <th scope="col">{c.name}</th>
              <th scope="col">{other ? <a href={countyUrl(base, other)}>{other.name} ↗</a> : "Florida"}</th>
              <th scope="col">Rank</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => (
              <tr key={k} className={metric === k ? "cx-selected" : ""}>
                <th scope="row">
                  <a href="#history" onClick={() => setMetric(k)}>
                    {metrics[k].label}
                  </a>
                  <small>{metrics[k].period}</small>
                </th>
                <TableValue metric={k} n={value(c, k)} />
                <TableValue metric={k} n={value(other ?? null, k)} />
                <td>{rank(c, k) ?? "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section id="history" className="cx-section">
        <div className="cx-line">
          <h2>What changed?</h2>
          <MetricSelect metric={metric} onChange={setMetric} />
        </div>
        <div className="cx-history">
          <Chart
            metric={metric}
            title={c.name + " County · " + spec.label}
            points={series.map((r) => ({ label: r.period, n: r.n }))}
            caption={spec.source + (metric === "permitIndex" ? " + Census population" : "")}
            filename={slug(c) + "-" + metric}
          />
          <div>
            <div className="cx-kpis">
              {[0, ...(quarterlyData ? [1] : []), prior].map((i) => (
                <div key={i}>
                  <span>{i === 0 ? "Latest" : i === prior ? "Year earlier" : "Prior quarter"}</span>
                  <strong>{format(metric, value(c, metric, i))}</strong>
                  <small>{dates[i]}</small>
                </div>
              ))}
            </div>
            <Sources metric={metric} />
            {quarterlyData && (
              <p className="cx-caption">
                County jobs and pay are unadjusted. Compare the same quarter across years to account for
                seasonality.
              </p>
            )}
            <a className="cx-back" href={countyUrl(base) + "?metric=" + metric}>
              Compare all counties →
            </a>
          </div>
        </div>
      </section>
      <section className="cx-section cx-capital">
        <p className="cx-eyebrow">Investment and infrastructure</p>
        <h2>{c.name} County construction</h2>
        <p>
          Local permits authorized <b>{format("units", value(c, "units"))} new homes</b> in 2025 with a reported
          value of {format("value", value(c, "value"))}. The federal inventory lists{" "}
          {format("bridges", value(c, "bridges"))} bridges in the county.
        </p>
        {project && (
          <article>
            <h3>{project.title}</h3>
            <p>
              {project.note} <a href={project.url}>Project source ↗</a>
            </p>
            <small>Inventory check · {project.checked} · Announced capital, separate from permit values.</small>
          </article>
        )}
        <div className="cx-list">
          <a href={base + "?view=dashboard&tab=capex"}>Compare industrial sites →</a>
          <a href={base + "?view=dashboard&tab=ecosystem"}>Statewide infrastructure →</a>
          <a href={base + "data/megaprojects-1b-2022-2026.csv"}>Billion-dollar project inventory ↓</a>
        </div>
      </section>
      <footer>
        <h2>Data and methods</h2>
        <p>
          Jobs count covered positions by place of work. Wage and permit indices use Florida as 100. Permit values
          measure authorized private residential construction. County totals do not establish investment delivered.
        </p>
        <div className="cx-list">
          <a href={current.sourceUrl}>BLS jobs and wages ↗</a>
          <a href={annual.sources.population}>Population and migration ↗</a>
          <a href={annual.sources.housing}>Housing ↗</a>
          <a href={annual.sources.permits}>Building permits ↗</a>
          <a href={annual.sources.bridges}>Bridges ↗</a>
          <a href={base + "?view=dashboard&tab=evidence"}>Methodology →</a>
        </div>
      </footer>
    </main>
  );
}
