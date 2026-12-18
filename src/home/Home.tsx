import { useMemo, useState, type CSSProperties } from "react";
import { useDashboardData } from "../hooks/useDashboardData";
import regionalEconomy from "../../public/data/regional-economy.json";
import { SignupForm } from "../components/SignupForm";
import { boundaries } from "../counties/boundaries";
import type { DashboardDataset, StateFacilityHistory } from "../types/dashboard";
import { useScrollParallax } from "./parallax";
import { ordinal, sortFacilityRows } from "../v3/state-investment";
import { buildHomeModel, formatCountyChange, type HomeModel, type HomeFigure } from "./home-model";
import { countyUrl } from "../counties/paths";
import { HomeAsk } from "./HomeAsk";
import { editionsFor, featuredEdition, type Edition } from "./editions";
import florida from "./florida.svg";
import "./home.css";

const to = (query: string) => import.meta.env.BASE_URL + query;

// The Census county paths and relief share the coastline projection, offset by (26, 36).
function MapLayers() {
  return (
    <>
      <image href={florida} width="640" height="512" />
      <image href={to("relief/florida.webp")} x="26" y="36" width="480" height="480" pointerEvents="none" />
    </>
  );
}

function RegionMap({ regions }: Pick<HomeModel, "regions">) {
  return (
    <nav id="regions" data-depth="14" aria-label="Florida regional profiles">
      <svg viewBox="0 0 640 512" aria-label="Eight regional economies in Florida">
        <MapLayers />
        <g>
          {regions.map(({id, href, center, short, label: [lx, ly]}) => {
            const x = 40 + (center[0] + 87.65) * 59;
            const y = 49 + (31 - center[1]) * 67;
            const right = lx > x;
            const end = lx + (right ? -7 : 7);
            return (
              <a key={id} href={href} tabIndex={0} aria-label={short + " regional profile"}>
                <path d={`M${x} ${y} L${(x + end) / 2} ${ly} H${end}`} />
                <circle cx={x} cy={y} r="12" className="map-ring" />
                <circle cx={x} cy={y} r="5" className="map-pin" />
                <circle cx={x} cy={y} r="22" fill="transparent" />
                <rect x={right ? lx - 6 : lx - 154} y={ly - 23} width="160" height="46" fill="transparent" />
                <text x={lx} y={ly} textAnchor={right ? "start" : "end"} dominantBaseline="central">{short}</text>
              </a>
            );
          })}
        </g>
      </svg>
      <div className="map-caption">
        <span className="home-kicker">Regional profiles</span>
        <a href={to("?view=atlas")}>Explore the 3D atlas <span aria-hidden="true">→</span></a>
      </div>
    </nav>
  );
}

const tools = [
  { label: "Briefing", query: "?view=briefing" },
  { label: "Dashboard", query: "?view=dashboard&tab=brief" },
  { label: "3D regional atlas", query: "?view=atlas" },
  { label: "67 counties", query: "counties/#county-map" },
];

const desks = [
  { title: "CapEx readiness", action: "Compare sites, power, and taxes.", tab: "capex" },
  { title: "State revenue model", action: "Model Florida’s tax revenue.", tab: "policy#edr-revenues" },
  { title: "Ecosystem & assets", action: "Map ports, utilities, and sites.", tab: "ecosystem" },
  { title: "Competition", action: "Compare Florida with other states.", tab: "competition" },
  { title: "Evidence", action: "Check release dates and sources.", tab: "evidence" },
];

