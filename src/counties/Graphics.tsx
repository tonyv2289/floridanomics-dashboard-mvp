import * as React from "react";
import { boundaries } from "./boundaries";
import { counties, countyUrl, format, shortValue, metrics, order, value, type Key, type County } from "./facts";

import { download } from "./download";

export function CountyMap({ metric, base, selected }: { metric: Key; base: string; selected?: County }) {
  const [hover, setHover] = React.useState<County>();
  const sorted = order(metric);
  const active = hover ?? selected ?? sorted[0];
  const colors = ["#153453", "#235884", "#337ead", "#57a8d6", "#8ad8f6"];
  const available = sorted.filter((c) => value(c, metric) != null);
  const cuts = [0.2, 0.4, 0.6, 0.8].map((p) => value(available[Math.floor((available.length - 1) * p)], metric)!);
  return (
    <div className="cx-map">
      <svg
        viewBox="0 0 500 448"
        role="group"
        aria-label={`Florida counties by ${metrics[metric].label.toLowerCase()}. Select a county for its profile.`}
        onMouseLeave={() => setHover(undefined)}
      >
        <defs>
          <pattern width="48" height="48" id="county-grid" patternUnits="userSpaceOnUse">
            <path d="M0 48V0H48" fill="none" stroke="#1e3247" strokeWidth=".85" />
            <path d="M0 4V0H4M48 44V48H44" fill="none" stroke="#345570" />
          </pattern>
        </defs>
        <rect width="500" height="448" fill="url(#county-grid)" />
        {counties.map((c) => {
          const n = value(c, metric);
          const fill =
            c === active ? "#ff8f3f" : n === null ? "#6a6a6a" : colors[cuts.filter((cut) => n >= cut).length];
          return (
            <a
              href={countyUrl(base, c)}
              key={c.fips}
              tabIndex={-1}
              aria-label={c.name + " County, " + format(metric, n)}
              onMouseEnter={() => setHover(c)}
            >
              <path d={boundaries[c.fips]} stroke="#030b15" strokeWidth="1.2" fill={fill} fillRule="evenodd" />
            </a>
          );
        })}
      </svg>
      <div className="cx-key">
        <span>{metrics[metric].label}</span>
        <a href={countyUrl(base, active)}>{active.name} ↗</a>
        <strong>{shortValue(metric, value(active, metric))}</strong>
        <div>
          Low{" "}
          {colors.map((background) => (
            <i key={background} style={{ background }} />
          ))}{" "}
          High
        </div>
      </div>
    </div>
  );
}

export function Chart({
  title,
  metric,
  points,
  caption,
  filename,
}: {
  title: string;
  metric: Key;
  points: { label: string; n: number | null }[];
  caption: string;
  filename: string;
}) {
  const ref = React.useRef<SVGSVGElement>(null);
  const values = points.map((p) => p.n ?? 0);
  const lo = Math.min(0, ...values),
    hi = Math.max(0, ...values);
  const x = (n: number) => 152 + ((n - lo) / (hi - lo || 1)) * 317;
  const h = 103 + points.length * 37;
  const pct = (n: number) => (100 * (n - lo)) / (hi - lo || 1);
  const save = () => {
    if (!ref.current) return;
    const markup = new XMLSerializer().serializeToString(ref.current);
    download(filename + ".svg", markup, "image/svg+xml;charset=utf-8");
  };
  return (
    <figure className="cx-figure">
      <div className="cx-small-chart">
        <strong>{title}</strong>
        <dl>
          {points.map(({ label, n }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{format(metric, n)}</dd>
              <div aria-hidden="true" className="cx-track">
                <span style={{ left: pct(0) + "%" }} />
                <i
                  style={{
                    left: pct(Math.min(0, n ?? 0)) + "%",
                    width: Math.abs(pct(n ?? 0) - pct(0)) + "%",
                    background: (n ?? 0) < 0 ? "#fb88a3" : "#56c2ff",
                  }}
                />
              </div>
            </div>
          ))}
        </dl>
        <small>Floridanomics / {caption}</small>
      </div>
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 644 ${h}`}
        width="644"
        height={h}
        role="img"
        aria-label={title + ". " + points.map((p) => p.label + " " + format(metric, p.n)).join(", ")}
        fontFamily="Arial, sans-serif"
      >
        <desc>{metrics[metric].note + " Source · " + metrics[metric].url}</desc>
        <rect width="644" height={h} rx="6" fill="#091523" />
        <text x="20" y="31" fontSize="18" fill="#f0f5ff" fontWeight="bold">
          {title}
        </text>
        <path d={`M${x(0)} 47V${h - 50}`} stroke="#6a859d" />
        {points.map(({ label, n }, i) => (
          <g key={label} transform={`translate(0,${64 + i * 37})`}>
            <text x="20" y="5" fontSize="16" fill="#d9e5f3">
              {label}
            </text>
            <rect
              x={Math.min(x(n ?? 0), x(0))}
              width={Math.abs(x(n ?? 0) - x(0))}
              y="-8"
              height="16"
              fill={(n ?? 0) < 0 ? "#fb88a3" : "#56c2ff"}
              rx="2"
            />
            <text x="624" y="5" fontSize="16" fontWeight="bold" fill="#f0f5ff" textAnchor="end">
              {format(metric, n)}
            </text>
          </g>
        ))}
        <text x="20" y={h - 20} fontSize="13" fill="#b2c4da">
          Floridanomics / {caption}
        </text>
      </svg>
      <figcaption>
        <button type="button" onClick={save}>
          Download chart ↓
        </button>
      </figcaption>
    </figure>
  );
}
