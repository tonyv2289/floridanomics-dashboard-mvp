import { useEffect, useRef, useState } from "react";
import economy from "../../public/data/regional-economy.json";
import { RegionalChart } from "../regions/RegionalChart";
import { countyUrl } from "../counties/paths";
import { REGION_COUNTIES } from "../regions/geographies";
import { REGIONAL_PROFILES, regionalPath } from "../regions/profiles";
import { art } from "../regions/chart";

const month = new Date(economy.employmentMonth).toLocaleDateString("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const base = import.meta.env.BASE_URL;
const regions = REGIONAL_PROFILES.map((profile) => ({
  ...profile,
  art: art[`../briefing/landmarks/${profile.id}.webp`],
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
  useEffect(() => {
    if (window.location.hash === "#home-map") explorer.current?.scrollIntoView({ block: "start" });
  }, []);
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
      <RegionalChart index={index} target={target}>
        <a
          className="regional-model"
          href={base + "?view=atlas&region=" + selected.id}
          aria-label={"Explore " + selected.title + " in the 3D atlas"}
        >
          <img key={selected.id} src={selected.art} width="432" height="396" alt="" />
          <span>Explore in 3D ↗</span>
        </a>
      </RegionalChart>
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
