import { useRef, useState } from "react";
import economy from "../../public/data/regional-economy.json";
import { REGIONAL_IDENTITIES } from "../atlas/regional-identity";
import { boundaries } from "../counties/boundaries";
import { countyUrl } from "../counties/paths";
import { REGION_COUNTIES } from "../regions/geographies";
import { REGIONAL_PROFILES, regionalPath } from "../regions/profiles";
import "./regional-explorer.css";

// Marker coordinates are inside a benchmark county in the county map's own
// coordinate system. Labels use the larger chart frame, including the margins.
type Position = { label: string; pin: [number, number]; text: [number, number] };
const locations: Record<string, Position> = {
  "space-coast": { label: "Space Coast", pin: [422, 189], text: [496, 219] },
  "orlando-osceola": { label: "Orlando", pin: [387, 174], text: [289, 224] },
  "tampa-bay": { label: "Tampa Bay", pin: [325, 222], text: [268, 284] },
  "south-florida": { label: "South Florida", pin: [437, 339], text: [497, 390] },
  northeast: { label: "Northeast", pin: [363, 56], text: [476, 89] },
  "north-central": { label: "North Central", pin: [325, 103], text: [246, 162] },
  panhandle: { label: "Panhandle", pin: [76, 36], text: [137, 22] },
  southwest: { label: "Southwest", pin: [356, 310], text: [309, 362] },
};

