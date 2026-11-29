import { useMemo, useState } from "react";
import clsx from "clsx";
import {
  CAPEX_LEADS,
  CAPEX_METADATA,
  CAPEX_PEERS,
  CAPEX_PILLARS,
  CAPEX_POLICY_CHANGES,
  CAPEX_SECTOR_ROWS,
  CAPEX_SOURCES,
  CAPEX_STRATEGY_TILES,
  CAPEX_TRADEOFFS,
  defaultSortDesc,
  sortCapexPeers,
  type CapExPeerSortKey,
  type CapExPillarId,
} from "./capex-readiness";

const PEER_COLUMNS: Array<{ key: CapExPeerSortKey; label: string }> = [
  { key: "state", label: "State" },
  { key: "projects", label: "$1B+ since 2022" },
  { key: "perM", label: "Per 1M" },
  { key: "footloosePerM", label: "Footloose (per 1M)" },
  { key: "tfOverall", label: "Tax 2027 (All/Corp)" },
  { key: "rpp", label: "2024 RPP" },
  { key: "gdp", label: "2025 GDP" },
  { key: "domMig", label: "2025 Migration" },
];

export function CapExReadinessTab() {
  const [openPillars, setOpenPillars] = useState<Set<CapExPillarId>>(() => new Set(["site"]));
  const [activeChanges, setActiveChanges] = useState<Set<string>>(() => new Set());
  const [sortKey, setSortKey] = useState<CapExPeerSortKey>("footloosePerM");
  const [sortDesc, setSortDesc] = useState<boolean>(true);

  const sortedPeers = useMemo(
    () => sortCapexPeers(CAPEX_PEERS, sortKey, sortDesc),
    [sortKey, sortDesc],
  );

  const selectedChanges = useMemo(
    () => CAPEX_POLICY_CHANGES.filter((item) => activeChanges.has(item.id)),
    [activeChanges],
  );

  function togglePillar(id: CapExPillarId) {
    setOpenPillars((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function toggleChange(id: string) {
    setActiveChanges((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function applyInfraPreset() {
    setActiveChanges(
      new Set(CAPEX_POLICY_CHANGES.filter((item) => item.infraFirst).map((item) => item.id)),
    );
  }

  function clearChanges() {
    setActiveChanges(new Set());
  }

  function handleSort(key: CapExPeerSortKey) {
    if (sortKey === key) {
      setSortDesc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortDesc(defaultSortDesc(key));
    }
  }

  const csvHref = `${import.meta.env.BASE_URL}${CAPEX_METADATA.inventoryCsvPath}`;
  const hasRevenueTradeoff = selectedChanges.some((item) => item.hasRevenueTradeoff);

  return (
    <div className="v3-capex-root">
      <div className="v3-capex-masthead">
        <div className="v3-capex-meta">
          <span>
            <strong>Published:</strong> {CAPEX_METADATA.publishedOn}
          </span>
          <span className="v3-capex-dot" aria-hidden="true">
            &middot;
          </span>
          <span>
            <strong>Indicator years:</strong> {CAPEX_METADATA.indicatorYears}
          </span>
          <span className="v3-capex-dot" aria-hidden="true">
            &middot;
          </span>
          <span>
            <strong>Mode:</strong> {CAPEX_METADATA.mode}
          </span>
        </div>
        <div className="v3-capex-disclosure">Disclosure: {CAPEX_METADATA.disclosure}</div>
      </div>

      <section className="v3-capex-hero" aria-label="CapEx and Megasite Readiness overview">
        <div>
          <p className="v3-capex-eyebrow">
            <span>CAPEX AND MEGASITE READINESS</span>
            <span className="v3-capex-sep" aria-hidden="true">
              /
            </span>
            <span className="v3-capex-muted">FLORIDA AND FIVE COMPETITOR STATES</span>
          </p>
          <h2 className="v3-capex-h1">
            Florida leads the nation in new businesses and incoming wealth.{" "}
            <span className="v3-capex-sun">Billion-dollar plants are the gap.</span>
          </h2>
          <p className="v3-capex-lead">
            Site selectors cut states from the list before they visit. This page compares Florida
            with five competitor states on what they check first: sites and power, workers, taxes
            and costs, how fast the state moves, and public infrastructure. Every number links to
            its public source.
          </p>
          <div className="v3-capex-leads" aria-label="Where Florida leads">
            {CAPEX_LEADS.map((item) => (
              <a
                key={item.id}
                className="v3-capex-lead-card"
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="v3-capex-lead-kicker">Where Florida leads</span>
                <strong className="v3-capex-num">{item.headline}</strong>
                <span className="v3-capex-lead-detail">{item.detail}</span>
              </a>
            ))}
          </div>
        </div>

        <aside className="v3-capex-outcome" aria-label="Measured Florida $1B+ project count">
          <div className="v3-capex-badge">Measured outcome &middot; No composite score yet</div>
          <div>
            <div className="v3-capex-outcome-main">
              <div className="v3-capex-big v3-capex-num">
                {CAPEX_METADATA.floridaStrictCount} of {CAPEX_METADATA.inventoryStrictTotal}
              </div>
              <div className="v3-capex-rank v3-capex-num">
                {CAPEX_METADATA.floridaStrictRankLabel}
              </div>
            </div>
            <p className="v3-capex-outcome-desc">
              Florida projects of $1 billion or more first announced from January 2022 to September
              2026 (
              <a href={csvHref} target="_blank" rel="noopener noreferrer">
                Floridanomics inventory CSV
              </a>
              ; statuses checked Sept. 26 and Nov. 12, 2026).
            </p>
            <p className="v3-capex-outcome-caveat">
              Includes 3 non-data-center builds (SpaceX, Williams International, J&amp;J Vision)
              plus 2 data center proposals pulled or stalled in county review.
            </p>
          </div>
          <div className="v3-capex-contrast">
            <div className="v3-capex-mini">
              <span>Florida Economy</span>
              <strong className="v3-capex-teal v3-capex-num">$1.9T &middot; +2.8% GDP</strong>
              <small>14th globally; #11 U.S. 2025 growth</small>
            </div>
            <div className="v3-capex-mini">
              <span>Footloose Mfg ($1B+)</span>
              <strong className="v3-capex-sun v3-capex-num">0.13 / million</strong>
              <small>3 wins vs. NC 1.16 / million</small>
            </div>
          </div>
        </aside>
      </section>

      <div className="v3-capex-how">
        <p>
          <strong>How to read this page:</strong> Every figure comes from a primary federal, state,
          or public inventory source with its data year. This page publishes measured indicators
          only; no 0 to 100 composite will appear until the 50-state dataset and build script are
          published. Proposed pillar weights (<strong>30, 25, 20, 15, and 10</strong>) are
          Floridanomics&apos; stated judgment informed by site-selection surveys and incentive
          research, not a research result, and will be tested against equal weights (20 each) and
          workforce-first weights.
        </p>
        <div className="v3-capex-tags">
          <span className="v3-capex-rtag is-official">Public Sources</span>
          <span className="v3-capex-rtag is-pending">50-State Composite Pending</span>
        </div>
      </div>

      <section className="v3-capex-workspace" aria-label="Pillar drill-downs and policy explorer">
        <div className="v3-capex-panel">
          <div className="v3-capex-panel-head">
            <h3>What decides a $1 billion project</h3>
            <small>Click any pillar to inspect verified indicators and caveats</small>
          </div>
          <div className="v3-capex-pillars">
            {CAPEX_PILLARS.map((pillar) => {
              const isOpen = openPillars.has(pillar.id);
              const matchingCount = selectedChanges.filter((c) => c.pillar === pillar.id).length;
              return (
                <div key={pillar.id} className={clsx("v3-capex-pillar", isOpen && "is-open")}>
                  <button
                    type="button"
                    className="v3-capex-pillar-trigger"
                    aria-expanded={isOpen}
                    onClick={() => togglePillar(pillar.id)}
                  >
                    <div className="v3-capex-pillar-top">
                      <div className="v3-capex-pillar-title-group">
                        <span className="v3-capex-pillar-num">{pillar.num}</span>
                        <span className="v3-capex-pillar-name">{pillar.name}</span>
                        <span className="v3-capex-pillar-role">{pillar.role}</span>
                      </div>
                      <div className="v3-capex-pillar-right">
                        <span className="v3-capex-weight v3-capex-num">{pillar.weight}% wt</span>
                        <span className="v3-capex-chev" aria-hidden="true">
                          &#9662;
                        </span>
                      </div>
                    </div>
                    <div className="v3-capex-pillar-headline">
                      <span>{pillar.headline}</span>
                      {matchingCount > 0 ? (
                        <span className="v3-capex-pillar-active">
                          {matchingCount} change{matchingCount > 1 ? "s" : ""} selected
                        </span>
                      ) : null}
                    </div>
                  </button>
                  {isOpen ? (
                    <div className="v3-capex-pillar-body">
                      <p className="v3-capex-pillar-summary">{pillar.summary}</p>
                      <div className="v3-capex-subs">
                        {pillar.subs.map((sub) => (
                          <div key={sub.title} className="v3-capex-sub">
                            <span className={clsx("v3-capex-chip", `is-${sub.tone}`)}>
                              {sub.label}
                            </span>
                            <div className="v3-capex-sub-text">
                              <strong>{sub.title}</strong>
                              <span>{sub.detail}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <div className="v3-capex-right-stack">
          <div className="v3-capex-panel">
            <div className="v3-capex-panel-head">
              <h3>What would move the indicators</h3>
              <small>Each change shows the indicator it moves</small>
            </div>
            <div className="v3-capex-sim-actions">
              <button type="button" className="v3-capex-preset" onClick={applyInfraPreset}>
                Show the infrastructure-first changes
              </button>
              <button type="button" className="v3-capex-reset" onClick={clearChanges}>
                Clear changes
              </button>
            </div>
            <div className="v3-capex-levers">
              {CAPEX_POLICY_CHANGES.map((item) => {
                const on = activeChanges.has(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={clsx("v3-capex-lever", on && "is-active")}
                    aria-pressed={on}
                    onClick={() => toggleChange(item.id)}
                  >
                    <span className="v3-capex-check" aria-hidden="true">
                      {on ? "\u2713" : ""}
                    </span>
                    <span className="v3-capex-lever-body">
                      <span className="v3-capex-lever-top">
                        <span className="v3-capex-lever-title">{item.title}</span>
                        <span className="v3-capex-lever-ind">{item.indicators}</span>
                      </span>
                      <span className="v3-capex-lever-meta">{item.detail}</span>
                      <span className="v3-capex-lever-time">Timeline: {item.timeline}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="v3-capex-readout" aria-live="polite">
              {selectedChanges.length === 0 ? (
                <span>
                  Select changes above to see which public indicators they move. Composite score
                  effects will compute automatically once the 50-state CSV is published.
                </span>
              ) : (
                <span>
                  <strong>
                    Illustration ({selectedChanges.length} change
                    {selectedChanges.length > 1 ? "s" : ""} selected):
                  </strong>{" "}
                  Moves indicators{" "}
                  <strong>{selectedChanges.map((item) => item.indicators).join(", ")}</strong>.
                  Score points are withheld until the 50-state rubric is computed. Other states will
                  change policy over the same period.
                  {hasRevenueTradeoff
                    ? " Note: corporate rate changes carry a state revenue trade-off."
                    : ""}
                </span>
              )}
            </div>
          </div>

          <div className="v3-capex-panel">
            <div className="v3-capex-panel-head">
              <h3>Trade-offs Florida chose</h3>
              <small>Context only, not scored as failures</small>
            </div>
            <div className="v3-capex-choices">
              {CAPEX_TRADEOFFS.map((choice) => (
                <div key={choice.title} className="v3-capex-choice">
                  <strong>{choice.title}</strong>
                  <span>{choice.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="v3-capex-panel v3-capex-peer-section" aria-label="Six-state peer comparison">
        <div className="v3-capex-panel-head">
          <h3>Florida and five competitor states</h3>
          <small>Measured public indicators only &middot; Click any column header to sort</small>
        </div>
        <div className="v3-table-scroll">
          <table className="v3-capex-peer-table">
            <thead>
              <tr>
                {PEER_COLUMNS.map((col) => {
                  const isCurrent = sortKey === col.key;
                  return (
                    <th
                      key={col.key}
                      aria-sort={isCurrent ? (sortDesc ? "descending" : "ascending") : "none"}
                    >
                      <button
                        type="button"
                        className={clsx("v3-capex-sort", isCurrent && "is-active")}
                        onClick={() => handleSort(col.key)}
                      >
                        {col.label}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {sortedPeers.map((row) => {
                const rppTone = row.rpp >= 100 ? "bad" : row.rpp <= 94.5 ? "good" : "mid";
                const tfTone = row.tfOverall <= 5 ? "good" : row.tfOverall <= 15 ? "mid" : "warn";
                const footTone =
                  row.footloosePerM >= 1.0 ? "good" : row.footloosePerM >= 0.4 ? "mid" : "warn";
                return (
                  <tr key={row.id} className={clsx(row.isFlorida && "is-fl")}>
                    <td>{row.state}</td>
                    <td className="v3-capex-num v3-capex-bold">{row.projects}</td>
                    <td className="v3-capex-num">{row.perM.toFixed(1)}</td>
                    <td className="v3-capex-num">
                      <span className={clsx("v3-capex-pill", `is-${footTone}`)}>
                        {row.footloose} ({row.footloosePerM.toFixed(2)})
                      </span>
                    </td>
                    <td className="v3-capex-num">
                      <span className={clsx("v3-capex-pill", `is-${tfTone}`)}>
                        #{row.tfOverall} / #{row.tfCorp}
                      </span>
                    </td>
                    <td className="v3-capex-num">
                      <span className={clsx("v3-capex-pill", `is-${rppTone}`)}>
                        {row.rpp.toFixed(1)}
                      </span>
                    </td>
                    <td className="v3-capex-num">{row.gdpLabel}</td>
                    <td className="v3-capex-num">{row.domLabel}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="v3-capex-sector">
          <div className="v3-capex-sector-head">
            <h4>Why project counts alone mislead: sector mix and existing-firm expansion</h4>
            <small>
              Strict window: first announced January 2022 to September 2026 (Floridanomics inventory)
            </small>
          </div>
          <div className="v3-table-scroll">
            <table className="v3-capex-sector-table">
              <thead>
                <tr>
                  <th>Category (Jan. 2022 to Sept. 2026)</th>
                  <th className="is-fl-col">FL</th>
                  <th>NC</th>
                  <th>GA</th>
                  <th>OH*</th>
                  <th>TX</th>
                  <th>LA</th>
                </tr>
              </thead>
              <tbody>
                {CAPEX_SECTOR_ROWS.map((row) => (
                  <tr key={row.label} className={clsx(row.highlight && "is-highlight")}>
                    <td>{row.label}</td>
                    <td className="is-fl-col">{row.values.FL}</td>
                    <td>{row.values.NC}</td>
                    <td>{row.values.GA}</td>
                    <td>{row.values.OH}</td>
                    <td>{row.values.TX}</td>
                    <td>{row.values.LA}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="v3-capex-sector-note">
            <strong>
              North Carolina, not Texas or Louisiana, is the fair benchmark for footloose factory
              projects.
            </strong>{" "}
            Eleven of Louisiana&apos;s 21 projects are Gulf-corridor LNG and chemical plants (plus 4
            energy manufacturing builds, 15 energy-linked projects total), while Louisiana lost
            14,387 residents to other states in 2025 and grew 1.5%. Project counts reflect geology
            and energy infrastructure as much as policy readiness.
          </p>
          <p className="v3-capex-footnote">
            * Strict window counts all {CAPEX_METADATA.inventoryStrictTotal} inventory records with{" "}
            <code>first_announced</code> from January 2022 through September 2026, including 1
            year-only 2022 Ohio Meta data center expansion ({CAPEX_METADATA.inventoryStrictTotalYmOnly}{" "}
            total and Ohio 15 if restricted to <code>YYYY-MM</code> dates; Florida remains 5, tied
            for 17th under either rule). Florida&apos;s 5 records include 2 data center proposals
            (Epic Estates in St. Lucie, $13.5B, and Fort Meade in Polk, $2.84B) that county records
            show pulled or stalled.
          </p>
        </div>
      </section>

      <section className="v3-capex-doctrine" aria-label="Economic development strategy">
        {CAPEX_STRATEGY_TILES.map((tile) => (
          <div key={tile.title} className={clsx("v3-capex-doc-tile", tile.accent && "is-accent")}>
            <span>{tile.kicker}</span>
            <strong>{tile.title}</strong>
            <p>{tile.detail}</p>
          </div>
        ))}
      </section>

      <section className="v3-capex-sources" aria-label="Primary sources and data years">
        <strong>Primary Sources and Data Years: </strong>
        {CAPEX_SOURCES.map((src, index) => (
          <span key={src.label}>
            {index > 0 ? "; " : ""}
            {src.url ? (
              <a href={src.url} target="_blank" rel="noopener noreferrer">
                {src.label}
              </a>
            ) : (
              src.label
            )}{" "}
            ({src.detail})
          </span>
        ))}
        ;{" "}
        <a href={csvHref} target="_blank" rel="noopener noreferrer">
          Floridanomics $1B+ Project Inventory CSV
        </a>{" "}
        (343 rows total; {CAPEX_METADATA.inventoryStrictTotal} first announced Jan. 2022 to Sept.
        2026).
      </section>
    </div>
  );
}
