import { useMemo, useState } from "react";
import {
  ECOSYSTEM_ASSETS,
  ECOSYSTEM_CORRIDORS,
  ECOSYSTEM_DOMAIN_LABELS,
  ECOSYSTEM_ENTITIES,
  ECOSYSTEM_META,
  ECOSYSTEM_REGIONS,
  type EcosystemAssetStatus,
  type EcosystemRegionId,
} from "./florida-ecosystem";

type EcosystemSubView = "assets" | "institutions" | "corridors";

const STATUS_LABELS: Record<EcosystemAssetStatus, string> = {
  operating: "Operating",
  under_construction: "Under construction",
  planned: "Planned",
};

export function EcosystemTab() {
  const [selectedRegion, setSelectedRegion] = useState<EcosystemRegionId | "all">("all");
  const [subView, setSubView] = useState<EcosystemSubView>("assets");
  const [statusFilter, setStatusFilter] = useState<EcosystemAssetStatus | "all">("all");
  const [assetCategoryFilter, setAssetCategoryFilter] = useState<string>("all");
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [entityCategoryFilter, setEntityCategoryFilter] = useState<string>("all");
  const [query, setQuery] = useState<string>("");

  const regionById = useMemo(
    () => new Map(ECOSYSTEM_REGIONS.map((r) => [r.id, r])),
    [],
  );

  const entityById = useMemo(
    () => new Map(ECOSYSTEM_ENTITIES.map((e) => [e.id, e])),
    [],
  );

  const activeRegion = selectedRegion === "all" ? null : regionById.get(selectedRegion) ?? null;

  const assetCategories = useMemo(
    () => Array.from(new Set(ECOSYSTEM_ASSETS.map((a) => a.categoryLabel))).sort(),
    [],
  );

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
      if (assetCategoryFilter !== "all" && asset.categoryLabel !== assetCategoryFilter) return false;
      if (q) {
        const reg = regionById.get(asset.regionId);
        const hay = `${asset.name} ${asset.categoryLabel} ${asset.whyCritical} ${reg?.name ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedRegion, statusFilter, assetCategoryFilter, q, regionById]);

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
          <p className="v3-eco-eyebrow">EIGHT REGIONS &middot; ONE OPERATING SYSTEM</p>
          <h2 className="v3-eco-h1">
            Florida has the physical assets.{" "}
            <span className="v3-eco-sun">Statewide alignment is the multiplier.</span>
          </h2>
          <p className="v3-eco-lead">{ECOSYSTEM_META.thesis}</p>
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
            <span>Regions Mapped</span>
            <strong className="v3-eco-good">{ECOSYSTEM_REGIONS.length}</strong>
            <p>Panhandle and Jacksonville through South Florida</p>
          </article>
          <article className="v3-eco-kpi">
            <span>Alignment Corridors</span>
            <strong>{ECOSYSTEM_CORRIDORS.length}</strong>
            <p>Cross-regional defense, power, chip, and biotech links</p>
          </article>
        </div>
      </section>

      <section className="v3-eco-regions" aria-label="Filter by Florida region">
        <div className="v3-eco-region-pills" role="tablist" aria-label="Florida regions">
          <button
            type="button"
            role="tab"
            aria-selected={selectedRegion === "all"}
            className={selectedRegion === "all" ? "v3-eco-pill is-active" : "v3-eco-pill"}
            onClick={() => setSelectedRegion("all")}
          >
            All Florida <em>{ECOSYSTEM_ASSETS.length} assets</em>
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
                Open regional labor &amp; economic profile &rarr;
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
              Critical Infrastructure ({filteredAssets.length})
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
                placeholder="Search megasites, MW, ports, labs, cities..."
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
                  onChange={(event) => setAssetCategoryFilter(event.target.value)}
                >
                  <option value="all">All asset types</option>
                  {assetCategories.map((cat) => (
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
          <div className="v3-eco-grid">
            {filteredAssets.length === 0 ? (
              <p className="v3-eco-empty">No critical assets match the current filter. Clear search or choose All Florida.</p>
            ) : (
              filteredAssets.map((asset) => {
                const reg = regionById.get(asset.regionId);
                return (
                  <article key={asset.id} className="v3-eco-card">
                    <div className="v3-eco-card-top">
                      <span className={`v3-eco-status is-${asset.status}`}>
                        {STATUS_LABELS[asset.status]}
                      </span>
                      <span className="v3-eco-cat">{asset.categoryLabel}</span>
                    </div>
                    <h3>{asset.name}</h3>
                    <p className="v3-eco-body">{asset.whyCritical}</p>
                    <div className="v3-eco-card-foot">
                      <span className="v3-eco-region-tag">{reg?.shortName ?? asset.regionId}</span>
                      {reg ? (
                        <a href={toBase(reg.regionHref)} className="v3-eco-inline-link">
                          Region data &rarr;
                        </a>
                      ) : null}
                    </div>
                  </article>
                );
              })
            )}
          </div>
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
                          {reg.shortName} profile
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
                </article>
              ))
            )}
          </div>
        ) : null}
      </section>
    </div>
  );
}
