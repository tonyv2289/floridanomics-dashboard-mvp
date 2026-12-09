import { geoAlbersUsa, geoPath } from "d3-geo";
import type { Feature, MultiPolygon, Polygon } from "geojson";
import { useMemo } from "react";
import floridaGeo from "../data/florida.geo.json";
import type { EcosystemAsset, EcosystemAssetStatus, EcosystemRegion } from "./florida-ecosystem";

const MAP_W = 540;
const MAP_H = 440;

const STATUS_COLOR: Record<EcosystemAssetStatus, string> = {
  operating: "#3ee8b0",
  under_construction: "#ff8f3f",
  planned: "#56c2ff",
};

const STATUS_LABEL: Record<EcosystemAssetStatus, string> = {
  operating: "Operating",
  under_construction: "Under construction",
  planned: "Planned",
};

interface FloridaAssetsMapProps {
  assets: EcosystemAsset[];
  selectedAssetId: string | null;
  onSelectAsset: (assetId: string) => void;
  regionById: Map<string, EcosystemRegion>;
  toBase: (rel: string) => string;
}

export function FloridaAssetsMap({
  assets,
  selectedAssetId,
  onSelectAsset,
  regionById,
  toBase,
}: FloridaAssetsMapProps) {
  const { pathD, projected } = useMemo(() => {
    const feature = floridaGeo as unknown as Feature<Polygon | MultiPolygon>;
    const projection = geoAlbersUsa().fitExtent(
      [
        [24, 20],
        [MAP_W - 24, MAP_H - 20],
      ],
      feature,
    );
    const generator = geoPath(projection);
    const d = generator(feature) ?? "";
    const pts = assets
      .map((asset) => {
        const xy = projection([asset.lon, asset.lat]);
        if (!xy) return null;
        return { asset, x: xy[0], y: xy[1] };
      })
      .filter((item): item is { asset: EcosystemAsset; x: number; y: number } => item !== null);
    return { pathD: d, projected: pts };
  }, [assets]);

  const activeAsset = useMemo(
    () => assets.find((a) => a.id === selectedAssetId) ?? assets[0] ?? null,
    [assets, selectedAssetId],
  );

  const activeRegion = activeAsset ? regionById.get(activeAsset.regionId) ?? null : null;

  return (
    <div className="v3-eco-map-shell" aria-label="Interactive Florida critical infrastructure map">
      <div className="v3-eco-map-canvas">
        <div className="v3-eco-map-legend">
          <span>
            <i className="is-operating" aria-hidden="true" /> Operating
          </span>
          <span>
            <i className="is-under_construction" aria-hidden="true" /> Under construction
          </span>
          <span>
            <i className="is-planned" aria-hidden="true" /> Planned
          </span>
          <small>{assets.length} mapped</small>
        </div>

        <svg
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          className="v3-eco-map-svg"
          role="img"
          aria-label={`Interactive map plotting ${assets.length} Florida critical infrastructure assets`}
        >
          <path
            d={pathD}
            fill="#0b1730"
            stroke="#36507a"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />

          {projected.map(({ asset, x, y }) => {
            const isSelected = activeAsset?.id === asset.id;
            const fill = STATUS_COLOR[asset.status];
            return (
              <g
                key={asset.id}
                className={isSelected ? "v3-eco-pin is-selected" : "v3-eco-pin"}
                transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}
                onClick={() => onSelectAsset(asset.id)}
                role="button"
                tabIndex={0}
                aria-label={`${asset.name} (${STATUS_LABEL[asset.status]})`}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelectAsset(asset.id);
                  }
                }}
              >
                {isSelected ? (
                  <circle r={13} fill={fill} fillOpacity={0.22} stroke={fill} strokeWidth={1.4} />
                ) : null}
                <circle
                  r={isSelected ? 6.5 : 4.8}
                  fill={fill}
                  stroke="#02060d"
                  strokeWidth={1.5}
                />
                <title>{`${asset.name} | ${asset.category} (${STATUS_LABEL[asset.status]})`}</title>
              </g>
            );
          })}
        </svg>
      </div>

      <aside className="v3-eco-map-inspector" aria-live="polite">
        <p className="v3-eco-kicker">Selected Map Asset (Click any pin)</p>
        {activeAsset ? (
          <>
            <div className="v3-eco-card-top">
              <span className={`v3-eco-status is-${activeAsset.status}`}>
                {STATUS_LABEL[activeAsset.status]}
              </span>
              <span className="v3-eco-cat">{activeAsset.category}</span>
            </div>
            <h3>{activeAsset.name}</h3>
            <p className="v3-eco-body">{activeAsset.whyCritical}</p>

            {activeAsset.siteSpecs ? (
              <div className="v3-eco-spec-chips">
                {activeAsset.siteSpecs.acres ? <span>{activeAsset.siteSpecs.acres}</span> : null}
                {activeAsset.siteSpecs.powerLabel ? <span>{activeAsset.siteSpecs.powerLabel}</span> : null}
                {activeAsset.siteSpecs.permitDays ? <span>{activeAsset.siteSpecs.permitDays}</span> : null}
                {activeAsset.siteSpecs.rail ? <span>Class I Rail</span> : null}
                {activeAsset.siteSpecs.portAccess ? <span>Port Access</span> : null}
              </div>
            ) : null}

            <div className="v3-eco-map-meta">
              <a
                href={activeAsset.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="v3-eco-inline-link"
              >
                Source: {activeAsset.sourceLabel} &#8599;
              </a>
              <small>Verified {activeAsset.asOf}</small>
            </div>

            {activeRegion ? (
              <div className="v3-eco-card-foot">
                <span className="v3-eco-region-tag">{activeRegion.name}</span>
                <a href={toBase(activeRegion.regionHref)} className="v3-eco-inline-link">
                  Open {activeRegion.shortName} profile &rarr;
                </a>
              </div>
            ) : null}
          </>
        ) : (
          <p className="v3-eco-body">No assets match the current filters. Reset a filter to explore the statewide map.</p>
        )}
      </aside>
    </div>
  );
}
