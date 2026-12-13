import type { ReactNode } from "react";
import { boundaries } from "../counties/boundaries";
import { locations } from "./chart";
import { REGIONAL_IDENTITIES } from "../atlas/regional-identity";
import { REGION_COUNTIES } from "./geographies";
import { REGIONAL_PROFILES } from "./profiles";
import "../briefing/regional-explorer.css";

const base = import.meta.env.BASE_URL;
const regions = REGIONAL_PROFILES.map((r) => ({
  ...r,
  ...locations[r.id],
  strength: REGIONAL_IDENTITIES[r.id].strengths[0],
  counties: REGION_COUNTIES[r.id],
}));

export function RegionalChart({
  index,
  target,
  disabled,
  children,
}: {
  index: number;
  target: (i: number) => React.DOMAttributes<Element> & { "data-active": boolean; "data-preview"?: boolean };
  disabled?: (id: string) => boolean;
  children?: ReactNode;
}) {
  return (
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
            <g key={r.id} className="regional-counties" data-off={disabled?.(r.id)} {...target(i)}>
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
            <g key={id} className="regional-pin" data-off={disabled?.(id)} {...target(i)}>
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
            disabled={disabled?.(r.id)}
            aria-label={r.label === r.title ? r.title : r.label + ", " + r.title}
            {...target(i)}
            style={{ left: (100 * r.text[0]) / 680 + "%", top: (100 * r.text[1]) / 520 + "%" }}
          >
            {r.label}
            <small>{r.strength}</small>
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}
