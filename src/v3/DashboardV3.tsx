import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { useDashboardData } from "../hooks/useDashboardData";
import { useFreshnessMemory } from "../hooks/useFreshnessMemory";
import { usePreferences, REGION_OPTIONS } from "../hooks/usePreferences";
import { AttentionStrip } from "./AttentionStrip";
import {
  type CoreMetricId,
  formatDateLabel,
  isCoreMetricId,
  isInnovationMetricId,
} from "../lib/dashboard";
import { trackDashboardView } from "../lib/analytics";
import { sectionForTab, type CompetitionViewId, type V3TabId } from "./constants";
import { SiteNav } from "../components/SiteNav";
import { isCompetitionViewId, isV3TabId, readSearchParam } from "./url";
import { SourceFooter, TabNav } from "./primitives";
import { BrandMark } from "./BrandMark";
import { SignupForm } from "../components/SignupForm";
import { BriefTab } from "./BriefTab";
import { LensTab } from "./LensTab";
import { isLensId, type LensId } from "./lenses";
import {
  DEFAULT_TALENT_CLUSTER_ID,
  filterTalentClusters,
  isTalentClusterId,
  isTalentFocus,
  isTalentSort,
  type TalentFocus,
  type TalentSort,
} from "./talent-match";
// Secondary views are lazy-loaded so they stay off the default Brief landing.
const CompetitionTab = lazy(() => import("./CompetitionTab").then((m) => ({ default: m.CompetitionTab })));
const CapExReadinessTab = lazy(() => import("./CapExReadinessTab").then((m) => ({ default: m.CapExReadinessTab })));
const EcosystemTab = lazy(() => import("./EcosystemTab").then((m) => ({ default: m.EcosystemTab })));
const EvidenceTab = lazy(() => import("./EvidenceTab").then((m) => ({ default: m.EvidenceTab })));
const PolicyTab = lazy(() => import("./PolicyTab").then((m) => ({ default: m.PolicyTab })));
const StrategyTab = lazy(() => import("./StrategyTab").then((m) => ({ default: m.StrategyTab })));
const TalentTab = lazy(() => import("./TalentTab").then((m) => ({ default: m.TalentTab })));
const TerminalTab = lazy(() => import("./TerminalTab").then((m) => ({ default: m.TerminalTab })));
const ScorecardTab = lazy(() => import("./ScorecardTab").then((m) => ({ default: m.ScorecardTab })));
const InnovationTab = lazy(() => import("./InnovationTab").then((m) => ({ default: m.InnovationTab })));
const TradeTab = lazy(() => import("./TradeTab").then((m) => ({ default: m.TradeTab })));
import type { InnovationMetricId } from "../types/dashboard";
import "./dashboard-v3.css";

