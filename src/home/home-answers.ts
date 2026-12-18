import { ask } from "../counties/answers";
import { counties, int, metrics } from "../counties/facts";
import { industryRow } from "../counties/overlays";
import { countyUrl } from "../counties/paths";
import type { DashboardDataset } from "../types/dashboard";
import { REGIONAL_PROFILES, regionalPath } from "../regions/profiles";
import { ordinal } from "../v3/state-investment";

type Link = { label: string; url: string };
type Result = {
  title: string;
  detail: string;
  period: string;
  sources: Link[];
  links: Link[];
  comparison?: { county: string; jobs: number; lq: number }[];
};
const base = import.meta.env.BASE_URL;
const dashboard = (tab: string) => base + "?view=dashboard&tab=" + tab;

// A screening example, not a recommendation based on nationality or an inferred project budget.
function aerospaceScreen(): Result | null {
  const published = counties.flatMap(c => {
    const row = industryRow("aerospace", c.fips);
    return row ? [{ county: c.name, jobs: row.jobs, lq: row.lq, c }] : [];
  }).sort((a, b) => b.jobs - a.jobs);
  const [first, second] = published;
  if (!second) return null;
  const region = REGIONAL_PROFILES.find(r => r.id === "space-coast");
  const links = [
    { label: "Compare the counties", url: countyUrl(base, first.c) + "?metric=aerospace&compare=" + second.c.fips + "#compare" },
    { label: "Aerospace talent", url: dashboard("talent&talentCluster=aerospace-space") },
    { label: "Sites, power, and incentives", url: dashboard("capex") },
  ];
  if (region && first.c.fips === "12009") {
    links.push({ label: "Space Coast employers and research", url: regionalPath(region.id, base) });
    if (second.c.fips === "12095") links.push({ label: "Orlando employers and research", url: regionalPath("orlando-osceola", base) });
  }
  return {
    title: "I’d start with " + first.county + " and " + second.county + " counties.",
    period: metrics.aerospace.period,
    detail: "They had the most private aerospace manufacturing jobs among the " + published.length +
      " counties with published data. The multiple compares the local share of jobs in aerospace with the U.S. share. " +
      "Before picking a site, confirm customer access, hiring needs, power delivery, and incentive eligibility with each county.",
    comparison: [first, second].map(({ county, jobs, lq }) => ({ county, jobs, lq })),
    sources: [{ label: "BLS · QCEW (CSV)", url: metrics.aerospace.url }],
    links,
  };
}

// Keep free text off the network. Only curated paths, metric IDs, and FIPS codes become links.
export function homeAnswer(question: string, data: DashboardDataset): Result | null {
  const q = question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (!q || question.length > 180) return null;
  if (/^where should (?:a |an |my |our )?(?:(?:british|uk|foreign|international) )?aerospace (?:company|supplier|firm|manufacturer) (?:locate|expand|start|open|establish|set up)(?: (?:its |a |our )?(?:first )?(?:u s |us )?(?:operation|operations|office|plant|factory|facility|site))? in florida$/.test(q)) {
    return aerospaceScreen();
  }
  const ranking = /^(?:how does florida rank in facility projects|how does florida compare (?:with|to) georgia (?:on|in) facility projects)$/.test(q) ||
    /^(?:why 31st per capita|(?:why (?:is )?)?(?:florida (?:ranked )?)?5th (?:in (?:facility )?projects )?(?:why |and |but |vs )?31st(?: per capita)?)$/.test(q);
  if (ranking) {
    const history = data.competition.stateInvestment?.facilityHistory;
    const fl = history?.states.find(r => r.state === "Florida");
    const ga = history?.states.find(r => r.state === "Georgia");
    if (!history || !fl || !ga) return null;
    const i = history.years.length - 1;
    const site = data.competition.sources.find(s => s.id === "si_site_selection_" + history.years[i]);
    if (!site || (q.includes("31st") && fl.rankPerMillion[i] !== 31) ||
      (q.includes("5th") && fl.rankProjects[i] !== 5)) return null;
    return {
      title: "Florida ranked " + ordinal(fl.rankProjects[i]) + " in projects and " + ordinal(fl.rankPerMillion[i]) + " per capita.",
      period: "Facility projects · " + history.years[i],
      detail: "Florida had " + int(fl.projects[i]) + " qualifying projects and Georgia had " + int(ga.projects[i]) +
        ". Divide each count by the state’s population in millions and you get " + fl.perMillion[i].toFixed(1) +
        " for Florida and " + ga.perMillion[i].toFixed(1) + " for Georgia. Each project counts once, regardless of size.",
      sources: [{ label: "Site Selection", url: site.url }, { label: "Census population", url: "https://www.census.gov/data/tables/time-series/demo/popest/2020s-state-total.html" }],
      links: [{ label: "See all 50 states", url: "#climb" }],
    };
  }

  if (/\b(?:aerospace|facility projects?)\b/.test(q) && !/concentration|concentrated|location quotient/.test(q)) return null;
  const answer = ask(question, data);
  if (!answer) return null;
  const { key, places = [] } = answer;
  const links: Link[] = [];
  if (key) {
    if (places.length === 2) {
      links.push({ label: "Compare all measures", url: countyUrl(base, places[0]) + "?metric=" + key + "&compare=" + places[1].fips + "#compare" });
    }
    links.push({ label: "View county map", url: countyUrl(base) + "?metric=" + key + "#county-map" });
    for (const place of places.slice(0, 2)) links.push({ label: place.name, url: countyUrl(base, place) + "?metric=" + key });
  } else {
    links.push({ label: "Open dashboard", url: dashboard("brief") });
  }
  const sources = [{ label: answer.source + (/\.csv$/i.test(answer.url) ? " (CSV)" : ""), url: answer.url }];
  if (key === "permitIndex") sources.push({ label: "Census population", url: metrics.population.url });
  return { title: answer.text, detail: answer.note, period: answer.period, links, sources };
}
