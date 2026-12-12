import * as React from "react";
import { type County, type Key, counties, int, metrics, shortValue, value } from "./facts";
import {
  industryRow,
  isBusiness,
  isSector,
  isSurvey,
  isTax,
  marginText,
  migrationRow,
  residentRow,
  sectorKeys,
  sectors,
  surveyRow,
} from "./overlays";

const groups: { label: string; items: Key[] }[] = [
  { label: "GDP", items: ["gdp"] },
  { label: "Real growth", items: ["realGrowth"] },
  { label: "Income", items: ["income"] },
  { label: "Jobs", items: ["jobs", "growth", "added", "wage", "wageGrowth"] },
  { label: "Unemployment", items: ["unemployment"] },
  { label: "Income flows", items: ["agi", "returns"] },
  { label: "Pay & rent", items: ["burden", "rent", "earnings"] },
  { label: "Industry", items: sectorKeys },
  { label: "Startups", items: ["startups", "applications", "appRate", "appGrowth"] },
  { label: "GDP/person", items: ["gdpResident"] },
];
export function LayerPanel({ metric, onChange }: { metric: Key; onChange: (key: Key) => void }) {
  const group = groups.find((g) => g.items.includes(metric));
  return (
    <React.Fragment>
      <div role="group" aria-label="Map layers">
        {[groups.slice(0, 5), groups.slice(5)].map((row, i) => (
          <div className="cx-layers" key={i}>
            {row.map((g) => (
              <button type="button" key={g.label} aria-pressed={group === g} onClick={() => onChange(g.items[0])}>
                {g.label}
              </button>
            ))}
          </div>
        ))}
      </div>
      {group && group.items.length > 1 && (
        <label className="cx-layer-pick">
          <span>{isSector(metric) ? "Sector" : "Measure"}</span>
          <select
            aria-label={isSector(metric) ? "Industry sector" : "Map measure"}
            value={metric}
            onChange={(e) => onChange(e.target.value as Key)}
          >
            {group.items.map((k) => (
              <option key={k} value={k}>
                {isSector(k) ? sectors[k] : metrics[k].label}
              </option>
            ))}
          </select>
        </label>
      )}
    </React.Fragment>
  );
}

export function LayerDetail({ metric: k, county: c }: { metric: Key; county: County }) {
  const f = c.fips;
  const v = (metric: Key) => shortValue(metric, value(c, metric));
  let cells: [string, string][];
  let note: string;
  if (isTax(k)) {
    const r = migrationRow(f);
    const money = k === "agi";
    const amount = (n: number) => (money ? shortValue("agi", n).replace("+", "") : int(n));
    cells = [
      ["Moved in", amount(money ? r.agiIn : r.returnsIn)],
      ["Moved out", amount(money ? r.agiOut : r.returnsOut)],
      [money ? "Net returns" : "Net AGI", v(money ? "returns" : "agi")],
    ];
    note = "IRS filing address changes. AGI is the adjusted gross income reported by movers.";
  } else if (isSurvey(k)) {
    const s = surveyRow(f);
    cells = [
      ["Annual earnings", v("earnings")],
      ["Monthly rent", v("rent")],
      ["Rent burden", v("burden")],
    ];
    note = `${int(s.burdened)} of ${int(s.renters)} renter households spent 30% or more of income on rent. Earnings and rent are medians. The 90% margin is ${marginText(k, f)}.`;
  } else if (isSector(k)) {
    const row = industryRow(k, f);
    const count = counties.filter((x) => industryRow(k, x.fips) != null).length;
    cells = [
      ["Private jobs", row ? int(row.jobs) : "N/A"],
      ["Florida", shortValue(k, value(null, k))],
      ["U.S. baseline", "1.00×"],
    ];
    note = `${count} of 67 counties reporting. Gray indicates no published figure. 2× means twice the U.S. share of jobs in this industry.`;
  } else if (isBusiness(k)) {
    cells = [
      ["Firms · " + metrics.startups.period, v("startups")],
      ["Filings · " + metrics.applications.period, v("applications")],
      ["Filing growth", v("appGrowth")],
    ];
    note =
      "Startups are first-year employer firms. Applications are a separate measure and may never lead to hiring.";
  } else if (k === "gdpResident") {
    cells = [
      ["GDP", v("gdp")],
      ["Residents", int(residentRow(f).residents)],
      ["Income/person", v("income")],
    ];
    note = "GDP measures local production. Personal income measures what residents receive.";
  } else return null;
  return (
    <div className="cx-layer-detail">
      <dl>
        {cells.map(([label, n]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{n}</dd>
          </div>
        ))}
      </dl>
      <p>
        {note} <a href={metrics[k].url}>{metrics[k].source} ↗</a>
      </p>
    </div>
  );
}
