import { SectionLead } from "./SectionLead";
import type { DashboardDataset } from "../types/dashboard";
import { EDR_YTD } from "./edr-revenue-model";
import { EdrRevenueModel } from "./EdrRevenueModel";
import { PolicyMemo } from "./PolicyMemo";
import { Frame, TerminalSourceList } from "./primitives";

export function PolicyTab({ dataset }: { dataset: DashboardDataset }) {
  return (
    <>
      <SectionLead
        section="State revenue"
        period={EDR_YTD.period}
        title={
          <>
            Florida collected <em>${EDR_YTD.overageNetGR} million</em> above forecast
          </>
        }
        landmark="northeast"
      >
        Net general revenue ran {EDR_YTD.overagePct}% ahead of the August forecast. Corporate income tax accounted
        for ${EDR_YTD.citOverage} million of the difference and sales tax for ${EDR_YTD.salesOverage} million.{" "}
        <a href={EDR_YTD.report.url}>Florida EDR report ↗</a>
      </SectionLead>

      <EdrRevenueModel />

      <PolicyMemo />

      <Frame label="Decision memos">
        <div className="v3-policy-decision-grid">
          {dataset.terminal.policyMemos.map((memo) => (
            <article key={memo.id}>
              <p className="v3-kicker">Floridanomics analysis</p>
              <h2>{memo.title}</h2>
              <p className="v3-policy-stance">{memo.stance}</p>
              <dl>
                <div>
                  <dt>How it works</dt>
                  <dd>{memo.mechanism}</dd>
                </div>
                <div>
                  <dt>Recommendation</dt>
                  <dd>{memo.recommendation}</dd>
                </div>
                <div>
                  <dt>What to count</dt>
                  <dd>{memo.whatNotToDo}</dd>
                </div>
              </dl>
              <TerminalSourceList dataset={dataset} sourceIds={memo.sourceIds} />
            </article>
          ))}
        </div>
      </Frame>
    </>
  );
}
