import clsx from "clsx";
import { formatDateLabel } from "../lib/dashboard";
import type { StructuralRealitySection } from "../types/dashboard";
import { Frame, HowToRead } from "./primitives";

export function StructuralRealityPanel({ section }: { section: StructuralRealitySection }) {
  return (
    <Frame label={section.eyebrow}>
      <div className="v3-panel-head">
        <div>
          <h2>{section.headline}</h2>
          <p>{section.summary}</p>
        </div>
        <div className="v3-policy-review-meta">
          <span>Verified federal and state benchmarks</span>
          <strong>6 metrics · 6 states</strong>
          <small>Reviewed {formatDateLabel(section.reviewedAt)}</small>
        </div>
      </div>

      <HowToRead>
        {section.interpretation.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </HowToRead>

      <div className="v3-structural-grid">
        {section.metrics.map((metric) => (
          <article key={metric.id} className="v3-structural-card">
            <div className="v3-structural-card-head">
              <span>{metric.label}</span>
              <small>{metric.period}</small>
            </div>
            <strong className={clsx(`tone-${metric.tone}`)}>{metric.value}</strong>
            <p>{metric.context}</p>
            <a href={metric.source.url} target="_blank" rel="noreferrer">
              {metric.source.label}
            </a>
          </article>
        ))}
      </div>

      <div className="v3-structural-table-wrap">
        <div className="v3-structural-table-head">
          <h3>{section.peerTable.caption}</h3>
          <p>{section.peerTable.note}</p>
        </div>
        <div className="v3-table-scroll">
          <table className="v3-structural-table">
            <thead>
              <tr>
                <th>State</th>
                <th>2024 PCPI (BEA)</th>
                <th>2025 Real GDP</th>
                <th>Domestic Migration (2024-25)</th>
                <th>2024 RPP (U.S. = 100)</th>
                <th>State PIT / CIT</th>
              </tr>
            </thead>
            <tbody>
              {section.peerTable.rows.map((row) => (
                <tr key={row.state} className={row.isFlorida ? "is-florida" : undefined}>
                  <th scope="row">{row.state}</th>
                  <td>{row.pcpi2024}</td>
                  <td>{row.realGdp2025}</td>
                  <td>{row.domesticMigration2025}</td>
                  <td>{row.rpp2024}</td>
                  <td>{row.taxProfile}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Frame>
  );
}
