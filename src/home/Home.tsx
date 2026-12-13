import { useMemo, useState, type CSSProperties } from "react";
import { useDashboardData } from "../hooks/useDashboardData";
import regionalEconomy from "../../public/data/regional-economy.json";
import { SignupForm } from "../components/SignupForm";
import { ordinal } from "../v3/state-investment";
import { buildHomeModel, formatCountyChange, type HomeModel, type HomeFigure } from "./home-model";
import { countyUrl } from "../counties/paths";
import florida from "./florida.svg";
import "./home.css";

const to = (query: string) => import.meta.env.BASE_URL + query;

function RegionMap({ regions }: Pick<HomeModel, "regions">) {
  return (
    <nav id="regions" aria-label="Florida regional profiles">
      <svg viewBox="0 0 640 512" aria-label="Eight regional economies in Florida">
        <image href={florida} width="640" height="512" />
        {/* The county paths use the same projection, with a different origin. */}
        <image href={import.meta.env.BASE_URL + "relief/florida.webp"} x="26" y="36" width="480" height="480" pointerEvents="none" />
        {regions.map(({id, href, center, short, label: [lx, ly]}) => {
          const x = 40 + (center[0] + 87.65) * 59;
          const y = 49 + (31 - center[1]) * 67;
          const right = lx > x;
          const end = lx + (right ? -7 : 7);
          return (
            <a key={id} href={href} aria-label={short + " regional profile"}>
              <path d={`M${x} ${y} L${(x + end) / 2} ${ly} H${end}`} />
              <circle cx={x} cy={y} r="12" className="map-ring" />
              <circle cx={x} cy={y} r="5" className="map-pin" />
              <circle cx={x} cy={y} r="22" fill="transparent" />
              <rect x={right ? lx - 6 : lx - 154} y={ly - 23} width="160" height="46" fill="transparent" />
              <text x={lx} y={ly} textAnchor={right ? "start" : "end"} dominantBaseline="central">{short}</text>
            </a>
          );
        })}
      </svg>
      <div className="map-caption">
        <span className="home-kicker">Regional profiles</span>
        <a href={to("?view=atlas")}>Explore the 3D atlas <span aria-hidden="true">→</span></a>
      </div>
    </nav>
  );
}

const tools = [
  { title: "CapEx readiness", action: "Compare sites, power, and taxes", tab: "capex",
    icon: "M3 26V13l9-6v7l9-6v6h3V3h4v23H3Zm5-6h2m5 0h2m5 0h2" },
  { title: "State revenue model", action: "Model state tax revenue over 26 years", tab: "policy#edr-revenues",
    icon: "M2 27h28M5 24h22M7 13v8m6-8v8m6-8v8m6-8v8M3 10h26L16 3 3 10Z" },
  { title: "Ecosystem & assets", action: "Map ports, utilities, and sites", tab: "ecosystem",
    icon: "M3 7l8-3 10 3 8-3v20l-8 3-10-3-8 3V7Zm8-3v20M21 7v20" },
];