function DashboardV3() {
  const { data, error, status } = useDashboardData();
  const { isReturningWithUpdate } = useFreshnessMemory(data?.generatedAt);
  const { region, setRegion } = usePreferences();
  const [activeTab, setActiveTab] = useState<V3TabId>(() => {
    const param = readSearchParam("tab");
    return isV3TabId(param) ? param : "brief";
  });
  const [activeCompetitionView, setActiveCompetitionView] = useState<CompetitionViewId>(() => {
    const viewParam = readSearchParam("competitionView");
    return isCompetitionViewId(viewParam) ? viewParam : "states";
  });
  const [activeLens, setActiveLens] = useState<LensId>(() => {
    const param = readSearchParam("lens");
    return isLensId(param) ? param : "logistics";
  });
  const [selectedMetricId, setSelectedMetricId] = useState<CoreMetricId>(() => {
    const param = readSearchParam("metric");
    return isCoreMetricId(param) ? param : "nonfarmPayrolls";
  });
  const [selectedInnovationMetricId, setSelectedInnovationMetricId] = useState<InnovationMetricId>(() => {
    const param = readSearchParam("innovationMetric");
    return isInnovationMetricId(param) ? param : "businessApplications";
  });
  const [selectedTalentClusterId, setSelectedTalentClusterId] = useState(
    () => readSearchParam("talentCluster") ?? DEFAULT_TALENT_CLUSTER_ID,
  );
  const [talentFocus, setTalentFocus] = useState<TalentFocus>(() => {
    const param = readSearchParam("talentFilter");
    return isTalentFocus(param) ? param : "all";
  });
  const [talentSort, setTalentSort] = useState<TalentSort>(() => {
    const param = readSearchParam("talentSort");
    return isTalentSort(param) ? param : "coverage";
  });
  const visibleTalentClusters = data
    ? filterTalentClusters(data.talent.clusters, talentFocus, talentSort)
    : [];
  const activeTalentClusterId =
    data &&
    isTalentClusterId(selectedTalentClusterId, data.talent) &&
    visibleTalentClusters.some((cluster) => cluster.id === selectedTalentClusterId)
      ? selectedTalentClusterId
      : (visibleTalentClusters[0]?.id ?? DEFAULT_TALENT_CLUSTER_ID);

  // A link such as ?tab=evidence#corrections arrives before the tab's content has loaded, and the URL
  // sync below used to drop the hash. Keep the hash on the first sync, then scroll once the section exists.
  const [arrivalHash] = useState(() => (typeof window === "undefined" ? "" : window.location.hash));
  const keepArrivalHash = useRef(true);

  useEffect(() => {
    if (!data || !arrivalHash) {
      return;
    }
    let id = "";
    try {
      id = decodeURIComponent(arrivalHash.slice(1));
    } catch {
      return;
    }
    let tries = 0;
    const timer = window.setInterval(() => {
      const target = id ? document.getElementById(id) : null;
      tries += 1;
      if (target) {
        target.scrollIntoView();
      }
      if (target || tries >= 30) {
        window.clearInterval(timer);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [data, arrivalHash]);

  useEffect(() => {
    if (!data || typeof window === "undefined") {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    params.set("tab", activeTab);
    if (activeTab === "competition") {
      params.set("competitionView", activeCompetitionView);
    } else {
      params.delete("competitionView");
    }
    if (activeTab === "lens") {
      params.set("lens", activeLens);
    } else {
      params.delete("lens");
    }
    if (activeTab === "talent") {
      params.set("talentCluster", activeTalentClusterId);
      if (talentFocus === "all") {
        params.delete("talentFilter");
      } else {
        params.set("talentFilter", talentFocus);
      }
      if (talentSort === "coverage") {
        params.delete("talentSort");
      } else {
        params.set("talentSort", talentSort);
      }
    } else {
      params.delete("talentCluster");
      params.delete("talentFilter");
      params.delete("talentSort");
    }
    if (activeTab === "scorecard") {
      params.set("metric", selectedMetricId);
    } else {
      params.delete("metric");
    }
    if (activeTab === "innovation") {
      params.set("innovationMetric", selectedInnovationMetricId);
    } else {
      params.delete("innovationMetric");
    }
    const hash = keepArrivalHash.current ? arrivalHash : "";
    keepArrivalHash.current = false;
    window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}${hash}`);
    trackDashboardView({
      tab: activeTab,
      competitionView: activeTab === "competition" ? activeCompetitionView : undefined,
      lens: activeTab === "lens" ? activeLens : undefined,
      talentCluster: activeTab === "talent" ? activeTalentClusterId : undefined,
      talentFilter: activeTab === "talent" ? talentFocus : undefined,
      talentSort: activeTab === "talent" ? talentSort : undefined,
      metric: activeTab === "scorecard" ? selectedMetricId : undefined,
      innovationMetric: activeTab === "innovation" ? selectedInnovationMetricId : undefined,
    });
  }, [
    activeCompetitionView,
    activeLens,
    activeTab,
    activeTalentClusterId,
    arrivalHash,
    data,
    selectedInnovationMetricId,
    selectedMetricId,
    talentFocus,
    talentSort,
  ]);

  if (status === "error") {
    return (
      <main className="v3-root" role="alert">
        <section className="v3-state">
          <p className="v3-kicker">Data load error</p>
          <h1>The dashboard could not load the Florida dataset.</h1>
          <p>{error}</p>
          <button type="button" className="v3-retry" onClick={() => window.location.reload()}>
            Try again
          </button>
        </section>
      </main>
    );
  }

  if (!data || status === "loading") {
    return (
      <main className="v3-root">
        <section className="v3-state" role="status" aria-live="polite">
          <p className="v3-kicker">Floridanomics</p>
          <h1>Loading the operating brief.</h1>
          <p>Pulling the current Florida dataset.</p>
        </section>
      </main>
    );
  }

  return (
    <><SiteNav active={sectionForTab(activeTab)} /><main className="v3-root" id="v3-main">
      <div className="v3-shell">
        <div className="v3-masthead">
          <div>
            <div className="v3-brand">
              <BrandMark metric={data.metrics.nonfarmPayrolls} />
              <p className="v3-wordmark">
                FLORIDA<span>NOMICS</span>
              </p>
            </div>
            <h1>Florida's economy, by the numbers and across its regions.</h1>
          </div>
          <div className="v3-freshness">
            {isReturningWithUpdate ? (
              <span className="v3-fresh-pill">Updated since your last visit</span>
            ) : null}
            <span>Data updated</span>
            <strong>{formatDateLabel(data.generatedAt)}</strong>
            <small>Latest official labor period: {data.asOfLaborMarket} | Population vintage: {data.asOfPopulation}</small>
            <a className="v3-briefing-link" href="?view=briefing">
              Open the briefing
            </a>
            <a className="v3-briefing-link" href="?view=atlas">Explore Florida atlas</a>
            <label className="v3-region-select">
              <span className="v3-visually-hidden">Focus region</span>
              <select value={region} onChange={(event) => setRegion(event.target.value as typeof region)}>
                {REGION_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <TabNav activeTab={activeTab} onChange={setActiveTab} />

        <Suspense
          fallback={
            <div className="v3-state" role="status" aria-live="polite">
              <p className="v3-kicker">Loading</p>
              <h2>Opening the view.</h2>
            </div>
          }
        >
          {activeTab === "brief" ? <AttentionStrip dataset={data} region={region} /> : null}
          {activeTab === "brief" ? <BriefTab dataset={data} /> : null}
          {activeTab === "policy" ? <PolicyTab dataset={data} /> : null}
          {activeTab === "evidence" ? <EvidenceTab dataset={data} /> : null}
          {activeTab === "lens" ? (
            <LensTab dataset={data} activeLens={activeLens} onSelectLens={setActiveLens} />
          ) : null}
          {activeTab === "competition" ? (
            <CompetitionTab
              dataset={data}
              activeView={activeCompetitionView}
              onSelectView={setActiveCompetitionView}
            />
          ) : null}
          {activeTab === "capex" ? <CapExReadinessTab /> : null}
          {activeTab === "ecosystem" ? <EcosystemTab /> : null}
          {activeTab === "strategy" ? <StrategyTab dataset={data} /> : null}
          {activeTab === "talent" ? (
            <TalentTab
              dataset={data}
              selectedClusterId={activeTalentClusterId}
              onSelectCluster={setSelectedTalentClusterId}
              focus={talentFocus}
              onFocusChange={setTalentFocus}
              sort={talentSort}
              onSortChange={setTalentSort}
            />
          ) : null}
          {activeTab === "terminal" ? <TerminalTab dataset={data} /> : null}
          {activeTab === "scorecard" ? (
            <ScorecardTab
              dataset={data}
              selectedMetricId={selectedMetricId}
              onSelectMetric={setSelectedMetricId}
              region={region}
              onSelectRegion={setRegion}
            />
          ) : null}
          {activeTab === "innovation" ? (
            <InnovationTab
              dataset={data}
              selectedMetricId={selectedInnovationMetricId}
              onSelectMetric={setSelectedInnovationMetricId}
            />
          ) : null}
          {activeTab === "trade" ? <TradeTab dataset={data} /> : null}
        </Suspense>

        <SignupForm source={`dashboard:${activeTab}`} />
        <SourceFooter dataset={data} compact={activeTab !== "evidence"} />
      </div>
    </main></>
  );
}

export default DashboardV3;
