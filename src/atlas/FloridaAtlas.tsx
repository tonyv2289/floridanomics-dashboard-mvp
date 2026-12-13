import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ALL_ASSETS, REGIONS, SECTORS, SOURCE_CHECKED, TOUR, nextTourRegion, readAtlasQuery, regionMatches } from "./data";
import type { Sector } from "./data";
import type { AtlasSceneController } from "./scene";
import { REGIONAL_IDENTITIES } from "./regional-identity";
import { REGION_PIECES, regionMapPath } from "./regional-geography";
import "./atlas.css";
import "./regional-scenes.css";
import "./embedded.css";

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
const getReducedMotion = () => window.matchMedia(motionQuery).matches;
const getServerMotion = () => true;

export default function FloridaAtlas({ embedded = false }: { embedded?: boolean }) {
  const [regionId, setRegionId] = useState<string | null>(() => embedded ? null : readAtlasQuery(window.location.search).regionId);
  const [assetId, setAssetId] = useState<string | null>(null);
  const [sector, setSector] = useState<Sector>(() => embedded ? "All sectors" : readAtlasQuery(window.location.search).sector);
  const [paused, setPaused] = useState(false);
  const [flatMap, setFlatMap] = useState(false);
  const [sceneStatus, setSceneStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const reducedMotion = useSyncExternalStore(subscribeMotion, getReducedMotion, getServerMotion);
  const motion = !paused && !reducedMotion;
  const hostRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef(new Map<string, HTMLButtonElement>());
  const controllerRef = useRef<AtlasSceneController | null>(null);
  const selectedRegion = REGIONS.find((region) => region.id === regionId);
  const identity = selectedRegion ? REGIONAL_IDENTITIES[selectedRegion.id] : null;
  const visibleRegions = REGIONS.filter((region) => regionMatches(region, sector));
  const visibleAssets = selectedRegion?.assets.filter((asset) => sector === "All sectors" || asset.sector === sector) ?? [];
  const selectedAsset = visibleAssets.find((asset) => asset.id === assetId) ?? visibleAssets[0];
  const isFlat = flatMap || sceneStatus === "unavailable";

  const selectRegion = useCallback((id: string | null) => {
    setRegionId(id);
    setAssetId(null);
  }, []);
  const selectAsset = useCallback((id: string, asset: string) => {
    setRegionId(id);
    setAssetId(asset);
  }, []);

  useEffect(() => {
    if (embedded) return;
    const originalTitle = document.title;
    document.title = "Regions | Floridanomics";
    return () => { document.title = originalTitle; };
  }, [embedded]);

  useEffect(() => {
    if (embedded) return;
    const url = new URL(window.location.href);
    url.searchParams.set("view", "atlas");
    if (regionId) url.searchParams.set("region", regionId); else url.searchParams.delete("region");
    if (sector !== "All sectors") url.searchParams.set("sector", sector); else url.searchParams.delete("sector");
    window.history.replaceState(null, "", url);
  }, [regionId, sector, embedded]);

  useEffect(() => {
    if (isFlat) return;
    let cancelled = false;
    let engine: AtlasSceneController | undefined;
    import("./scene").then(({ createAtlasScene }) => {
      if (cancelled || !hostRef.current) return;
      try {
        engine = createAtlasScene({ host: hostRef.current, labels: labelsRef.current, onAsset: selectAsset, onFailure: () => setSceneStatus("unavailable") });
        controllerRef.current = engine;
        setSceneStatus("ready");
      } catch {
        setSceneStatus("unavailable");
      }
    }).catch(() => { if (!cancelled) setSceneStatus("unavailable"); });
    return () => { cancelled = true; engine?.dispose(); controllerRef.current = null; };
  }, [isFlat, selectAsset]);

  useEffect(() => {
    controllerRef.current?.update({ regionId, assetId: selectedAsset?.id ?? null, sector, motion });
  }, [regionId, selectedAsset?.id, sector, motion, sceneStatus, flatMap]);

  const changeSector = (value: Sector) => {
    setSector(value);
    if (selectedRegion && !regionMatches(selectedRegion, value)) selectRegion(null);
    setAssetId(null);
  };
  const tour = (direction: 1 | -1) => {
    setSector("All sectors");
    selectRegion(nextTourRegion(regionId, direction));
  };
  const toggleMap = () => {
    if (flatMap) setSceneStatus("loading");
    setFlatMap((value) => !value);
  };

  const Container = embedded ? "section" : "main";
  return (
    <Container className={`atlas${embedded ? " atlas-embedded" : ""}`} id={embedded ? "home-map" : "atlas-main"} aria-label={embedded ? "Explore Florida's regions" : undefined}>
      <div className="atlas-workspace">
        {!embedded && <aside className="atlas-sidebar" aria-label="Atlas navigation">
          <p className="atlas-eyebrow">FLORIDA BRAIN / THE REGIONAL ATLAS</p>
          <h1>Florida’s eight regions<br />{" "}<em>and their economies.</em></h1>
          <p className="atlas-intro">Choose a region for its institutions, employers, projects, and workforce data.</p>
          <div className="atlas-region-label"><span>EXPLORE BY REGION</span><span>08</span></div>
          <nav className="atlas-region-nav" aria-label="Regions">
            <button type="button" className={!regionId ? "is-active" : ""} aria-pressed={!regionId} onClick={() => selectRegion(null)}><span className="atlas-nav-dot" />All of Florida<span className="atlas-nav-count">↗</span></button>
            {REGIONS.map((region, index) => (
              <button type="button" key={region.id} className={regionId === region.id ? "is-active" : ""} disabled={!regionMatches(region, sector)} aria-pressed={regionId === region.id} onClick={() => selectRegion(region.id)}>
                <span className="atlas-nav-number">{String(index + 1).padStart(2, "0")}</span>{region.shortName}<span className="atlas-nav-count">{region.assets.length}</span>
              </button>
            ))}
          </nav>
          <label className="atlas-mobile-select">Choose a region
            <select value={regionId ?? ""} onChange={(event) => selectRegion(event.target.value || null)}>
              <option value="">All of Florida</option>
              {visibleRegions.map((region) => <option key={region.id} value={region.id}>{region.name}</option>)}
            </select>
          </label>
          <div className="atlas-sidebar-bottom"><span>28.1° N · 83.5° W</span><p>Employers, ports, and research sites in each region.</p></div>
        </aside>}

        <section className="atlas-map-section" aria-label="Interactive Florida regional map">
          <div className="atlas-map-caption"><span><i />{selectedRegion ? selectedRegion.name.toUpperCase() : "ALL OF FLORIDA"}</span><span>{isFlat ? "2D MAP" : selectedRegion ? "REGION IN FOCUS" : "ALL EIGHT REGIONS"}</span></div>
          <div className="atlas-map-host" ref={hostRef} style={isFlat ? { display: "none" } : undefined}>
            {sceneStatus === "loading" ? <div className="atlas-map-loading" role="status">
              <img src={import.meta.env.BASE_URL + "relief/florida.webp"} width="960" height="960" alt="" />
              <span>Loading the 3D atlas…</span>
            </div> : null}
            {REGIONS.map((region, index) => <button type="button" key={region.id} ref={(element) => { if (element) labelsRef.current.set(region.id, element); else labelsRef.current.delete(region.id); }} className={`atlas-marker marker-${region.id}${regionId === region.id ? " is-selected" : ""}`} style={{ visibility: "hidden" }} onClick={() => selectRegion(region.id)} aria-label={`Explore ${region.name}`}><span className="atlas-marker-index">{String(index + 1).padStart(2, "0")}</span><span className="atlas-marker-text">{region.shortName}</span></button>)}
          </div>
          {isFlat ? <div className="atlas-flat-map">
            <svg viewBox="0 0 450 440" role="img" aria-labelledby="flat-map-title"><title id="flat-map-title">Florida divided into eight illustrative regions. Choose a region using the buttons below or the region menu.</title>
              {REGION_PIECES.map((piece, index) => <g key={piece.id} opacity={regionMatches(REGIONS[index], sector) ? 1 : 0.3}>
                <path d={regionMapPath(piece)} fill={regionId === piece.id ? "#c98650" : `#${REGIONAL_IDENTITIES[piece.id].ground.toString(16)}`} stroke="#e8dbc0" strokeWidth={regionId === piece.id ? 2.4 : 1} fillRule="evenodd" />
                <g transform={`translate(${(piece.center[0] + 6) * 40},${(piece.center[1] + 5) * 40})`}><circle r="10" fill="#0a1824" /><text textAnchor="middle" y="4" fill="#f4ddc6" fontSize="11">{index + 1}</text></g>
              </g>)}
            </svg>
            <div className="atlas-flat-regions">{visibleRegions.map((region) => <button type="button" key={region.id} aria-pressed={regionId === region.id} onClick={() => selectRegion(region.id)}>{REGIONS.indexOf(region) + 1}. {region.shortName}</button>)}</div>
          </div> : null}
          <div className="atlas-map-tools">
            <button type="button" aria-label="Zoom in" disabled={isFlat || sceneStatus !== "ready"} onClick={() => controllerRef.current?.zoom(1)}>+</button>
            <button type="button" aria-label="Zoom out" disabled={isFlat || sceneStatus !== "ready"} onClick={() => controllerRef.current?.zoom(-1)}>−</button>
            <button type="button" aria-label="Reset camera" disabled={isFlat || sceneStatus !== "ready"} onClick={() => controllerRef.current?.reset()}>↺</button>
          </div>
          <div className="atlas-map-bottom">
            <div className="atlas-journey-controls" aria-label="Explore the regional chapters">
              {selectedRegion ? <button type="button" onClick={() => selectRegion(null)}>↙ Whole Florida</button> : <span>FLORIDA · EIGHT REGIONS</span>}
              <button type="button" onClick={() => tour(1)}>{selectedRegion ? "Next region →" : "Start the tour →"}</button>
            </div>
            <p>{sceneStatus === "unavailable" ? "3D is unavailable on this device. All profiles work in 2D." : isFlat ? "Regional boundaries are illustrative · Choose a region to explore" : selectedRegion ? "Drag to orbit · Select a landmark for its profile" : "Select a region to lift it out · Regional boundaries are illustrative"}</p>
            <div>
              <button type="button" aria-pressed={!motion} disabled={reducedMotion || isFlat} onClick={() => setPaused((value) => !value)}>{reducedMotion ? "Reduced motion" : motion ? "Ⅱ Pause motion" : "▷ Resume motion"}</button>
              <button type="button" aria-pressed={isFlat} onClick={toggleMap} disabled={sceneStatus === "unavailable"}>{sceneStatus === "unavailable" ? "2D fallback" : isFlat ? "3D view" : "2D view"}</button>
            </div>
          </div>
        </section>

        {!embedded && <aside className="atlas-detail" aria-label="Region and source-backed profiles">
          <div className="atlas-detail-scroll">
            <p className="atlas-eyebrow">{identity ? identity.title : "ALL OF FLORIDA"}</p>
            <div aria-live="polite" aria-atomic="true" className="atlas-detail-heading">
              <h2>{selectedRegion ? selectedRegion.headline : <>Florida’s economy<br />on one map.</>}</h2>
              <p>{selectedRegion ? selectedRegion.description : "Explore launch facilities, research campuses, working ports, and specialized employers. Each region has a source-linked profile and county jobs and wage benchmarks."}</p>
            </div>
            {identity ? <div className="atlas-strengths" aria-label="Regional strengths">{identity.strengths.map((strength) => <span key={strength}>{strength}</span>)}</div> : null}
            {selectedRegion ? <>
              <a className="atlas-full-profile" href={`${import.meta.env.BASE_URL}regions/${selectedRegion.id}/`}>Employers, projects, jobs & wages →</a>
              <div className="atlas-detail-label"><span>PLACES TO KNOW</span><span>{String(visibleAssets.length).padStart(2, "0")}</span></div>
              <div className="atlas-asset-list" aria-label="Choose an anchor profile">
                {visibleAssets.map((asset) => <button type="button" key={asset.id} aria-pressed={selectedAsset?.id === asset.id} onClick={() => setAssetId(asset.id)}><span>{asset.name}<small>{asset.kind}</small></span><span aria-hidden="true">↗</span></button>)}
              </div>
              {selectedAsset ? <article className="atlas-profile" aria-live="polite">
                <span className="atlas-sector-tag">{selectedAsset.sector}</span>
                <h3>{selectedAsset.name}</h3>
                <p>{selectedAsset.summary}</p>
                <a href={selectedAsset.source} target="_blank" rel="noopener noreferrer">Read the primary source <span aria-hidden="true">↗</span></a>
                <small>{selectedAsset.sourceName}</small>
              </article> : <p>No matching assets in this region. Choose another sector.</p>}
              <button className="atlas-back" type="button" onClick={() => selectRegion(null)}>← Back to the whole state</button>
            </> : <>
              <div className="atlas-stats"><div><strong>08</strong><span>regional views</span></div><div><strong>{ALL_ASSETS.length}</strong><span>curated anchors</span></div></div>
              <div className="atlas-start"><span className="atlas-eyebrow">START EXPLORING</span><h3>Florida in eight regions.</h3><p>See the employers and institutions behind each region's economy.</p><button type="button" onClick={() => { setSector("All sectors"); selectRegion(TOUR[0].id); }}>Explore the eight regions <span aria-hidden="true">↗</span></button></div>
              <p className="atlas-source-note">Regions are drawn by hand from public sources, and every site on the map links to its source.</p>
            </>}
          </div>
          <div className="atlas-detail-foot"><i />PUBLIC SOURCES · CURATED REGIONAL PROFILES</div>
        </aside>}
      </div>

      {embedded ? <div className="home-map-selection" aria-live="polite">
        <div><strong>{selectedRegion?.name ?? "Florida’s eight regions."}</strong><p>{selectedRegion?.headline ?? "Choose a region on the map, or use the region selector."}</p></div>
        <label><span className="v3-visually-hidden">Select a region</span><select value={regionId ?? ""} onChange={(event) => selectRegion(event.target.value || null)}><option value="">Whole Florida</option>{REGIONS.map((region) => <option key={region.id} value={region.id}>{region.shortName}</option>)}</select></label>
        <a href={selectedRegion ? `${import.meta.env.BASE_URL}regions/${selectedRegion.id}/` : `${import.meta.env.BASE_URL}?view=atlas`}>{selectedRegion ? "Read the regional profile →" : "Explore all regions →"}</a>
      </div> : null}

      {!embedded && <><section className="atlas-filter-bar" aria-label="Filter regional anchors by sector">
        <span className="atlas-eyebrow">FOLLOW A SECTOR</span>
        <div className="atlas-sector-filters">{SECTORS.map((value) => <button key={value} type="button" aria-pressed={sector === value} onClick={() => changeSector(value)}>{value}</button>)}</div>
        <span className="atlas-filter-count" role="status">{visibleRegions.length} / 8 regions</span>
      </section>

      <section className="atlas-tour" aria-label="Eight-region guided tour">
        <div className="atlas-tour-intro"><span className="atlas-eyebrow">THE EIGHT REGIONS</span><p>Choose a region.</p></div>
        {TOUR.map((region, index) => <button type="button" className={regionId === region.id ? "is-active" : ""} key={region.id} onClick={() => { setSector("All sectors"); selectRegion(region.id); }} aria-pressed={regionId === region.id}><span className="atlas-tour-number">0{index + 1}</span><span><strong>{region.shortName}</strong><small>{REGIONAL_IDENTITIES[region.id].strengths.slice(0, 2).join(" + ")}</small></span><span className="atlas-tour-arrow" aria-hidden="true">↗</span></button>)}
        <div className="atlas-tour-controls"><button type="button" aria-label="Previous tour region" onClick={() => tour(-1)}>←</button><button type="button" aria-label="Next tour region" onClick={() => tour(1)}>→</button></div>
      </section>
      <footer className="atlas-footer"><span>FLORIDA BRAIN <span className="atlas-footer-divider">/</span> FLORIDANOMICS REGIONAL ATLAS</span><details><summary>Sources & map notes</summary><p>Sources checked {SOURCE_CHECKED}. This is a curated starting set, not an exhaustive inventory or ranking. Each profile links to its public primary source. Regional pieces partition the project’s existing Florida coastline using nearest-anchor cells. These are illustrative editorial dividers, not county boundaries or official regional designations. Miniatures sit within their regional pieces and enlarge with them; their placement and scale illustrate regional strengths, not the exact locations or designs of specific buildings. Motion is illustrative, never live telemetry. No private CRM or relationship data is included.</p></details></footer></>}
    </Container>
  );
}