function DecisionTools() {
  return (
    <nav className="home-tools" aria-label="Investment and policy tools">
      {tools.map(({ title, action, tab, icon }) => (
        <a key={tab} href={to("?view=dashboard&tab=" + tab)}>
          <svg aria-hidden="true" viewBox="0 0 32 32"><path d={icon} /></svg>
          <span><strong>{title}</strong><small>{action}</small></span>
          <span aria-hidden="true">↗</span>
        </a>
      ))}
    </nav>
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

function Figures({ items }: { items: HomeFigure[] }) {
  if (!items.length) return null;
  return (
    <ul className="home-figures">
      {items.map((item) => (
        <li key={item.label}>
          <strong>{item.value}</strong> {item.label}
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
  if (!model) return (
    <main className="home home-wrap" id="home-main" role="status">
      {status === "error" ? <p>Florida data could not load. <a href={to("")}>Try again</a></p> : <p>Loading Florida data…</p>}
    </main>
  );

  const { lead, climb, launches, ports, migration } = model;
  return (
    <main className="home home-wrap" id="home-main">
      <div className="home-cover">
        <div className="home-scale">
          <strong>Florida’s $1.9 trillion economy</strong>
          <span>World’s 14th largest</span>
          <a href="https://thefloridascorecard.org/" target="_blank" rel="noreferrer">Florida Scorecard ↗</a>
        </div>
        <section className="home-story" aria-labelledby="home-title">
          <p className="home-kicker">Payroll jobs <span>{lead.period}</span></p>
          <h1 id="home-title">Florida {lead.verb}<br /><em>{lead.amount}</em> jobs.</h1>
          <p className="home-dek">{lead.detail}</p>
          <aside className="home-read" aria-label="TJ’s Read">
            <strong>TJ’s Read</strong> {lead.read}
          </aside>
          <div className="home-actions">
            <a className="home-cta" href={to("?view=briefing")}>Read the briefing <span aria-hidden="true">→</span></a>
            <a href={to("?view=dashboard&tab=brief")}>Open dashboard <span aria-hidden="true">↗</span></a>
          </div>
          <p className="home-source">Bureau of Labor Statistics · <SourceLink source={model.heroSources[0]}>Jobs</SourceLink> · <SourceLink source={model.heroSources[1]}>Unemployment</SourceLink></p>
        </section>
        <RegionMap regions={model.regions} />
        <DecisionTools />
      </div>

      <a className="home-ask" href={to("counties/#county-map")}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="m15.5 15.5 6 6" /></svg>
        <span><strong>Ask Floridanomics</strong> Map GDP, income flows, rent burden, industries, and startups across all 67 counties.</span>
        <span aria-hidden="true">→</span>
      </a>

      <section className="home-stats" aria-labelledby="state-title">
        <h2 id="state-title">Florida at a glance</h2>
        <div className="home-values">
          {model.hero.map((stat,i) => (
            <div key={stat.label}>
              <SourceLink source={model.heroSources[i]}>{stat.label}</SourceLink>
              <strong>{stat.value}</strong>
              {stat.delta && <span className={stat.tone ? "is-" + stat.tone : undefined}>{stat.delta}</span>}
            </div>
          ))}
        </div>
        <CountyTable model={model} />
      </section>

      {climb && (
        <section className="home-climb" aria-labelledby="home-climb-title">
          <div>
            <p className="home-kicker">Corporate facility projects · {climb.years[0]} to {climb.years.at(-1)}</p>
            <h2 id="home-climb-title">{climb.title}</h2>
            <p className="home-body">{climb.body}</p>
            <a className="home-more" href={to("?view=dashboard&tab=competition&competitionView=states")}>Compare all 50 states →</a>
          </div>
          <div>
            <ClimbChart climb={climb} />
            <p className="home-source"><SourceLink source={climb.source} /> · Census Vintage 2025 · Ties share a rank.</p>
          </div>
        </section>
      )}
      {model.ledger.length > 0 && (
        <details className="home-ledger">
          <summary>See all {model.ledger.length} state rankings <span aria-hidden="true">+</span></summary>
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
        </details>
      )}
      {launches || ports || migration ? (
        <section className="home-flows" aria-labelledby="home-flows-title">
          <div>
            <h2 id="home-flows-title">What moves through Florida</h2>
            {launches ? (
              <div className="home-flow">
                <div>
                  <p className="home-kicker">Space Coast</p>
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
              <div className="home-flow">
                <div>
                  <p className="home-kicker">Ports</p>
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
              <div className="home-flow">
                <div>
                  <p className="home-kicker">People and income</p>
                  <p className="home-big">{migration.value}</p>
                  <p className="home-what">{migration.line}</p>
                  <p className="home-source"><SourceLink source={migration.source} /> · Annual amount converted to an hourly rate.</p>
                </div>
                <div>
                  {migration.bars.length ? <Bars bars={migration.bars} /> : null}
                  {migration.note ? <p className="home-aside">{migration.note}</p> : null}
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
