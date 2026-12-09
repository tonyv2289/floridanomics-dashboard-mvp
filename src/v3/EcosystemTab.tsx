import { useEffect, useMemo, useState } from "react";
import { FloridaAssetsMap } from "./FloridaAssetsMap";
import {
  ECOSYSTEM_ASSET_CATEGORIES,
  ECOSYSTEM_ASSETS,
  ECOSYSTEM_CORRIDORS,
  ECOSYSTEM_DOMAIN_LABELS,
  ECOSYSTEM_ENTITIES,
  ECOSYSTEM_META,
  ECOSYSTEM_REGIONS,
  type EcosystemAssetCategory,
  type EcosystemAssetStatus,
  type EcosystemRegionId,
} from "./florida-ecosystem";
import { readSearchParam } from "./url";

type EcosystemSubView = "assets" | "institutions" | "corridors";
type SiteSpecFilter = "all" | "megasite" | "highPower" | "rail" | "portAccess" | "fastPermit";

const STATUS_LABELS: Record<EcosystemAssetStatus, string> = {
  operating: "Operating",
  under_construction: "Under construction",
  planned: "Planned",
};

const SPEC_FILTERS: Array<{ id: SiteSpecFilter; label: string }> = [
  { id: "all", label: "All assets" },
  { id: "megasite", label: "Shovel-ready megasites" },
  { id: "highPower", label: "High-voltage / 100+ MW" },
  { id: "rail", label: "Class I rail" },
  { id: "portAccess", label: "Deepwater port" },
  { id: "fastPermit", label: "Fast permitting" },
];

const VALID_REGIONS = new Set<string>(ECOSYSTEM_REGIONS.map((r) => r.id));

function readInitialRegion(): EcosystemRegionId | "all" {
  const param = readSearchParam("ecoRegion");
  if (param && VALID_REGIONS.has(param)) return param as EcosystemRegionId;
  return "all";
}

function readInitialView(): EcosystemSubView {
  const param = readSearchParam("ecoView");
  if (param === "assets" || param === "institutions" || param === "corridors") return param;
  return "assets";
}