function DecisionTools({ climb, flows }: { climb: boolean; flows: boolean }) {
  return (
    <>
      <nav className="home-rail" aria-label="Homepage chapters">
        <a data-jump href="#desk">Decision desk</a>
        <a data-jump href="#labor">Jobs and labor</a>
        {climb && <a data-jump href="#climb">Rankings</a>}
        {flows && <a data-jump href="#flows">Flows</a>}
        <a href="#home-main" aria-label="Back to the headline">↑</a>
      </nav>
      <section id="desk" data-chapter className="home-desk" aria-labelledby="desk-title">
        <div className="home-directory">
          <h2 id="desk-title">Decision desk</h2>
          {tools.map(({ label, query }) => (
            <a key={query} href={to(query)}>{label} <span aria-hidden="true">↗</span></a>
          ))}
        </div>
        <div className="home-tools">
          {desks.map(({ title, action, tab }) => (
            <a key={tab} href={to("?view=dashboard&tab=" + tab)}>
              <strong>{title}</strong><small>{action}</small><span aria-hidden="true">→</span>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}

type CorridorCallout = { label: string; x: number; y: number; anchor: "start" | "end"; line: string };
type Corridor = { id: string; counties: string[]; callouts: CorridorCallout[] };

const corridors: Corridor[] = [
  {
    id: "space-coast",
    counties: ["12009"],
    callouts: [{ label: "Brevard", x: 510, y: 229, anchor: "start", line: "M456 229 H502" }],
  },
  {
    id: "south-florida",
    counties: ["12011", "12086"],
    callouts: [{ label: "Broward and Miami-Dade", x: 368, y: 450, anchor: "end", line: "M376 443 H412 L462 394" }],
  },
  {
    id: "migration",
    counties: ["12099", "12021"],
    callouts: [
      { label: "Palm Beach", x: 508, y: 336, anchor: "start", line: "M474 336 H500" },
      { label: "Collier", x: 330, y: 374, anchor: "end", line: "M338 374 H406" },
    ],
  },
];

function CorridorMap({ model }: { model: HomeModel }) {
  const available = corridors.filter(({ id }) => {
    if (id === "space-coast") return model.launches;
    if (id === "south-florida") return model.ports;
    return model.migration;
  });
  return (
    <div className="home-stage" aria-hidden="true" data-active={available[0]?.id}>
      <svg viewBox="0 0 640 512">
        <g className="home-camera">
          <MapLayers />
          {available.map(({ id, counties, callouts }) => (
            <g className={"map-" + id} key={id}>
              {callouts.map(({ label, x, y, anchor, line }) => (
                <g key={label}>
                  <path d={line} stroke="var(--home-sun)" strokeWidth="2" fill="none" />
                  <text x={x} y={y} textAnchor={anchor} dominantBaseline="central">{label}</text>
                </g>
              ))}
              <g className="map-counties" transform="translate(26 36)">
                {counties.map((fips) => <path key={fips} d={boundaries[fips]} fillRule="evenodd" />)}
              </g>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

const columns = { name: "County", jobs: "Jobs", change: "Job change", weeklyWage: "Weekly wage" };
type SortKey = keyof typeof columns;

function CountyTable({ model }: { model: HomeModel }) {
  const [{ key, direction }, setSort] = useState<{ key: SortKey; direction: number }>({key: "jobs", direction: -1});
  const [selected, setSelected] = useState("");
  const region = model.regions.find((item) => item.id === selected);
  const rows = (region ? [region] : model.regions)
    .flatMap(({short, href, counties}) => counties.map((county) => ({ ...county, short, href })))
    .sort((a, b) => {
      const x = a[key], y = b[key];
      if (x === y) return a.name.localeCompare(b.name);
      if (x === null || y === null) return x === null ? 1 : -1;
      return direction * (x < y ? -1 : 1);
    });
  return (
    <details className="home-counties">
      <summary>{region ? `${rows.length} of ` : ""}{model.countyCount} major benchmark counties <span aria-hidden="true">+</span></summary>
      <div className="county-controls">
        <p>{model.countyPeriod} <a href={regionalEconomy.sourceUrl}>BLS source data</a></p>
        <select value={selected} aria-label="Filter counties by region" onChange={(e) => setSelected(e.target.value)}>
          <option value="">All regions</option>
          {model.regions.map(({id,short}) => <option key={id} value={id}>{short}</option>)}
        </select>
      </div>
      {region && <p className="county-note">{region.note}</p>}
      <table>
        <thead><tr>{(Object.keys(columns) as SortKey[]).map((column) => (
          <th scope="col" key={column} aria-sort={key === column ? direction === 1 ? "ascending" : "descending" : "none"}>
            <button aria-label={columns[column]} onClick={() => setSort({ key: column, direction: key === column ? -direction : column === "name" ? 1 : -1 })}>
              <span>{columns[column]}</span><span aria-hidden="true">{key === column ? direction === 1 ? "↑" : "↓" : "↕"}</span>
            </button>
          </th>
        ))}</tr></thead>
        <tbody>{rows.map((row) => (
          <tr key={row.fips}>
            <th scope="row"><a className="county-profile-link" href={countyUrl(import.meta.env.BASE_URL, row)}>{row.name}</a><a href={row.href}>{row.short}</a></th>
            <td>{row.jobs.toLocaleString("en-US")}</td>
            <td className={row.change ? row.change > 0 ? "is-up" : "is-down" : ""}>{formatCountyChange(row.change)}</td>
            <td>${row.weeklyWage.toLocaleString("en-US")}</td>
          </tr>
        ))}</tbody>
      </table>
    </details>
  );
}

function SourceLink({ source, children }: { source: HomeFigure["source"]; children?: string }) {
  if (!source) return children ?? null;
  return (
    <a href={source.url} target="_blank" rel="noreferrer">
      {children ?? source.label}
    </a>
  );
}

function ClimbChart({ climb }: { climb: NonNullable<HomeModel["climb"]> }) {
  const n = climb.years.length;
  const top = Math.max(5, Math.ceil(Math.max(...climb.florida, ...climb.median) / 5) * 5);
  const cx = (i: number) => 70 + (i * 528) / Math.max(n - 1, 1);
  const cy = (v: number) => 290 - (v * 250) / top;
  const path = (values: number[]) => values.map((v, i) => `${i ? "L" : "M"}${cx(i).toFixed(1)},${cy(v).toFixed(1)}`).join(" ");
  const last = n - 1;
  const higher = climb.florida[last] >= climb.median[last];
  const ticks = Array.from({ length: top / 5 + 1 }, (_, i) => i * 5);
  return (
    <svg className="home-chart" viewBox="0 0 640 330" role="img" aria-labelledby="home-chart-title home-chart-desc">
      <title id="home-chart-title">Facility projects per million residents, Florida and the 50-state median, {climb.years[0]} to {climb.years[last]}</title>
      <desc id="home-chart-desc">
        Florida: {climb.florida.map((v) => v.toFixed(1)).join(", ")}. Median: {climb.median.map((v) => v.toFixed(1)).join(", ")}.
      </desc>
      {ticks.map((v) => (
        <g key={v}>
          <line x1="54" x2="620" y1={cy(v)} y2={cy(v)} stroke="rgba(148,163,184,0.16)" />
          <text x="44" y={cy(v) + 4} textAnchor="end" className="home-chart-axis">{v}</text>
        </g>
      ))}
      {climb.years.map((year, i) => (
        <text key={year} x={cx(i)} y="316" textAnchor="middle" className="home-chart-axis home-chart-year">{year}</text>
      ))}
      <text x="54" y={cy(top) - 14} className="home-chart-axis">Projects per million residents</text>
      <line x1={cx(last)} x2={cx(last)} y1={cy(top)} y2={cy(0)} stroke="rgba(148,163,184,0.35)" strokeDasharray="3 4" />
      <path d={path(climb.median)} fill="none" stroke="var(--home-teal)" strokeWidth="2.5" strokeDasharray="6 5" strokeLinecap="round" />
      <path d={path(climb.florida)} fill="none" stroke="var(--home-sun)" strokeWidth="3" strokeLinecap="round" />
      {climb.median.map((v, i) => (
        <circle key={`m${i}`} cx={cx(i)} cy={cy(v)} r="4" fill="var(--home-teal)" stroke="var(--home-navy)" strokeWidth="2" />
      ))}
      {climb.florida.map((v, i) => (
        <circle key={`f${i}`} cx={cx(i)} cy={cy(v)} r="5" fill="var(--home-sun)" stroke="var(--home-navy)" strokeWidth="2" />
      ))}
      <text x="623" y={cy(climb.florida[last]) + (higher ? -15 : 29)} textAnchor="end" className="home-chart-label" fill="var(--home-sun)">
        Florida {climb.florida[last].toFixed(1)}
      </text>
      <text x="623" y={cy(climb.median[last]) + (higher ? 29 : -15)} textAnchor="end" className="home-chart-label" fill="var(--home-teal)">
        Median {climb.median[last].toFixed(1)}
      </text>
    </svg>
  );
}

function StateRankings({ history }: { history: StateFacilityHistory }) {
  const last = history.years.length - 1;
  const [basis, setBasis] = useState<"projects" | "perMillion">("perMillion");
  const rows = sortFacilityRows(history.states, basis, last, "desc");
  const total = basis === "projects";
  return (
    <details className="home-rankings">
      <summary>Facility rankings across all {rows.length} states <span aria-hidden="true">+</span></summary>
      <div className="edition-switch" role="group" aria-label="Rank states by">
        <button type="button" aria-pressed={!total} onClick={() => setBasis("perMillion")}>Per million residents</button>
        <button type="button" aria-pressed={total} onClick={() => setBasis("projects")}>Total projects</button>
      </div>
      <table>
        <caption>{total ? "Total facility projects" : "Facility projects per million residents"}, {history.years[last]}. Ties share a rank.</caption>
        <thead><tr>
          <th scope="col">State</th><th scope="col">Projects</th><th scope="col">Per million</th><th scope="col">Rank</th>
        </tr></thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.state} className={row.state === "Florida" ? "home-highlight" : undefined}>
              <th scope="row">{row.state}</th>
              <td>{row.projects[last].toLocaleString("en-US")}</td>
              <td>{row.perMillion[last].toFixed(1)}</td>
              <td>{ordinal((total ? row.rankProjects : row.rankPerMillion)[last])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function Figures({ items }: { items: HomeFigure[] }) {
  if (!items.length) return null;
  return (
    <ul className="home-figures">
      {items.map((item) => (
        <li key={item.label}>
          <strong>{item.value}</strong> <SourceLink source={item.source}>{item.label}</SourceLink>
          {item.context ? <span>{item.context}</span> : null}
        </li>
      ))}
    </ul>
  );
}

function Bars({ bars }: { bars: Array<{ label: string; value: string; share: number }> }) {
  return (
    <ul className="home-bars">
      {bars.map((bar) => (
        <li key={bar.label}>
          <b>{bar.label}</b>
          <span className="home-bar-value">{bar.value}</span>
          <span className="home-bar">
            <u style={{ "--w": `${(bar.share * 100).toFixed(1)}%` } as CSSProperties} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  const { data, status } = useDashboardData();
  const model = useMemo(() => data && buildHomeModel(data, regionalEconomy), [data]);
  if (!model || !data) return (
    <main className="home home-wrap" id="home-main" role="status">
      {status === "error" ? <p>Florida data could not load. <a href={to("")}>Try again</a></p> : <p>Loading Florida data…</p>}
    </main>
  );

  return <HomeEdition model={model} data={data} />;
}

function HomeEdition({ model, data }: { model: HomeModel; data: DashboardDataset }) {
  const page = useScrollParallax();
  const { lead, climb, launches, ports, migration } = model;
  const editions = editionsFor(model);
  const [selection, select] = useState<Edition["id"]>(featuredEdition);
  const edition = editions.find(item => item.id === selection) ?? editions[0];
  const history = data.competition.stateInvestment?.facilityHistory;
  const hasFlows = Boolean(launches || ports || migration);
  return (
    <main ref={page} className="home home-wrap" id="home-main">
      <div className="home-cover">
        <div className="home-scale">
          <strong>Florida’s <b>$1.9 trillion</b> economy</strong>
          <span>World’s 14th largest</span>
          <a href="https://thefloridascorecard.org/" target="_blank" rel="noreferrer">Florida Scorecard ↗</a>
        </div>
        <section className="home-story" aria-labelledby="home-title">
          <div className="edition-switch" role="group" aria-label="Choose the lead story">
            {editions.map(item => (
              <button key={item.id} type="button" aria-pressed={item.id === edition.id}
                onClick={() => select(item.id)}>{item.label}</button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <p className="home-kicker">{edition.period}</p>
            <h1 id="home-title">{edition.headline}{" "}<em>{edition.focus}</em></h1>
            <p className="home-dek">{edition.detail}</p>
            <aside className="home-read" aria-label="TJ’s Read">
              <strong>TJ’s Read</strong> {edition.read}
            </aside>
            <div className="edition-links">
              <a href={edition.link.startsWith("#") ? edition.link : to(edition.link)}>{edition.action} →</a>
              {edition.sources.map(source => (
                <a key={source.url} href={source.url.startsWith("?") ? to(source.url) : source.url}
                  {...(source.url.startsWith("https:") ? {target: "_blank", rel: "noreferrer"} : {})}>
                  {source.label}
                </a>
              ))}
            </div>
          </div>
          <HomeAsk data={data} />
        </section>
        <RegionMap regions={model.regions} />
      </div>
      <DecisionTools climb={Boolean(climb || model.ledger.length)} flows={hasFlows} />

      <section id="labor" data-chapter className="home-stats" aria-labelledby="state-title">
        <h2 id="state-title">Jobs and labor</h2>
        <p className="labor-lead">
          {lead.period} · Florida {lead.verb} {lead.amount} payroll jobs. {lead.detail}
        </p>
        <div className="home-values" data-reveal>
          {model.hero.map((stat,i) => (
            <div key={stat.label}>
              <SourceLink source={model.heroSources[i]}>{stat.label}</SourceLink>
              <strong>{stat.value}</strong>
              {stat.delta && <span className={stat.tone ? "is-" + stat.tone : undefined}>{stat.delta}</span>}
            </div>
          ))}
        </div>
        <CountyTable model={model} />
        <a className="home-more" href={to("counties/?metric=growth#county-map")}>Map job growth across all 67 counties →</a>
      </section>

      {(climb || model.ledger.length > 0) && (
        <section id="climb" data-chapter aria-labelledby="home-climb-title">
          <h2 id="home-climb-title">How Florida ranks</h2>
          {climb && (
            <div className="home-climb">
              <div>
                <p className="home-kicker">Facility projects · {climb.years[0]} to {climb.years.at(-1)}</p>
                <h3>{climb.title}</h3>
                <p className="home-body">{climb.body}</p>
                <p className="home-aside">A project qualifies with at least $1 million invested, 20 new jobs, or 20,000 square feet. Each counts once. Divide by the state’s population in millions to compare states of different sizes.</p>
                <a className="home-more" href={to("?view=dashboard&tab=competition&competitionView=states")}>Compare all 50 states →</a>
              </div>
              <div className="home-plot">
                <div className="home-plot-plane" />
                <ClimbChart climb={climb} />
                <p className="home-source"><SourceLink source={climb.source} /> · Census Vintage 2025 · <a href={to("?view=dashboard&tab=evidence")}>Sources and methods</a> · Ties share a rank.</p>
              </div>
            </div>
          )}
          {climb && history && <StateRankings history={history} />}
          {model.ledger.length > 0 && (
            <details className="home-ledger">
              <summary>Florida’s rank on {model.ledger.length} investment measures <span aria-hidden="true">+</span></summary>
              <ol className="home-rows">
                {model.ledger.map((row) => (
                  <li key={row.id}>
                    <span className="home-row-label">{row.label}<small>{row.period}</small></span>
                    <span className="home-rank" aria-hidden="true" style={{ "--pos": row.position } as CSSProperties}>
                      <b /><span>1st</span><span>{ordinal(row.rankOf)}</span>
                    </span>
                    <span className="home-row-value"><strong>{row.value}</strong><span>{row.rank}</span></span>
                  </li>
                ))}
              </ol>
              <p className="home-source">
                <a href={to("?view=dashboard&tab=competition&competitionView=states")}>Compare all 50 states and review full methodology and sources →</a>
              </p>
            </details>
          )}
        </section>
      )}
      {hasFlows ? (
        <section id="flows" data-chapter className="home-flows" aria-labelledby="home-flows-title">
          <h2 id="home-flows-title">What moves through Florida</h2>
          <CorridorMap model={model} />
          <div className="home-chapters">
            {launches ? (
              <div className="home-flow" data-corridor="space-coast">
                <div>
                  <h3 className="home-kicker">Space Coast</h3>
                  <p className="home-location">Brevard County</p>
                  <p className="home-big">{launches.count}</p>
                  <p className="home-what">{launches.line}</p>
                  <p className="home-source"><SourceLink source={launches.source} /></p>
                </div>
                <div>
                  <div className="home-ticks" role="img" aria-label={`${launches.count} marks, one per launch in ${launches.year}`}>
                    {Array.from({ length: launches.count }, (_, i) => <i key={i} />)}
                  </div>
                  <Figures items={launches.extras} />
                </div>
              </div>
            ) : null}
            {ports ? (
              <div className="home-flow" data-corridor="south-florida">
                <div>
                  <h3 className="home-kicker">Ports</h3>
                  <p className="home-location">Broward and Miami-Dade counties</p>
                  <p className="home-big">{ports.total}</p>
                  <p className="home-what">{ports.line}</p>
                  <p className="home-source port-sources">{ports.sources.map((source) => <SourceLink key={source?.url} source={source} />)}</p>
                </div>
                <div>
                  <Bars bars={ports.bars} />
                  {ports.aside ? <Figures items={[ports.aside]} /> : null}
                </div>
              </div>
            ) : null}
            {migration ? (
              <div className="home-flow" data-corridor="migration">
                <div>
                  <h3 className="home-kicker">People and income</h3>
                  <p className="home-location">Statewide · Palm Beach and Collier counties</p>
                  <p className="home-big">{migration.value}</p>
                  <p className="home-what">{migration.line}</p>
                  <p className="home-source"><SourceLink source={migration.source} /> · Annual amount converted to an hourly rate.</p>
                </div>
                <div>
                  {migration.bars.length ? <Bars bars={migration.bars} /> : null}
                  {migration.note ? <p className="home-aside">{migration.note} <SourceLink source={migration.countySource} /></p> : null}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <nav className="home-links" aria-label="More Florida data">
        <a href={to("?view=dashboard&tab=talent")}>Talent &amp; wages →</a>
        <a href={to("?view=dashboard&tab=trade")}>Trade →</a>
        <a href={to("?view=dashboard&tab=ecosystem&ecoView=corridors")}>Regional corridors →</a>
        <a href={to("?view=dashboard&tab=evidence")}>Sources &amp; methods →</a>
      </nav>
      <SignupForm source="home" />
      <footer className="home-foot">
        <strong>Floridanomics, LLC</strong>
        <nav aria-label="Site information">
          <a href={to("about/")}>About</a>
          <a href={to("privacy/")}>Privacy</a>
          <a href={to("terms/")}>Terms</a>
        </nav>
        <span>Florida Forever</span>
      </footer>
    </main>
  );
}
