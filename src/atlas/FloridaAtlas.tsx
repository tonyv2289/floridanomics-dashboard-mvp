import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { REGIONS, SECTORS, SOURCE_CHECKED, readAtlasQuery, regionMatches } from "./data";
import type { Sector } from "./data";
import type { AtlasSceneController } from "./scene";
import { REGIONAL_IDENTITIES } from "./regional-identity";
import { REGIONAL_PROFILES, regionalPath } from "../regions/profiles";
import { REGION_COUNTIES } from "../regions/geographies";
import { locations, art } from "../regions/chart";
import { RegionalChart } from "../regions/RegionalChart";
import { boundaries } from "../counties/boundaries";
import "./atlas.css";
import "./regional-scenes.css";

const base = import.meta.env.BASE_URL;
const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
const getReducedMotion = () => window.matchMedia(motionQuery).matches;
const getServerMotion = () => true;
const number = (n: number) => String(n).padStart(2, "0");
const miniature = (id: string) => art[`../briefing/landmarks/${id}.webp`];
const alphabet = "ABC";
const icons = {
  layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  reset: "M3 10a9 9 0 1 1 1 7M3 4v6h6",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  pause: "M9 5v14M15 5v14",
  play: "M6 4l13 8-13 8z",
  orbit: "M6 8C-2 10 1 17 12 17s14-7 6-9M9 14l3 3-3 3M7 10a5 5 0 0 1 10 0",
  arrow: "M4 12h16m-6-6 6 6-6 6",
};
function Icon({ id }: { id: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={id === "pause" ? 3 : 1.7}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[id]} />
    </svg>
  );
}

function Locator({ id }: { id: string }) {
  const [x, y] = locations[id].pin;
  return (
    <svg className="atlas-locator" viewBox="0 0 480 480" aria-hidden="true">
      <image width="480" height="480" href={base + "relief/florida.webp"} />
      {REGION_COUNTIES[id].map((c) => (
        <path key={c.fips} d={boundaries[c.fips]} fill="#ff984f" />
      ))}
      <circle cx={x} cy={y} r="32" fill="#ff943644" stroke="#ffab72" strokeWidth="5" />
      <circle cx={x} cy={y} r="16" fill="#ff8f3f" stroke="#fff0dd" strokeWidth="6" />
    </svg>
  );
}