const art = import.meta.glob<string>("./landmarks/*.webp", { eager: true, import: "default" });
const month = new Date(economy.employmentMonth).toLocaleDateString("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const base = import.meta.env.BASE_URL;
const regions = REGIONAL_PROFILES.map((profile) => ({
  ...profile,
  ...locations[profile.id],
  strength: REGIONAL_IDENTITIES[profile.id].strengths[0],
  art: art[`./landmarks/${profile.id}.webp`],
  counties: REGION_COUNTIES[profile.id].map(({ fips }) => {
    const row = economy.counties.find((c) => c.fips === fips);
    if (!row) throw Error("Missing regional benchmark " + fips);
    return row;
  }),
}));
const twoDigits = (n: number) => String(n).padStart(2, "0");
const percent = (n: number | null) => (n === null ? "N/A" : (n > 0 ? "+" : "") + n.toFixed(1) + "%");

export function RegionalExplorer() {
  const [index, setIndex] = useState(() => {
    const id = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("region");
    return Math.max(
      0,
      regions.findIndex((r) => r.id === id),
    );
  });
  const explorer = useRef<HTMLElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const selected = regions[index];
  function target(i: number) {
    return {
      "data-active": i === index,
      "data-preview": hover === i && i !== index,
      onPointerEnter: (event: React.PointerEvent) => {
        if (event.pointerType === "mouse") setHover(i);
      },
      onPointerLeave: () => setHover(null),
      onClick: () => {
        choose(i);
        // On a phone the county table can be below the fold after the first tap.
        const section = explorer.current;
        if (
          section &&
          window.matchMedia("(max-width: 930px)").matches &&
          section.getBoundingClientRect().top > 50
        ) {
          section.scrollIntoView({
            block: "start",
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
          });
        }
      },
    };
  }
  function choose(i: number) {
    const next = (i + regions.length) % regions.length;
    setIndex(next);
    const url = new URL(window.location.href);
    url.searchParams.set("region", regions[next].id);
    if (url.protocol !== "file:") window.history.replaceState(window.history.state, "", url);
  }

  return (
    <section
      ref={explorer}
      id="home-map"
      className="regional-explorer"
      aria-label="Explore Florida’s eight regions"
    >
      <div className="regional-chart">
        <svg viewBox="0 0 680 520" aria-hidden="true">
          <defs>
            <pattern id="regional-grid" width="59" height="67" x="33" y="49" patternUnits="userSpaceOnUse">
              <path d="M0 67V0H59" stroke="#213951" fill="none" />
              <path d="M0 4V0H4M55 0H59V4M0 63V67H4M55 67H59V63" stroke="#37546d" fill="none" />
            </pattern>
          </defs>
          <path d="M8 4H672V516H8Z" fill="url(#regional-grid)" opacity=".65" />
          <g transform="translate(639 31)" fill="#89a9c4">
            <text y="-8" fontSize="12" textAnchor="middle">
              N
            </text>
            <path d="M0 -3L7 18L0 13L-7 18Z" />
            <path d="M0 -3V13L7 18Z" fill="#46637e" />
          </g>
          <g transform="translate(14 37)">
            <image className="regional-relief" width="480" height="480" href={base + "relief/florida.webp"} />
            {regions.map((r, i) => (
              <g key={r.id} className="regional-counties" {...target(i)}>
                {r.counties.map((c) => (
                  <path key={c.fips} d={boundaries[c.fips]} fillRule="evenodd" />
                ))}
              </g>
            ))}
          </g>
          {regions.map(({ id, pin, text }, i) => {
            const x = pin[0] + 14,
              y = pin[1] + 37;
            const [tx, ty] = text;
            const end = tx + (tx > x ? -9 : 9);
            const corner = x + (end - x) * 0.6;
            return (
              <g key={id} className="regional-pin" {...target(i)}>
                <path d={`M${x} ${y} L${corner} ${ty} H${end}`} />
                <circle cx={x} cy={y} r="12" className="regional-halo" />
                <circle cx={x} cy={y} r="5.5" className="regional-dot" />
                <circle cx={x} cy={y} r="21" fill="transparent" />
              </g>
            );
          })}
        </svg>
        <div className="regional-labels" role="group" aria-label="Choose a region">
          {regions.map((r, i) => (
            <button
              type="button"
              key={r.id}
              className="regional-label"
              aria-pressed={index === i}
              data-side={r.text[0] > r.pin[0] + 14 ? "right" : "left"}
              aria-controls="regional-brief"
              aria-label={r.label === r.title ? r.title : r.label + ", " + r.title}
              {...target(i)}
              style={{ left: (100 * r.text[0]) / 680 + "%", top: (100 * r.text[1]) / 520 + "%" }}
            >
              {r.label}
              <small>{r.strength}</small>
            </button>
          ))}
        </div>
        <a
          className="regional-model"
          href={base + "?view=atlas&region=" + selected.id}
          aria-label={"Explore " + selected.title + " in the 3D atlas"}
        >
          <img key={selected.id} src={selected.art} width="432" height="396" alt="" />
          <span>Explore in 3D ↗</span>
        </a>
      </div>
      <div className="regional-panel">
        <div className="regional-nav">
          <span>Explore regions</span>
          <span>
            {twoDigits(index + 1)} <span> / {twoDigits(regions.length)}</span>
          </span>
          <button type="button" aria-label="Previous region" onClick={() => choose(index - 1)}>
            ←
          </button>
          <button type="button" aria-label="Next region" onClick={() => choose(index + 1)}>
            →
          </button>
        </div>
        <div id="regional-brief" aria-live="polite" aria-atomic="true">
          <h2>{selected.title}</h2>
          <p className="regional-dek">{selected.description}</p>
          <table>
            <caption>Benchmark {selected.counties.length === 1 ? "county" : "counties"}</caption>
            <thead>
              <tr>
                <th scope="col">County</th>
                <th scope="col">
                  Payroll
                  <br />
                  jobs
                </th>
                <th scope="col">
                  Jobs vs.
                  <br />
                  year ago
                </th>
                <th scope="col">
                  Avg. weekly
                  <br />
                  pay
                </th>
              </tr>
            </thead>
            <tbody>
              {selected.counties.map((c) => {
                const change = c.employmentChangePercent;
                return (
                  <tr key={c.fips}>
                    <th scope="row">
                      <a href={countyUrl(base, c)}>{c.name} ↗</a>
                    </th>
                    <td>{c.jobs.toLocaleString("en-US")}</td>
                    <td className={change == null || change === 0 ? "" : change > 0 ? "tone-good" : "tone-warn"}>
                      {percent(change)}
                    </td>
                    <td>{"$" + c.weeklyWage.toLocaleString("en-US")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="regional-source">
          <a href={economy.sourceUrl}>BLS QCEW ↗</a> · Jobs in {month} · Pay in {economy.period}
        </p>
        <div className="regional-actions">
          <a href={regionalPath(selected.id, base)}>
            Regional profile <span aria-hidden="true">→</span>
          </a>
          <a href={countyUrl(base)}>All 67 counties ↗</a>
        </div>
      </div>
    </section>
  );
}
