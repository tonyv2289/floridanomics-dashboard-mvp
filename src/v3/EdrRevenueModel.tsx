import { useMemo, useState } from "react";
import clsx from "clsx";
import { Frame } from "./primitives";
import {
  EDR_FCST_START_INDEX,
  EDR_PRESETS,
  EDR_REVENUE_ROWS,
  EDR_SOURCES,
  EDR_TAX_HANDBOOK_2026_CARDS,
  EDR_YTD_SEP_2026,
  computeModeledNetGR,
  formatBillions,
  formatSignedBillions,
  getAdjustedNetGR,
  getAllFundsTotal,
  summarizeModelImpact,
  type EdrPresetId,
  type EdrScenarioParams,
  type EdrViewTab,
} from "./edr-revenue-model";

const TAB_LABELS: Array<{ id: EdrViewTab; label: string }> = [
  { id: "gr", label: "Net GR & Model" },
  { id: "funds", label: "All Receipts by Fund" },
  { id: "mix", label: "Tax Mix & % Income" },
];

const VIEW_W = 860;
const VIEW_H = 290;
const PAD_L = 56;
const PAD_T = 20;
const PAD_B = 34;

export function EdrRevenueModel() {
  const [tab, setTab] = useState<EdrViewTab>("gr");
  const [stripCovid, setStripCovid] = useState(true);
  const [params, setParams] = useState<EdrScenarioParams>(EDR_PRESETS.edr.params);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const modeled = useMemo(() => computeModeledNetGR(params, stripCovid), [params, stripCovid]);
  const summary = useMemo(() => summarizeModelImpact(modeled), [modeled]);

  const padR = tab === "mix" ? 48 : 16;
  const plotW = VIEW_W - PAD_L - padR;
  const plotH = VIEW_H - PAD_T - PAD_B;
  const n = EDR_REVENUE_ROWS.length;
  const stepW = plotW / n;
  const xOf = (i: number) => PAD_L + (i + 0.5) * stepW;

  const yMax = useMemo(() => {
    if (tab === "funds") return 150000;
    if (tab === "mix") return 65000;
    const peak = Math.max(
      ...EDR_REVENUE_ROWS.map((r, i) => Math.max(getAdjustedNetGR(r, stripCovid), modeled[i])),
    );
    return Math.max(70000, Math.ceil(peak / 10000) * 10000);
  }, [tab, stripCovid, modeled]);

  const yOf = (val: number) => PAD_T + plotH - (val / yMax) * plotH;
  const yPct = (pct: number) => PAD_T + plotH - ((pct - 2.0) / 2.2) * plotH;

  const yTicks = useMemo(() => {
    if (tab === "funds") return [0, 50000, 100000, 150000];
    const base = [0, 20000, 40000, 60000];
    if (yMax > 60000 && tab === "gr") base.push(yMax);
    return base;
  }, [tab, yMax]);

  const actualLinePath = EDR_REVENUE_ROWS.slice(0, EDR_FCST_START_INDEX)
    .map((r, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(getAdjustedNetGR(r, stripCovid)).toFixed(1)}`)
    .join(" ");

  const edrForecastPath = EDR_REVENUE_ROWS.slice(EDR_FCST_START_INDEX - 1)
    .map((r, idx) => {
      const i = EDR_FCST_START_INDEX - 1 + idx;
      return `${idx === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(r.netGR).toFixed(1)}`;
    })
    .join(" ");

  const modeledForecastPath = EDR_REVENUE_ROWS.slice(EDR_FCST_START_INDEX - 1)
    .map((_, idx) => {
      const i = EDR_FCST_START_INDEX - 1 + idx;
      return `${idx === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(modeled[i]).toFixed(1)}`;
    })
    .join(" ");

  const deltaBandPath =
    params.preset === "edr" && !params.shockMode
      ? ""
      : `${EDR_REVENUE_ROWS.slice(EDR_FCST_START_INDEX - 1)
          .map((_, idx) => {
            const i = EDR_FCST_START_INDEX - 1 + idx;
            return `${idx === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(modeled[i]).toFixed(1)}`;
          })
          .join(" ")} ${EDR_REVENUE_ROWS.slice(EDR_FCST_START_INDEX - 1)
          .reverse()
          .map((r, idx) => {
            const i = EDR_REVENUE_ROWS.length - 1 - idx;
            return `L${xOf(i).toFixed(1)},${yOf(r.netGR).toFixed(1)}`;
          })
          .join(" ")} Z`;

  const pctIncomePath = EDR_REVENUE_ROWS.map(
    (r, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yPct(r.pctIncome).toFixed(1)}`,
  ).join(" ");

  const applyPreset = (key: Exclude<EdrPresetId, "custom">) => {
    setParams(EDR_PRESETS[key].params);
  };

  const updateSlider = (field: "salesRate" | "citRate" | "otherRate", value: number) => {
    setParams((prev) => ({
      ...prev,
      preset: "custom",
      shockMode: false,
      [field]: value,
    }));
  };

  const inspectedIdx = hoverIdx ?? n - 1;
  const inspectedRow = EDR_REVENUE_ROWS[inspectedIdx];
  const inspectedBaseGR = getAdjustedNetGR(inspectedRow, stripCovid);
  const inspectedPrevGR =
    inspectedIdx > 0 ? getAdjustedNetGR(EDR_REVENUE_ROWS[inspectedIdx - 1], stripCovid) : null;
  const inspectedYoY =
    inspectedPrevGR && inspectedPrevGR > 0 ? ((inspectedBaseGR / inspectedPrevGR - 1) * 100).toFixed(1) : null;

  const fcstX = PAD_L + EDR_FCST_START_INDEX * stepW;
  const barW = Math.max(8, stepW * 0.62);
  const isDeltaPositive = modeled[n - 1] >= EDR_REVENUE_ROWS[n - 1].netGR;

  return (
    <section id="edr-revenues" className="v3-edr-section" aria-label="Florida EDR State Revenues and Forecast Model">
      <Frame label="State fiscal ledger &amp; forecast model">
        <div className="v3-panel-head v3-edr-head">
          <div>
            <h2>Florida state tax revenues, total receipts, and EDR forecasting model (FY 06-07 to FY 31-32).</h2>
            <p>
              Twenty years of verified Florida EDR actuals paired with the August 14, 2026 General Revenue consensus
              forecast, Fall 2026 Long-Range Financial Outlook, and live FY 26-27 cash collections. Adjust the sliders
              below to stress-test state revenue growth against EDR&apos;s baseline.
            </p>
          </div>
          <div className="v3-edr-ytd-badge" title="Florida EDR September 2026 Monthly Revenue Report">
            <span>FY 26-27 YTD Cash Pace (Jul-Sep)</span>
            <strong>{formatSignedBillions(EDR_YTD_SEP_2026.overageNetGR)} vs. Aug. forecast</strong>
            <small>
              CIT +{formatBillions(EDR_YTD_SEP_2026.citOverage)} (+{EDR_YTD_SEP_2026.citYoYPct}% YoY) · Sales{" "}
              {formatSignedBillions(EDR_YTD_SEP_2026.salesOverage)}
            </small>
          </div>
        </div>

        <div className="v3-edr-toolbar">
          <div className="v3-edr-tabs" role="tablist" aria-label="EDR revenue views">
            {TAB_LABELS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={clsx("v3-edr-tab", tab === item.id && "is-active")}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <label className="v3-edr-checkbox">
            <input
              type="checkbox"
              checked={stripCovid}
              onChange={(e) => setStripCovid(e.target.checked)}
            />
            <span>Exclude one-time federal COVID transfers to GR ($17.9B, FY 19-22)</span>
          </label>
        </div>

        <div className="v3-edr-takeaway" role="note">
          <strong>Bottom line before the sliders:</strong> Florida&apos;s $52.34B General Revenue base draws 72.5% from
          sales tax and 11.2% from corporate income tax. Under Fall 2026 EDR baseline growth (~2.1%/yr), projected
          commitments open a ~$1.0B shortfall by FY 29-30; faster corporate and industrial CapEx growth closes it, while
          a 2008-style downturn widens it sharply.
        </div>

        <div className="v3-edr-kpis">
          {tab === "gr" ? (
            <>
              <div>
                <span>FY 25-26 Actual Net GR</span>
                <strong>{formatBillions(summary.fy2526ActualM)}</strong>
                <small>Core state-source revenue</small>
              </div>
              <div>
                <span>FY 31-32 EDR Consensus</span>
                <strong>{formatBillions(summary.fy3132EdrM)}</strong>
                <small>~2.1%/yr baseline growth</small>
              </div>
              <div>
                <span>FY 31-32 Modeled</span>
                <strong>{formatBillions(summary.fy3132ModeledM)}</strong>
                <small>
                  6-yr delta:{" "}
                  <em className={summary.sixYearDeltaM >= 0 ? "is-good" : "is-warn"}>
                    {formatSignedBillions(summary.sixYearDeltaM)}
                  </em>
                </small>
              </div>
              <div>
                <span>Implied FY 29-30 LRO Balance</span>
                <strong className={summary.impliedFy2930BalanceM >= 0 ? "is-good" : "is-warn"}>
                  {formatSignedBillions(summary.impliedFy2930BalanceM)}
                </strong>
                <small>Fall 2026 Outlook base: -$1.00B</small>
              </div>
            </>
          ) : tab === "funds" ? (
            <>
              <div>
                <span>FY 06-07 Total Receipts</span>
                <strong>{formatBillions(getAllFundsTotal(EDR_REVENUE_ROWS[0], stripCovid))}</strong>
                <small>All state funds combined</small>
              </div>
              <div>
                <span>FY 26-27 Total Receipts</span>
                <strong>{formatBillions(getAllFundsTotal(EDR_REVENUE_ROWS[20], stripCovid))}</strong>
                <small>2026 Tax Handbook baseline</small>
              </div>
              <div>
                <span>FY 31-32 Projected Receipts</span>
                <strong>{formatBillions(getAllFundsTotal(EDR_REVENUE_ROWS[25], stripCovid))}</strong>
                <small>GR + Trust + Local + Federal</small>
              </div>
              <div>
                <span>FY 26-27 Federal Share</span>
                <strong>
                  {((EDR_REVENUE_ROWS[20].fed / getAllFundsTotal(EDR_REVENUE_ROWS[20], stripCovid)) * 100).toFixed(1)}%
                </strong>
                <small>{formatBillions(EDR_REVENUE_ROWS[20].fed)} federal assistance</small>
              </div>
            </>
          ) : (
            <>
              <div>
                <span>Sales Tax Share (FY 26-27)</span>
                <strong>{((EDR_REVENUE_ROWS[20].sales / EDR_REVENUE_ROWS[20].netGR) * 100).toFixed(1)}%</strong>
                <small>{formatBillions(EDR_REVENUE_ROWS[20].sales)} to General Revenue</small>
              </div>
              <div>
                <span>Corp. Income Share (FY 26-27)</span>
                <strong>{((EDR_REVENUE_ROWS[20].cit / EDR_REVENUE_ROWS[20].netGR) * 100).toFixed(1)}%</strong>
                <small>{formatBillions(EDR_REVENUE_ROWS[20].cit)} at 5.5% statutory rate</small>
              </div>
              <div>
                <span>GR % of FL Income (FY 21-22)</span>
                <strong>{EDR_REVENUE_ROWS[15].pctIncome.toFixed(1)}%</strong>
                <small>Real GR/capita: ${Math.round(EDR_REVENUE_ROWS[15].realPerCapita2012).toLocaleString()} (2012$)</small>
              </div>
              <div>
                <span>GR % of FL Income (FY 31-32)</span>
                <strong className="is-warn">{EDR_REVENUE_ROWS[25].pctIncome.toFixed(1)}%</strong>
                <small>Real GR/capita: ${Math.round(EDR_REVENUE_ROWS[25].realPerCapita2012).toLocaleString()} (2012$)</small>
              </div>
            </>
          )}
        </div>

        <div className="v3-edr-inspector" aria-live="polite">
          <strong>
            FY 20{inspectedRow.fy} ({inspectedRow.isForecast ? "EDR Forecast" : "Actual"})
          </strong>
          {tab === "gr" ? (
            <span>
              Net GR: <b>{formatBillions(inspectedBaseGR)}</b>
              {inspectedYoY ? ` (${Number(inspectedYoY) >= 0 ? "+" : ""}${inspectedYoY}% YoY)` : ""}
              {inspectedRow.isForecast && (params.preset !== "edr" || params.shockMode)
                ? ` · Modeled: ${formatBillions(modeled[inspectedIdx])} (${formatSignedBillions(modeled[inspectedIdx] - inspectedBaseGR)})`
                : ""}
              {" · "}Sales {formatBillions(inspectedRow.sales)} · CIT {formatBillions(inspectedRow.cit)} · Doc Stamp{" "}
              {formatBillions(inspectedRow.doc)} · Real GR/capita ${Math.round(inspectedRow.realPerCapita2012).toLocaleString()} (2012$)
            </span>
          ) : tab === "funds" ? (
            <span>
              All Funds: <b>{formatBillions(getAllFundsTotal(inspectedRow, stripCovid))}</b> · General Revenue{" "}
              {formatBillions(inspectedBaseGR)} · Trust Funds {formatBillions(inspectedRow.trust)} · Federal{" "}
              {formatBillions(inspectedRow.fed)} · Local Shared {formatBillions(inspectedRow.local)}
            </span>
          ) : (
            <span>
              Sales Tax: <b>{formatBillions(inspectedRow.sales)}</b> (
              {((inspectedRow.sales / inspectedBaseGR) * 100).toFixed(1)}%) · Corp. Income{" "}
              {formatBillions(inspectedRow.cit)} · Insurance {formatBillions(inspectedRow.ins)} · GR share of Florida
              personal income: <b>{inspectedRow.pctIncome.toFixed(1)}%</b>
            </span>
          )}
        </div>

        <div className="v3-edr-chart-wrap">
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="v3-edr-svg"
            role="img"
            aria-label="Florida EDR 26-year state tax revenue, receipts, and forecasting chart"
            onMouseLeave={() => setHoverIdx(null)}
          >
            {/* Forecast zone shading */}
            <rect
              x={fcstX}
              y={PAD_T}
              width={PAD_L + plotW - fcstX}
              height={plotH}
              fill="rgba(86, 194, 255, 0.06)"
            />
            <line
              x1={fcstX}
              y1={PAD_T}
              x2={fcstX}
              y2={PAD_T + plotH}
              stroke="rgba(148, 163, 184, 0.35)"
              strokeDasharray="4 4"
            />
            <text x={fcstX + 6} y={PAD_T + 13} fill="#94a3b8" fontSize="11" fontWeight="600">
              EDR Forecast (FY 26-27 to FY 31-32)
            </text>

            {/* Horizontal grid lines */}
            {yTicks.map((tv) => (
              <g key={tv}>
                <line
                  x1={PAD_L}
                  y1={yOf(tv)}
                  x2={PAD_L + plotW}
                  y2={yOf(tv)}
                  stroke="rgba(148, 163, 184, 0.14)"
                />
                <text x={PAD_L - 8} y={yOf(tv) + 4} textAnchor="end" fill="#94a3b8" fontSize="11">
                  ${Math.round(tv / 1000)}B
                </text>
              </g>
            ))}

            {/* X-axis fiscal year labels */}
            {EDR_REVENUE_ROWS.map((row, i) =>
              (i % 3 === 0 && i < n - 2) || i === n - 1 ? (
                <text
                  key={row.fy}
                  x={xOf(i)}
                  y={PAD_T + plotH + 20}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                >
                  {row.fy}
                </text>
              ) : null,
            )}

            {/* Tab 1: Net GR Actuals + EDR Consensus + Modeled Forecast */}
            {tab === "gr" ? (
              <>
                {deltaBandPath ? (
                  <path
                    d={deltaBandPath}
                    fill={isDeltaPositive ? "rgba(62, 232, 176, 0.18)" : "rgba(255, 112, 168, 0.18)"}
                  />
                ) : null}
                {EDR_REVENUE_ROWS.slice(0, EDR_FCST_START_INDEX).map((row, i) => {
                  const v = getAdjustedNetGR(row, stripCovid);
                  return (
                    <rect
                      key={row.fy}
                      x={xOf(i) - barW * 0.42}
                      y={yOf(v)}
                      width={barW * 0.84}
                      height={Math.max(1, PAD_T + plotH - yOf(v))}
                      fill="rgba(86, 194, 255, 0.22)"
                      rx="2"
                    />
                  );
                })}
                <path d={actualLinePath} fill="none" stroke="#56c2ff" strokeWidth="2.6" />
                <path d={edrForecastPath} fill="none" stroke="#94a3b8" strokeWidth="2.1" strokeDasharray="6 4" />
                <path d={modeledForecastPath} fill="none" stroke="#ff8f3f" strokeWidth="2.8" />
                {[0, 2, 15, 19, 25].map((idx) => {
                  const val = idx >= EDR_FCST_START_INDEX ? modeled[idx] : getAdjustedNetGR(EDR_REVENUE_ROWS[idx], stripCovid);
                  return (
                    <circle
                      key={idx}
                      cx={xOf(idx)}
                      cy={yOf(val)}
                      r="3.8"
                      fill={idx >= EDR_FCST_START_INDEX ? "#ff8f3f" : "#56c2ff"}
                    />
                  );
                })}
              </>
            ) : null}

            {/* Tab 2: Stacked All State Receipts by Fund */}
            {tab === "funds"
              ? EDR_REVENUE_ROWS.map((row, i) => {
                  const gr = getAdjustedNetGR(row, stripCovid);
                  const segs = [
                    { val: gr, fill: "#56c2ff" },
                    { val: row.trust, fill: "#3ee8b0" },
                    { val: row.local, fill: "#ff8f3f" },
                    { val: row.fed, fill: "#a78bfa" },
                  ];
                  let cum = 0;
                  return (
                    <g key={row.fy} opacity={row.isForecast ? 0.68 : 0.92}>
                      {segs.map((s, si) => {
                        const yTop = yOf(cum + s.val);
                        const yBot = yOf(cum);
                        cum += s.val;
                        return (
                          <rect
                            key={si}
                            x={xOf(i) - barW / 2}
                            y={yTop}
                            width={barW}
                            height={Math.max(1, yBot - yTop)}
                            fill={s.fill}
                          />
                        );
                      })}
                    </g>
                  );
                })
              : null}

            {/* Tab 3: Tax Mix + Right-Axis % of Florida Personal Income */}
            {tab === "mix" ? (
              <>
                {EDR_REVENUE_ROWS.map((row, i) => {
                  const base = getAdjustedNetGR(row, stripCovid);
                  const other = Math.max(0, base - row.sales - row.cit);
                  const segs = [
                    { val: row.sales, fill: "#56c2ff" },
                    { val: row.cit, fill: "#3ee8b0" },
                    { val: other, fill: "#a78bfa" },
                  ];
                  let cum = 0;
                  return (
                    <g key={row.fy} opacity={row.isForecast ? 0.64 : 0.88}>
                      {segs.map((s, si) => {
                        const yTop = yOf(cum + s.val);
                        const yBot = yOf(cum);
                        cum += s.val;
                        return (
                          <rect
                            key={si}
                            x={xOf(i) - barW / 2}
                            y={yTop}
                            width={barW}
                            height={Math.max(1, yBot - yTop)}
                            fill={s.fill}
                          />
                        );
                      })}
                    </g>
                  );
                })}
                {[2.4, 3.0, 3.7].map((pv) => (
                  <text key={pv} x={PAD_L + plotW + 6} y={yPct(pv) + 4} fill="#ff8f3f" fontSize="11">
                    {pv.toFixed(1)}%
                  </text>
                ))}
                <path d={pctIncomePath} fill="none" stroke="#ff8f3f" strokeWidth="2.8" />
              </>
            ) : null}

            {/* Hover crosshair & interactive columns */}
            {hoverIdx !== null ? (
              <line
                x1={xOf(hoverIdx)}
                y1={PAD_T}
                x2={xOf(hoverIdx)}
                y2={PAD_T + plotH}
                stroke="rgba(232, 238, 249, 0.55)"
                strokeDasharray="3 3"
              />
            ) : null}
            {EDR_REVENUE_ROWS.map((row, i) => (
              <rect
                key={`hit-${row.fy}`}
                x={PAD_L + i * stepW}
                y={PAD_T}
                width={stepW}
                height={plotH}
                fill="transparent"
                style={{ cursor: "crosshair" }}
                onMouseEnter={() => setHoverIdx(i)}
                onClick={() => setHoverIdx(i)}
              />
            ))}
          </svg>

          <div className="v3-edr-legend">
            {tab === "gr" ? (
              <>
                <span><i style={{ background: "#56c2ff" }} />Actual Net GR</span>
                <span><i className="is-dashed" />EDR Aug. 2026 Consensus</span>
                <span><i style={{ background: "#ff8f3f" }} />Modeled Path</span>
              </>
            ) : tab === "funds" ? (
              <>
                <span><i style={{ background: "#56c2ff" }} />General Revenue</span>
                <span><i style={{ background: "#3ee8b0" }} />Trust Funds</span>
                <span><i style={{ background: "#ff8f3f" }} />Local Shared</span>
                <span><i style={{ background: "#a78bfa" }} />Federal Assistance</span>
              </>
            ) : (
              <>
                <span><i style={{ background: "#56c2ff" }} />Sales Tax (GR)</span>
                <span><i style={{ background: "#3ee8b0" }} />Corporate Income Tax</span>
                <span><i style={{ background: "#a78bfa" }} />Ins. / Doc Stamp / Other</span>
                <span><i style={{ background: "#ff8f3f" }} />GR % of FL Personal Income (Right)</span>
              </>
            )}
          </div>
        </div>

        {tab === "gr" ? (
          <div className="v3-edr-model-box">
            <div className="v3-edr-preset-row">
              <span>Forecast stress-test scenarios (FY 26-27 to FY 31-32):</span>
              <div className="v3-edr-presets">
                {(Object.keys(EDR_PRESETS) as Array<Exclude<EdrPresetId, "custom">>).map((key) => (
                  <button
                    key={key}
                    type="button"
                    className={clsx("v3-edr-preset", params.preset === key && "is-active")}
                    onClick={() => applyPreset(key)}
                  >
                    {EDR_PRESETS[key].label}
                  </button>
                ))}
              </div>
            </div>
            <div className="v3-edr-sliders">
              <label>
                <span>
                  Sales Tax GR / yr{" "}
                  <strong>
                    {params.shockMode
                      ? "Shock path"
                      : params.preset === "edr"
                        ? "EDR (+2.5%)"
                        : `${params.salesRate >= 0 ? "+" : ""}${params.salesRate.toFixed(2)}%`}
                  </strong>
                </span>
                <input
                  type="range"
                  min={-4}
                  max={8}
                  step={0.25}
                  value={params.salesRate}
                  onChange={(e) => updateSlider("salesRate", Number(e.target.value))}
                />
              </label>
              <label>
                <span>
                  Corporate Income Tax / yr{" "}
                  <strong>
                    {params.shockMode
                      ? "Shock path"
                      : params.preset === "edr"
                        ? "EDR (+0.7%)"
                        : `${params.citRate >= 0 ? "+" : ""}${params.citRate.toFixed(1)}%`}
                  </strong>
                </span>
                <input
                  type="range"
                  min={-10}
                  max={12}
                  step={0.5}
                  value={params.citRate}
                  onChange={(e) => updateSlider("citRate", Number(e.target.value))}
                />
              </label>
              <label>
                <span>
                  Other GR (Ins., Doc Stamp, Gaming) / yr{" "}
                  <strong>
                    {params.shockMode
                      ? "Shock path"
                      : params.preset === "edr"
                        ? "EDR (+0.6%)"
                        : `${params.otherRate >= 0 ? "+" : ""}${params.otherRate.toFixed(2)}%`}
                  </strong>
                </span>
                <input
                  type="range"
                  min={-6}
                  max={8}
                  step={0.25}
                  value={params.otherRate}
                  onChange={(e) => updateSlider("otherRate", Number(e.target.value))}
                />
              </label>
            </div>
          </div>
        ) : null}

        <div className="v3-edr-handbook-grid">
          {EDR_TAX_HANDBOOK_2026_CARDS.map((card) => (
            <article key={card.kicker}>
              <span>{card.kicker}</span>
              <strong>{card.stat}</strong>
              <p>{card.detail}</p>
            </article>
          ))}
        </div>

        <div className="v3-capex-sources">
          <strong>Primary EDR sources:</strong>{" "}
          {EDR_SOURCES.map((src, i) => (
            <span key={src.id}>
              {i > 0 ? " · " : ""}
              <a href={src.url} target="_blank" rel="noreferrer">
                {src.label}
              </a>{" "}
              ({src.dateNote})
            </span>
          ))}
        </div>
      </Frame>
    </section>
  );
}
