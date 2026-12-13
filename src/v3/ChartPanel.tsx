import clsx from "clsx";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  type AnyMetric,
  formatDateLabel,
  chartSeries,
  deltaTone,
  formatDelta,
  formatMetricValue,
  yearAgoLabel,
  yearAgoMonth,
} from "../lib/dashboard";
import { formatDisplayedValue } from "./format";
import { TOOLTIP_ITEM_STYLE, TOOLTIP_LABEL_STYLE, TOOLTIP_STYLE } from "./constants";
import { Frame } from "./primitives";

/**
 * The single Recharts consumer, isolated in its own module so that importing the
 * shared primitives (EvidenceGrid, TabNav, etc.) on the Brief landing does not pull
 * the chart library. Chart tabs lazy-load this; the landing never ships Recharts.
 */
export function ChartPanel({
  metric,
  title,
  note,
  accent = "sun",
}: {
  metric: AnyMetric;
  title: string;
  note: string;
  accent?: "sun" | "teal";
}) {
  const lineColor = accent === "sun" ? "#ff8f3f" : "#56c2ff";
  const annual = metric.id === "realGsp" || metric.id === "population";
  const period = formatDateLabel(metric.latest.date, annual ? {year: "numeric"} : {month: "long", year: "numeric"});
  const series = chartSeries(metric);
  const sinceMonth = yearAgoMonth(metric.latest.date, metric.deltas.oneYear);
  const ariaLabel = `${title}: ${metric.label}. Latest ${formatMetricValue(
    metric,
    metric.latest.value,
  )}, ${sinceMonth ? `change since ${sinceMonth}` : "one year change"} ${formatDelta(metric, metric.deltas.oneYear)}.`;

  return (
    <Frame label={title}>
      <div className="v3-panel-head">
        <div>
          <h1 className="v3-trend-name">{metric.label}</h1>
          <p>{period} · {metric.source === "Census_via_FRED" ? "Census via FRED" : metric.source}</p>
        </div>
        <div className="v3-panel-number">
          <strong>{formatMetricValue(metric, metric.latest.value)}</strong>
          <span className={clsx(`tone-${deltaTone(metric, metric.deltas.oneYear)}`)}>
            {yearAgoLabel(metric.latest.date, metric.deltas.oneYear)} {formatDelta(metric, metric.deltas.oneYear)}
          </span>
        </div>
      </div>

      <div className="v3-chart" role="img" aria-label={ariaLabel}>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart accessibilityLayer data={series} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.14)" />
            <XAxis dataKey="label" minTickGap={24} tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} tickFormatter={(value) => formatDisplayedValue(metric, Number(value))} />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelStyle={TOOLTIP_LABEL_STYLE}
              itemStyle={TOOLTIP_ITEM_STYLE}
              cursor={{ stroke: "rgba(255, 143, 63, 0.32)", strokeDasharray: "4 4" }}
              formatter={(value) => [formatDisplayedValue(metric, Number(value)), metric.label]}
            />
            <Line type="monotone" dataKey="value" stroke={lineColor} strokeWidth={3} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Visually hidden data table: makes the trend readable by assistive tech. The wrapper does the
          hiding, because a table ignores width and overflow and would widen the page on a phone. */}
      <div className="v3-visually-hidden">
      <table>
        <caption>{title} trend data</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            <th scope="col">{metric.label}</th>
          </tr>
        </thead>
        <tbody>
          {series.map((point) => (
            <tr key={point.label}>
              <td>{point.label}</td>
              <td>{formatDisplayedValue(metric, Number(point.value))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>

      <p className="v3-note">{note}</p>
    </Frame>
  );
}