export function EcosystemTab() {
  const [selectedRegion, setSelectedRegion] = useState<EcosystemRegionId | "all">(readInitialRegion);
  const [subView, setSubView] = useState<EcosystemSubView>(readInitialView);
  const [statusFilter, setStatusFilter] = useState<EcosystemAssetStatus | "all">("all");
  const [assetCategoryFilter, setAssetCategoryFilter] = useState<EcosystemAssetCategory | "all">("all");
  const [specFilter, setSpecFilter] = useState<SiteSpecFilter>("all");
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [entityCategoryFilter, setEntityCategoryFilter] = useState<string>("all");
  const [query, setQuery] = useState<string>("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (selectedRegion === "all") url.searchParams.delete("ecoRegion");
    else url.searchParams.set("ecoRegion", selectedRegion);
    if (subView === "assets") url.searchParams.delete("ecoView");
    else url.searchParams.set("ecoView", subView);
    window.history.replaceState({}, "", url);
  }, [selectedRegion, subView]);

  const regionById = useMemo(
    () => new Map(ECOSYSTEM_REGIONS.map((r) => [r.id, r])),
    [],
  );

  const entityById = useMemo(
    () => new Map(ECOSYSTEM_ENTITIES.map((e) => [e.id, e])),
    [],
  );

  const activeRegion = selectedRegion === "all" ? null : regionById.get(selectedRegion) ?? null;

  const entityCategories = useMemo(
    () => Array.from(new Set(ECOSYSTEM_ENTITIES.map((e) => e.categoryLabel))).sort(),
    [],
  );

  const domainOptions = useMemo(
    () => Object.entries(ECOSYSTEM_DOMAIN_LABELS).sort((a, b) => a[1].localeCompare(b[1])),
    [],
  );

  const q = query.trim().toLowerCase();

  const filteredAssets = useMemo(() => {
    return ECOSYSTEM_ASSETS.filter((asset) => {
      if (selectedRegion !== "all" && asset.regionId !== selectedRegion) return false;
      if (statusFilter !== "all" && asset.status !== statusFilter) return false;
      if (assetCategoryFilter !== "all" && asset.category !== assetCategoryFilter) return false;
      if (specFilter !== "all" && !asset.siteSpecs?.[specFilter]) return false;
      if (q) {
        const reg = regionById.get(asset.regionId);
        const specText = asset.siteSpecs
          ? `${asset.siteSpecs.acres ?? ""} ${asset.siteSpecs.powerLabel ?? ""} ${asset.siteSpecs.permitDays ?? ""}`
          : "";
        const hay = `${asset.name} ${asset.category} ${asset.whyCritical} ${specText} ${reg?.name ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedRegion, statusFilter, assetCategoryFilter, specFilter, q, regionById]);

  const filteredEntities = useMemo(() => {
    return ECOSYSTEM_ENTITIES.filter((entity) => {
      if (selectedRegion !== "all" && entity.regionId !== selectedRegion) return false;
      if (domainFilter !== "all" && !entity.domains.includes(domainFilter)) return false;
      if (entityCategoryFilter !== "all" && entity.categoryLabel !== entityCategoryFilter) return false;
      if (q) {
        const reg = regionById.get(entity.regionId);
        const doms = entity.domains.map((d) => ECOSYSTEM_DOMAIN_LABELS[d] ?? d).join(" ");
        const hay = `${entity.name} ${entity.geography} ${entity.categoryLabel} ${entity.publicSummary} ${doms} ${reg?.name ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedRegion, domainFilter, entityCategoryFilter, q, regionById]);

  const filteredCorridors = useMemo(() => {
    return ECOSYSTEM_CORRIDORS.filter((corridor) => {
      if (selectedRegion !== "all") {
        const touchesRegion = corridor.nodeIds.some(
          (nid) => entityById.get(nid)?.regionId === selectedRegion,
        );
        if (!touchesRegion) return false;
      }
      if (domainFilter !== "all" && !corridor.domains.includes(domainFilter)) return false;
      if (q) {
        const nodes = corridor.nodeIds.map((nid) => entityById.get(nid)?.name ?? nid).join(" ");
        const hay = `${corridor.title} ${corridor.theGap} ${corridor.ifAlignedUpside} ${corridor.economicPrize} ${nodes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedRegion, domainFilter, q, entityById]);

  const operatingCount = ECOSYSTEM_ASSETS.filter((a) => a.status === "operating").length;
  const buildingCount = ECOSYSTEM_ASSETS.filter((a) => a.status === "under_construction").length;
  const plannedCount = ECOSYSTEM_ASSETS.filter((a) => a.status === "planned").length;

  const base = import.meta.env.BASE_URL || "/";
  const toBase = (rel: string) => `${base}${rel.replace(/^\//, "")}`;

  const jumpToEntity = (entityName: string) => {
    setSelectedRegion("all");
    setDomainFilter("all");
    setEntityCategoryFilter("all");
    setQuery(entityName);
    setSubView("institutions");
  };

  return (
    <div className="v3-eco-root">
      <div className="v3-eco-masthead">
        <div className="v3-eco-meta">
          <span>FLORIDA CRITICAL ASSETS &amp; ECOSYSTEM</span>
          <span className="v3-eco-dot" aria-hidden="true" />
          <span>UPDATED {ECOSYSTEM_META.updatedOn}</span>
          <span className="v3-eco-dot" aria-hidden="true" />
          <span>V{ECOSYSTEM_META.version} PUBLIC INVENTORY</span>
        </div>
        <p className="v3-eco-disclosure">{ECOSYSTEM_META.disclosure}</p>
      </div>

      <section className="v3-eco-hero" aria-label="Florida Ecosystem and Critical Infrastructure overview">
        <div className="v3-eco-hero-copy">
          <p className="v3-eco-eyebrow">EIGHT CANONICAL REGIONS &middot; ONE OPERATING SYSTEM</p>
          <h2 className="v3-eco-h1">
            Florida has the physical assets.{" "}
            <span className="v3-eco-sun">Statewide alignment is the multiplier.</span>
          </h2>
          <p className="v3-eco-lead">{ECOSYSTEM_META.thesis}</p>
          <div className="v3-eco-hero-links">
            <a className="v3-eco-region-link" href={toBase("?view=dashboard&tab=capex")}>
              Compare CapEx readiness vs. 5 peer states &rarr;
            </a>
            <a className="v3-eco-secondary-link" href={toBase("?view=dashboard&tab=policy#edr-revenues")}>
              Open 26-year EDR revenue model &rarr;
            </a>
          </div>
        </div>

        <div className="v3-eco-kpis" aria-label="Statewide inventory totals">
          <article className="v3-eco-kpi">
            <span>Critical Assets</span>
            <strong className="v3-eco-sun">{ECOSYSTEM_ASSETS.length}</strong>
            <p>
              {operatingCount} operating &middot; {buildingCount} building &middot; {plannedCount} planned
            </p>
          </article>
          <article className="v3-eco-kpi">
            <span>Anchor Institutions</span>
            <strong className="v3-eco-teal">{ECOSYSTEM_ENTITIES.length}</strong>
            <p>Universities, ports, utilities, labs, capital, and EDOs</p>
          </article>
          <article className="v3-eco-kpi">
            <span>Canonical Regions</span>
            <strong className="v3-eco-good">{ECOSYSTEM_REGIONS.length}</strong>
            <p>Aligned 1-to-1 with regional labor profiles</p>
          </article>
          <article className="v3-eco-kpi">
            <span>Alignment Corridors</span>
            <strong>{ECOSYSTEM_CORRIDORS.length}</strong>
            <p>Cross-regional defense, power, chip, and biotech links</p>
          </article>
        </div>
      </section>

      <section className="v3-eco-regions" aria-label="Filter by Florida region">
        <p className="v3-eco-pill-legend">
          Filter by region <span>(counts show critical assets / anchor institutions)</span>
        </p>
        <div className="v3-eco-region-pills" role="tablist" aria-label="Florida regions">
          <button
            type="button"
            role="tab"
            aria-selected={selectedRegion === "all"}
            className={selectedRegion === "all" ? "v3-eco-pill is-active" : "v3-eco-pill"}
            onClick={() => setSelectedRegion("all")}
          >
            All Florida <em>{ECOSYSTEM_ASSETS.length} / {ECOSYSTEM_ENTITIES.length}</em>
          </button>
          {ECOSYSTEM_REGIONS.map((region) => (
            <button
              key={region.id}
              type="button"
              role="tab"
              aria-selected={selectedRegion === region.id}
              className={selectedRegion === region.id ? "v3-eco-pill is-active" : "v3-eco-pill"}
              onClick={() => setSelectedRegion(region.id)}
            >
              {region.shortName} <em>{region.assetCount} / {region.entityCount}</em>
            </button>
          ))}
        </div>

        {activeRegion ? (
          <div className="v3-eco-region-brief">
            <div className="v3-eco-region-brief-head">
              <div>
                <p className="v3-eco-kicker">{activeRegion.countiesOrMetros}</p>
                <h3>{activeRegion.name}</h3>
              </div>
              <a className="v3-eco-region-link" href={toBase(activeRegion.regionHref)}>
                Open {activeRegion.shortName} labor &amp; economic profile &rarr;
              </a>
            </div>
            <div className="v3-eco-region-cols">
              <div>
                <span>Regional Strength</span>
                <p>{activeRegion.regionalStrength}</p>
              </div>
              <div>
                <span>Alignment Gap</span>
                <p>{activeRegion.alignmentGap}</p>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <section className="v3-eco-workspace" aria-label="Interactive ecosystem and critical assets explorer">
        <div className="v3-eco-toolbar">
          <div className="v3-eco-subtabs" role="tablist" aria-label="Inventory view">
            <button
              type="button"
              role="tab"
              aria-selected={subView === "assets"}
              className={subView === "assets" ? "v3-eco-subtab is-active" : "v3-eco-subtab"}
              onClick={() => setSubView("assets")}
            >
              Critical Infrastructure Map &amp; List ({filteredAssets.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subView === "institutions"}
              className={subView === "institutions" ? "v3-eco-subtab is-active" : "v3-eco-subtab"}
              onClick={() => setSubView("institutions")}
            >
              Institutions &amp; Partners ({filteredEntities.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subView === "corridors"}
              className={subView === "corridors" ? "v3-eco-subtab is-active" : "v3-eco-subtab"}
              onClick={() => setSubView("corridors")}
            >
              Alignment Corridors ({filteredCorridors.length})
            </button>
          </div>

          <div className="v3-eco-controls">
            <label className="v3-eco-search">
              <span className="v3-visually-hidden">Search Florida assets and institutions</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search assets, cities, MW..."
              />
            </label>

            {subView === "assets" ? (
              <>
                <select
                  aria-label="Filter by asset status"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as EcosystemAssetStatus | "all")}
                >
                  <option value="all">All statuses</option>
                  <option value="operating">Operating ({operatingCount})</option>
                  <option value="under_construction">Under construction ({buildingCount})</option>
                  <option value="planned">Planned ({plannedCount})</option>
                </select>
                <select
                  aria-label="Filter by asset category"
                  value={assetCategoryFilter}
                  onChange={(event) => setAssetCategoryFilter(event.target.value as EcosystemAssetCategory | "all")}
                >
                  <option value="all">All 7 categories</option>
                  {ECOSYSTEM_ASSET_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </>
            ) : null}

            {subView === "institutions" ? (
              <>
                <select
                  aria-label="Filter by strategic domain"
                  value={domainFilter}
                  onChange={(event) => setDomainFilter(event.target.value)}
                >
                  <option value="all">All domains</option>
                  {domainOptions.map(([id, label]) => (
                    <option key={id} value={id}>{label}</option>
                  ))}
                </select>
                <select
                  aria-label="Filter by institution type"
                  value={entityCategoryFilter}
                  onChange={(event) => setEntityCategoryFilter(event.target.value)}
                >
                  <option value="all">All organization types</option>
                  {entityCategories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </>
            ) : null}

            {subView === "corridors" ? (
              <select
                aria-label="Filter corridors by domain"
                value={domainFilter}
                onChange={(event) => setDomainFilter(event.target.value)}
              >
                <option value="all">All domains</option>
                {domainOptions.map(([id, label]) => (
                  <option key={id} value={id}>{label}</option>
                ))}
              </select>
            ) : null}
          </div>
        </div>

        {subView === "assets" ? (
          <>
            <div className="v3-eco-spec-bar" aria-label="Site-selector infrastructure filters">
              <span>Site-selector filters:</span>
              {SPEC_FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={specFilter === item.id ? "v3-eco-spec-btn is-active" : "v3-eco-spec-btn"}
                  onClick={() => setSpecFilter(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <FloridaAssetsMap
              assets={filteredAssets}
              selectedAssetId={selectedAssetId}
              onSelectAsset={setSelectedAssetId}
              regionById={regionById}
              toBase={toBase}
            />

            <div className="v3-eco-grid">
              {filteredAssets.length === 0 ? (
                <p className="v3-eco-empty">No critical assets match the current filter. Clear search or choose All assets.</p>
              ) : (
                filteredAssets.map((asset) => {
                  const reg = regionById.get(asset.regionId);
                  const isSelected = selectedAssetId === asset.id;
                  return (
                    <article
                      key={asset.id}
                      className={isSelected ? "v3-eco-card is-highlighted" : "v3-eco-card"}
                    >
                      <div className="v3-eco-card-top">
                        <span className={`v3-eco-status is-${asset.status}`}>
                          {STATUS_LABELS[asset.status]}
                        </span>
                        <span className="v3-eco-cat">{asset.category}</span>
                      </div>
                      <h3>
                        <button
                          type="button"
                          className="v3-eco-card-title-btn"
                          onClick={() => setSelectedAssetId(asset.id)}
                        >
                          {asset.name}
                        </button>
                      </h3>
                      <p className="v3-eco-body">{asset.whyCritical}</p>
                      {asset.siteSpecs ? (
                        <div className="v3-eco-spec-chips">
                          {asset.siteSpecs.acres ? <span>{asset.siteSpecs.acres}</span> : null}
                          {asset.siteSpecs.powerLabel ? <span>{asset.siteSpecs.powerLabel}</span> : null}
                          {asset.siteSpecs.permitDays ? <span>{asset.siteSpecs.permitDays}</span> : null}
                          {asset.siteSpecs.rail ? <span>Class I Rail</span> : null}
                          {asset.siteSpecs.portAccess ? <span>Port Access</span> : null}
                        </div>
                      ) : null}
                      <div className="v3-eco-card-foot">
                        <a
                          href={asset.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="v3-eco-inline-link"
                        >
                          {asset.sourceLabel} &#8599;
                        </a>
                        {reg ? (
                          <a href={toBase(reg.regionHref)} className="v3-eco-muted-link">
                            {reg.shortName} &rarr;
                          </a>
                        ) : null}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </>
        ) : null}

        {subView === "institutions" ? (
          <div className="v3-eco-grid">
            {filteredEntities.length === 0 ? (
              <p className="v3-eco-empty">No institutions match the current filter. Clear search or switch domains.</p>
            ) : (
              filteredEntities.map((entity) => {
                const reg = regionById.get(entity.regionId);
                return (
                  <article key={entity.id} className="v3-eco-card">
                    <div className="v3-eco-card-top">
                      <span className="v3-eco-region-tag">{reg?.shortName ?? entity.regionId}</span>
                      <span className="v3-eco-cat">{entity.categoryLabel}</span>
                    </div>
                    <h3>{entity.name}</h3>
                    <p className="v3-eco-geo">{entity.geography}</p>
                    <p className="v3-eco-body">{entity.publicSummary}</p>
                    <div className="v3-eco-domains">
                      {entity.domains.map((dom) => (
                        <span key={dom} className="v3-eco-dom-chip">
                          {ECOSYSTEM_DOMAIN_LABELS[dom] ?? dom}
                        </span>
                      ))}
                    </div>
                    <div className="v3-eco-card-foot">
                      <a
                        href={entity.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="v3-eco-inline-link"
                      >
                        Official site &#8599;
                      </a>
                      {reg ? (
                        <a href={toBase(reg.regionHref)} className="v3-eco-muted-link">
                          {reg.shortName} profile &rarr;
                        </a>
                      ) : null}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        ) : null}

        {subView === "corridors" ? (
          <div className="v3-eco-grid v3-eco-corridors-grid">
            {filteredCorridors.length === 0 ? (
              <p className="v3-eco-empty">No statewide alignment corridors match the current filter.</p>
            ) : (
              filteredCorridors.map((corridor) => (
                <article key={corridor.id} className="v3-eco-card v3-eco-corridor-card">
                  <div className="v3-eco-card-top">
                    <span className="v3-eco-cat">{corridor.nodeIds.length} connected anchors</span>
                    <div className="v3-eco-domains">
                      {corridor.domains.slice(0, 3).map((dom) => (
                        <span key={dom} className="v3-eco-dom-chip">
                          {ECOSYSTEM_DOMAIN_LABELS[dom] ?? dom}
                        </span>
                      ))}
                    </div>
                  </div>
                  <h3>{corridor.title}</h3>
                  <div className="v3-eco-corridor-rows">
                    <div>
                      <span>Fragmentation Gap</span>
                      <p>{corridor.theGap}</p>
                    </div>
                    <div>
                      <span>If Aligned</span>
                      <p>{corridor.ifAlignedUpside}</p>
                    </div>
                    <div>
                      <span>CapEx &amp; Federal Opportunity</span>
                      <p>{corridor.economicPrize}</p>
                    </div>
                  </div>
                  <div className="v3-eco-anchor-links" aria-label="Connected institutions">
                    <span>Explore connected anchors:</span>
                    <div>
                      {corridor.nodeIds.map((nid) => {
                        const ent = entityById.get(nid);
                        if (!ent) return null;
                        return (
                          <button
                            key={nid}
                            type="button"
                            className="v3-eco-anchor-chip"
                            onClick={() => jumpToEntity(ent.name)}
                          >
                            {ent.name.split(" (")[0]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        ) : null}
      </section>
    </div>
  );
}