export default function FloridaAtlas() {
  const [start] = useState(() => readAtlasQuery(window.location.search));
  const [regionId, setRegionId] = useState(start.regionId);
  const [sector, setSector] = useState(start.sector);
  const [assetId, setAssetId] = useState(() => new URLSearchParams(window.location.search).get("site"));
  const [paused, setPaused] = useState(false);
  const [flat, setFlat] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const reduced = useSyncExternalStore(subscribeMotion, getReducedMotion, getServerMotion);
  const motion = !paused && !reduced;
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef(new Map<string, HTMLButtonElement>());
  const controller = useRef<AtlasSceneController | null>(null);
  const top = useRef<HTMLElement>(null);
  const region = REGIONS.find((r) => r.id === regionId);
  const profile = REGIONAL_PROFILES.find((r) => r.id === regionId);
  const matches = REGIONS.filter((r) => regionMatches(r, sector));
  const assets = (region ? [region] : matches)
    .flatMap((r) => r.assets)
    .filter((a) => sector === "All sectors" || a.sector === sector);
  const site = region ? (assets.find((a) => a.id === assetId) ?? assets[0]) : undefined;
  const siteId = site?.id ?? null;
  const isFlat = flat || status === "unavailable";
  const loaded = !isFlat && status === "ready";
  const initial = useRef({ regionId, assetId: siteId, sector, motion });
  const choose = useCallback((id: string | null, site: string | null = null) => {
    setRegionId(id);
    setAssetId(site);
  }, []);
  const advance = (direction: number) => {
    const i = matches.findIndex((r) => r.id === regionId);
    choose(
      matches[
        i < 0 ? (direction > 0 ? 0 : matches.length - 1) : (i + direction + matches.length) % matches.length
      ].id,
    );
  };
  function visit(id: string) {
    choose(id);
    if (top.current && top.current.getBoundingClientRect().top < -50)
      top.current.scrollIntoView({ block: "start", behavior: reduced ? "instant" : "smooth" });
  }
  const filter = (s: Sector) => {
    setSector(s);
    setAssetId(null);
    if (region && !regionMatches(region, s)) choose(null);
  };
  useEffect(() => {
    const original = document.title;
    document.title = (region ? region.name + " | " : "") + "Regional Atlas | Floridanomics";
    return () => {
      document.title = original;
    };
  }, [region]);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.protocol === "file:") return;
    url.searchParams.set("view", "atlas");
    for (const [key, value] of [
      ["region", regionId],
      ["sector", sector === "All sectors" ? null : sector],
      ["site", siteId === assetId ? siteId : null],
    ] as const) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(window.history.state, "", url);
  }, [regionId, sector, assetId, siteId]);
  useEffect(() => {
    initial.current = { regionId, assetId: siteId, sector, motion };
    controller.current?.update(initial.current);
  }, [regionId, siteId, sector, motion]);
  useEffect(() => {
    if (isFlat) return;
    let cancelled = false;
    const fail = () => {
      if (!cancelled) setStatus("unavailable");
    };
    import("./scene")
      .then(({ createAtlasScene }) => {
        if (cancelled || !host.current) return;
        controller.current = createAtlasScene({
          host: host.current,
          labels: labels.current,
          onAsset: choose,
          onFailure: fail,
          initial: initial.current,
        });
        setStatus("ready");
      })
      .catch(fail);
    return () => {
      cancelled = true;
      controller.current?.dispose();
      controller.current = null;
    };
  }, [isFlat, choose]);
  const bind = (id: string) => (el: HTMLButtonElement | null) => {
    if (el) labels.current.set(id, el);
    else labels.current.delete(id);
  };
  const back = base + "?view=briefing" + (region ? "&region=" + region.id : "") + "#home-map";
  const turnDisabled = !!region && matches.length === 1;
  return (
    <main className="atlas" ref={top} id="atlas-main">
      <header className="atlas-toolbar">
        <h1>
          <Icon id="layers" /> Regional atlas
        </h1>
        <a className="atlas-return" href={back}>
          ← Briefing
        </a>
        <div className="atlas-mode" role="group" aria-label="Map view">
          <button
            type="button"
            aria-pressed={!isFlat}
            disabled={status === "unavailable"}
            onClick={() => {
              if (isFlat) {
                setStatus("loading");
                setFlat(false);
              }
            }}
          >
            3D
          </button>
          <button type="button" aria-pressed={isFlat} onClick={() => setFlat(true)}>
            2D
          </button>
        </div>
        <select aria-label="Filter by sector" value={sector} onChange={(e) => filter(e.target.value as Sector)}>
          {SECTORS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </header>
      <div className="atlas-layout">
        <section className="atlas-stage" aria-label="Explore Florida">
          {isFlat ? (
            <div className="atlas-flat">
              <RegionalChart
                index={REGIONAL_PROFILES.findIndex((r) => r.id === regionId)}
                disabled={(id) => !matches.some((r) => r.id === id)}
                target={(i) => {
                  const id = REGIONAL_PROFILES[i].id;
                  return {
                    "data-active": regionId === id,
                    onClick: () => {
                      if (matches.some((r) => r.id === id)) choose(id);
                    },
                  };
                }}
              >
                {region ? (
                  <div className="regional-model">
                    <img width="432" height="396" src={miniature(region.id)} alt="" />
                  </div>
                ) : null}
              </RegionalChart>
              {status === "unavailable" ? (
                <p role="status">3D is unavailable on this device. Explore all eight regions in 2D.</p>
              ) : null}
            </div>
          ) : (
            <>
              <div className="atlas-view" data-focus={!!region} ref={host}>
                {!loaded ? (
                  <div className="atlas-poster" role="status">
                    <img src={region ? miniature(region.id) : base + "relief/florida.webp"} alt="" />
                    <span>Opening the 3D atlas…</span>
                  </div>
                ) : null}
                {region
                  ? assets.map((a) => (
                      <button
                        type="button"
                        className="atlas-hotspot"
                        ref={bind(a.id)}
                        key={a.id}
                        style={{ visibility: "hidden" }}
                        aria-pressed={a.id === siteId}
                        aria-label={"Show " + a.name}
                        title={a.name}
                        onClick={() => setAssetId(a.id)}
                      >
                        <span>{alphabet[region.assets.indexOf(a)]}</span>
                      </button>
                    ))
                  : matches.map((r) => (
                      <button
                        type="button"
                        className="atlas-map-label"
                        ref={bind(r.id)}
                        key={r.id}
                        style={{ visibility: "hidden" }}
                        data-id={r.id}
                        onClick={() => choose(r.id)}
                      >
                        {locations[r.id].label}
                      </button>
                    ))}
              </div>
              {region ? (
                <button
                  className="atlas-context"
                  type="button"
                  onClick={() => choose(null)}
                  aria-label="See all of Florida"
                >
                  <Locator id={region.id} />
                </button>
              ) : null}
              <div className="atlas-tools">
                <button
                  type="button"
                  aria-label={reduced ? "Reduced motion" : motion ? "Pause motion" : "Resume motion"}
                  aria-pressed={!motion}
                  className="atlas-motion"
                  disabled={reduced || !loaded}
                  onClick={() => setPaused(!paused)}
                >
                  <Icon id={motion ? "pause" : "play"} />
                </button>
                <span>
                  <Icon id="orbit" /> Drag to rotate
                </span>
                <button
                  type="button"
                  disabled={!loaded}
                  aria-label="Zoom out"
                  onClick={() => controller.current?.zoom(-1)}
                >
                  <Icon id="minus" />
                </button>
                <button
                  type="button"
                  disabled={!loaded}
                  aria-label="Zoom in"
                  onClick={() => controller.current?.zoom(1)}
                >
                  <Icon id="plus" />
                </button>
                <button
                  type="button"
                  disabled={!loaded}
                  aria-label="Reset camera"
                  onClick={() => controller.current?.reset()}
                >
                  <Icon id="reset" />
                </button>
              </div>
            </>
          )}
        </section>
        <section id="regional-brief" className="atlas-read" aria-label="Regional profile">
          <div className="atlas-index">
            {region ? (
              <button className="atlas-home" type="button" onClick={() => choose(null)}>
                ← All Florida
              </button>
            ) : (
              <span className="atlas-caption">State overview</span>
            )}
            <span className="atlas-number">
              {region
                ? number(REGIONS.indexOf(region) + 1) + " / 08"
                : matches.length + (matches.length === 1 ? " region" : " regions")}
            </span>
            <button
              className="atlas-prev"
              type="button"
              aria-label="Previous region"
              disabled={turnDisabled}
              onClick={() => advance(-1)}
            >
              <Icon id="arrow" />
            </button>
            <button type="button" aria-label="Next region" disabled={turnDisabled} onClick={() => advance(1)}>
              <Icon id="arrow" />
            </button>
          </div>
          {region && profile ? (
            <>
              <div aria-live="polite">
                <h2>{profile.title}</h2>
                <p>{profile.description}</p>
              </div>
              <h3 className="atlas-caption">Places to know</h3>
              <div className="atlas-places">
                {assets.map((a) => (
                  <div key={a.id} className="atlas-place">
                    <button
                      type="button"
                      aria-expanded={a.id === siteId}
                      aria-disabled={a.id === siteId}
                      onClick={() => setAssetId(a.id)}
                    >
                      <span>{alphabet[region.assets.indexOf(a)]}</span>
                      {a.name}
                      <Icon id="arrow" />
                    </button>
                    {a.id === siteId ? (
                      <div aria-live="polite">
                        <p>{a.summary}</p>
                        <a href={a.source} rel="noopener noreferrer" target="_blank">
                          {a.sourceName} ↗
                        </a>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
              <div className="atlas-links">
                <a className="atlas-go" href={regionalPath(region.id, base)}>
                  Regional profile <Icon id="arrow" />
                </a>
                <a href={back}>Jobs &amp; wages ↗</a>
              </div>
            </>
          ) : (
            <>
              <h2>Florida’s regional economies</h2>
              <p>
                {matches.length === 1 ? (
                  "One region matches this sector. Select its name to explore."
                ) : (
                  <>
                    Explore {assets.length} sites across {matches.length} regions. Select a name on the map or
                    start a guided tour.
                  </>
                )}
              </p>
              <div className="atlas-directory">
                {matches.map((r) => (
                  <button type="button" key={r.id} onClick={() => visit(r.id)}>
                    <strong>{locations[r.id].label}</strong>
                    <small>{REGIONAL_IDENTITIES[r.id].strengths[0]}</small>
                  </button>
                ))}
              </div>
              <button type="button" className="atlas-go" onClick={() => visit(matches[0].id)}>
                {matches.length === 1 ? "Explore region" : "Start the tour"}
                <Icon id="arrow" />
              </button>
            </>
          )}
        </section>
      </div>
      <nav className="atlas-gallery" aria-label="Browse regions">
        {REGIONS.map((r) => (
          <button
            key={r.id}
            className="atlas-pick"
            type="button"
            data-id={r.id}
            aria-pressed={regionId === r.id}
            disabled={!matches.includes(r)}
            onClick={() => visit(r.id)}
          >
            <img width="432" height="396" src={miniature(r.id)} alt="" />
            {locations[r.id].label}
          </button>
        ))}
      </nav>
      <footer className="atlas-notes">
        <span>
          {matches.length} of 8 regions · {sector}
        </span>
        <details>
          <summary>Sources &amp; map notes</summary>
          <p>
            Site sources checked {SOURCE_CHECKED}. The 3D map groups sites into eight illustrative regions.
            Locations, models, scale, and motion are illustrative. The 2D map and the small Florida locator
            highlight benchmark counties. Each regional profile links to jobs, pay, research, and project sources.
          </p>
        </details>
      </footer>
    </main>
  );
}
