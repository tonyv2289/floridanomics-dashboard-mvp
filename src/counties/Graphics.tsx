import * as React from "react";
import { boundaries } from "./boundaries";
import { counties, countyUrl, format, shortValue, metrics, order, value, type Key, type County } from "./facts";

import { download } from "./download";

import { LayerPanel, LayerDetail } from "./LayerPanel";
import { isOverlay, isSector, isTax, sectors } from "./overlays";

const blues = ["#1e4262", "#25618c", "#3487b9", "#5cb7d8", "#99eceb"];
const growing = counties.filter((c) => value(c, "realGrowth")! > 0).length;
export function CountyMap({
  metric,
  base,
  selected,
  onChange,
}: {
  metric: Key;
  base: string;
  selected?: County;
  onChange: (metric: Key) => void;
}) {
  const [hover, setHover] = React.useState<County>();
  const sorted = order(metric);
  const active = hover ?? selected ?? sorted[0];
  const growth = metric === "realGrowth";
  const output = metric === "gdp";
  const available = sorted.filter((c) => value(c, metric) != null);
  const ranked = [0.2, 0.4, 0.6, 0.8].map(
    (p) => value(available[Math.floor((available.length - 1) * p)], metric)!,
  );
  const signed = ["#be5879", "#ee9aac", "#246791", "#53b8ce", "#9dece8"];
  const scale = () => {
    if (output)
      return {
        cuts: [1e9, 5e9, 25e9, 1e11],
        legend: ["< $1B", "$1–5B", "$5–25B", "$25–100B", "$100B+"],
        colors: blues,
      };
    if (growth)
      return {
        cuts: [0, 2, 4, 6],
        legend: ["< 0%", "0–2%", "2–4%", "4–6%", "6%+"],
        colors: ["#d97d94", ...blues.slice(1)],
      };
    if (isSector(metric))
      return { cuts: [0.5, 1, 1.5, 2], legend: ["< 0.5×", "0.5–1×", "1–1.5×", "1.5–2×", "2×+"], colors: blues };
    if (metric === "agi")
      return {
        cuts: [-1e8, 0, 1e8, 5e8],
        legend: ["< −$100M", "−$100M", "$0", "$100M", "$500M+"],
        colors: signed,
      };
    if (metric === "returns")
      return { cuts: [-1000, 0, 1000, 5000], legend: ["< −1K", "−1K", "0", "1K", "5K+"], colors: signed };
    if (metric === "appGrowth")
      return { cuts: [-10, 0, 10, 20], legend: ["< −10%", "−10%", "0%", "10%", "20%+"], colors: signed };
    if (metric === "burden")
      return {
        cuts: [40, 50, 60, 70],
        legend: ["< 40%", "40–50%", "50–60%", "60–70%", "70%+"],
        colors: ["#285578", "#4086aa", "#84bbca", "#f1ae79", "#e77963"],
      };
    if (metric === "gdpResident")
      return {
        cuts: [30000, 50000, 75000, 100000],
        legend: ["< $30K", "$30–50K", "$50–75K", "$75–100K", "$100K+"],
        colors: blues,
      };
    return { cuts: ranked, legend: ["Low", "", "", "", "High"], colors: blues };
  };
  const { colors, cuts, legend } = scale();
  const caption = output
    ? "Current dollars"
    : growth
      ? "Inflation adjusted"
      : metric === "unemployment"
        ? "Unadjusted"
        : isSector(metric)
          ? "vs. U.S. job share"
          : isTax(metric)
            ? "In minus out"
            : metrics[metric].source;
  const link = (c: County) => countyUrl(base, c) + (output ? "" : "?metric=" + metric);
  return (
    <section id="county-map" className="cx-map" aria-label="County map">
      <LayerPanel metric={metric} onChange={onChange} />
      <div className="cx-plot">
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
            const fill = n === null ? "#4a4e56" : colors[cuts.filter((cut) => n >= cut).length];
            return (
              <a
                href={link(c)}
                key={c.fips}
                tabIndex={-1}
                aria-label={c.name + " County, " + format(metric, n)}
                onMouseEnter={() => setHover(c)}
              >
                <path d={boundaries[c.fips]} stroke="#030b15" strokeWidth="1.2" fill={fill} fillRule="evenodd" />
              </a>
            );
          })}
          <path d={boundaries[active.fips]} fill="none" pointerEvents="none" stroke="#ff8f3f" strokeWidth="3.8" />
        </svg>
        <div className="cx-key">
          <span>
            {isSector(metric) ? sectors[metric] : metrics[metric].label} · {metrics[metric].period}
          </span>
          <a href={link(active)}>{active.name} ↗</a>
          <strong>{shortValue(metric, value(active, metric))}</strong>
          <span>{caption}</span>
        </div>
      </div>
      <div
        className="cx-scale"
        aria-label={
          cuts !== ranked ? "Color ranges start at the labeled thresholds" : "Five groups by county rank"
        }
      >
        {legend.map((label, i) => (
          <span key={i}>
            <i style={{ background: colors[i] }} />
            {label}
          </span>
        ))}
      </div>
      {isOverlay(metric) ? (
        <LayerDetail metric={metric} county={active} />
      ) : (
        <p className="cx-map-note">
          {output || growth ? (
            <>
              <b>
                {growing} of {counties.length}
              </b>{" "}
              counties grew after inflation in {metrics.gdp.period}. <a href={metrics.gdp.url}>BEA ↗</a>
            </>
          ) : (
            <>
              {metrics[metric].label} · {metrics[metric].period} ·{" "}
              <a href={metrics[metric].url}>{metrics[metric].source} ↗</a>
            </>
          )}
        </p>
      )}
    </section>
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
              <dd>{shortValue(metric, n)}</dd>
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
        <text
          x="20"
          y="31"
          fontSize={Math.min(18, Math.floor(1060 / title.length))}
          fill="#f0f5ff"
          fontWeight="bold"
        >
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
              {shortValue(metric, n)}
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
