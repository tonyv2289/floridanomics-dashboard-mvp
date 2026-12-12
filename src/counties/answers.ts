import { industryRow, isSector, isSurvey, marginText, sectors, type Overlay } from "./overlays";
import type { DashboardDataset } from "../types/dashboard";
import {
  counties,
  format,
  shortValue,
  int,
  metrics,
  order,
  periods,
  rank,
  value,
  type County,
  type Key,
} from "./facts";

export type Answer = {
  text: string;
  source: string;
  url: string;
  period: string;
  note: string;
  key?: Key;
  places?: County[];
  ascending?: boolean;
};
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/\bsaint\b/g, "st")
    .replace(/[.’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
// Ignore connecting words only. Unknown locations and qualifiers must not
// accidentally fall through to a plausible but unrelated statewide answer.
const vocabulary = new Set(
  (
    "a an across all about and are as at average by can compare comparing compared comparison county counties count current currently data did do does " +
    "each earn earnings far figure figures find fl florida floridas for from give got had has have how i in is latest lead leading list look many me more much my now of on or out per " +
    "please rank ranked ranking ranks recent right show state states statewide tell than that the their there this to total totals up us versus vs was were what whats where which who whos with you " +
    "best biggest bottom decline falling fastest fewest first gain gained gains great greatest grew grow growing growth highest largest least led loss losses lost lowest most net new number " +
    "percent percentage rate rise rising slowest smallest top add added adding change changed created create creating " +
    "application applications bridge bridges building business businesses capita construction continued continuing claims covered dollar dollars electricity employment estimated export exports " +
    "formation homes housing index industrial initial job jobs jobless live lives migration moved moves pay paying payroll payrolls pays people permit permits permitted population populous " +
    "positions postings power private residential resident residents stock unemployment units value wage wages weekly " +
    "jacksonville miami metro msa orlando tampa gdp real nominal output economy economies income personal increase increases increased decline declines declined grew"
  ).split(" "),
);
function supported(q: string, places: County[]) {
  let rest = q;
  for (const c of places) rest = rest.replace(new RegExp("\\b" + normalize(c.name) + "s?\\b", "g"), " ");
  return rest.split(/\s+/).every((w) => !w || vocabulary.has(w) || /^\d{1,2}$/.test(w));
}
const month = (s: string) =>
  new Date(s).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

function countyMetric(q: string): Key | undefined {
  if (/\b(gdp|economy|economies|output)\b/.test(q)) {
    if (/growth|grew|grow|fastest|slowest|declin|increas|change/.test(q))
      return /nominal/.test(q) ? undefined : "realGrowth";
    return /\breal\b/.test(q) ? undefined : "gdp";
  }
  if (/income/.test(q)) return /per (capita|resident)/.test(q) ? "income" : undefined;
  if (/unemployment|jobless rate/.test(q)) return "unemployment";
  if (/wage index|pay index/.test(q)) return "wageIndex";
  if (/permit index/.test(q)) return "permitIndex";
  if (/permit.*(value|dollar)|construction value|value.*permit/.test(q)) return "value";
  if (/permit/.test(q)) return "units";
  if (/bridges?/.test(q)) return "bridges";
  if (/migrat|net moves/.test(q)) return "migration";
  if (/wages?|weekly pay/.test(q) && /growth|grew|grow|fastest|slowest|declin|increas|change/.test(q))
    return "wageGrowth";
  if (/population|residents|people live|populous/.test(q)) return "population";
  if (/housing units|housing stock|how many homes/.test(q)) return "housing";
  if (
    /wages?|weekly pay|average pay|highest pay|lowest pay|best pay|earn\b|pays? (more|the most|best)|earnings/.test(
      q,
    )
  )
    return "wage";
  if (/jobs?|employment|payroll/.test(q)) {
    if (/growth|grew|grow|fastest|percent|rate/.test(q)) return "growth";
    if (/added|add\b|gain|lost|loss|change|new job|creat|decline/.test(q)) return "added";
    return "jobs";
  }
}

function statewide(q: string, data: DashboardDataset): Answer | null {
  const metros = data.metros.filter((m) => new RegExp("\\b" + m.id + "\\b").test(q));
  if (metros.length > 1) return null;
  const metro = metros[0];
  const labor = data.metrics.nonfarmPayrolls;
  const rate = metro?.unemploymentRate ?? data.metrics.unemploymentRate;
  if (/unemployment|jobless rate/.test(q) && !/claims/.test(q)) {
    return {
      text: `${metro?.name ?? "Florida"} unemployment was ${rate.latest.value.toFixed(1)}%.`,
      period: month(rate.latest.date),
      source: "BLS · Local Area Unemployment Statistics",
      url: "https://www.bls.gov/lau/",
      note: metro ? "Metro rates are unadjusted." : "The statewide rate is seasonally adjusted.",
    };
  }
  if (metro) return null;
  const signal = data.leading?.signals.find(
    (s) =>
      s.id ===
      (/continued|continuing/.test(q)
        ? "continuedClaims"
        : /claims/.test(q)
          ? "initialClaims"
          : /postings/.test(q)
            ? "jobPostings"
            : /permit/.test(q) && !/value|index|capita/.test(q)
              ? "buildingPermits"
              : ""),
  );
  if (signal)
    return {
      text: `Florida’s ${signal.label.toLowerCase()} reading was ${signal.latest.value.toLocaleString("en-US")}.`,
      period: signal.latest.date,
      source: signal.source.label,
      url: signal.source.url,
      note:
        signal.id === "jobPostings"
          ? "The postings index measures relative activity. It does not count open positions."
          : "This is the latest published observation in the dashboard.",
    };
  if (/job|payroll|employment/.test(q)) {
    const prior = labor.series.at(-2);
    const annual = labor.deltas.oneYear;
    const monthly = prior && Math.round((labor.latest.value - prior.value) * 1000);
    const year = annual && Math.round(annual.absolute * 1000);
    const phrase = (n: number) =>
      n === 0 ? "were unchanged" : `${n > 0 ? "rose" : "fell"} by ${int(Math.abs(n))}`;
    return {
      text: `Florida had ${int(labor.latest.value * 1000)} payroll jobs. ${monthly != null && prior ? "Payrolls " + phrase(monthly) + " from " + month(prior.date) + ". " : ""}${year != null && annual ? "They " + phrase(year) + " from " + month(annual.baseDate) + "." : ""}`,
      period: month(labor.latest.date),
      source: "BLS · State payrolls",
      url: "https://www.bls.gov/sae/",
      note: "Seasonally adjusted nonfarm payrolls. The quarterly county tables use a different BLS program.",
    };
  }
  if (/applications|business formation/.test(q)) {
    const m = data.innovation.metrics.businessApplications.latest;
    return {
      text: `Florida recorded ${int(m.value)} business applications.`,
      period: month(m.date),
      source: "Census · Business Formation Statistics via FRED",
      url: "https://fred.stlouisfed.org/series/BABATOTALSAFL",
      note: "Applications do not establish that a business opened.",
    };
  }
  const power = data.benchmarks?.power?.rows.find((r) => r.stateId === "FL");
  if (power && /power|electricity/.test(q))
    return {
      text: `Florida’s industrial electricity price averaged ${power.industrialCentsPerKwh}¢ per kWh.`,
      period: power.period,
      source: "EIA · Industrial electricity",
      url: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a",
      note: "An individual industrial contract may differ from the state average.",
    };
  const exports = data.trade.heroMetrics.find((m) => m.id === "totalExports");
  if (exports && /exports?/.test(q) && data.trade.releaseUrl)
    return {
      text: `Florida’s annual goods exports totaled $${exports.value} billion.`,
      period: exports.label,
      source: "FloridaCommerce · Annual release",
      url: data.trade.releaseUrl,
      note: "Later Census revisions differ. This figure comes from the state release.",
    };
  return null;
}

// Match specific measures before interpreting words like "income", "jobs", or "rent" in isolation.
// Only accept these phrases with a bounded set of ranking and comparison words.
const overlayPhrases: [Overlay, RegExp][] = [
  ["gdpResident", /\bgdp per (?:capita|resident|person)\b/],
  [
    "agi",
    /\b(?:net )?(?:agi(?: migration| inflow)?|income (?:migration|flows?)|adjusted gross income migration)\b/,
  ],
  ["returns", /\bnet tax returns\b/],
  ["earnings", /\bmedian (?:annual )?earnings\b/],
  ["burden", /\b(?:rent|rental|renter) burden\b/],
  ["rent", /\bmedian (?:monthly )?(?:gross )?rent\b/],
  ["startups", /\b(?:new employer firms?|employer startups?|startups?|new businesses|business formation)\b/],
  ["appRate", /\b(?:business )?applications per (?:1 ?000|thousand) (?:people|residents)\b/],
  ["appGrowth", /\b(?:business )?application growth\b/],
  ["applications", /\bbusiness applications\b/],
];
function overlayQuestion(q: string, places: County[]): Overlay | undefined {
  let text = q;
  for (const c of places) text = text.replace(new RegExp("\\b" + normalize(c.name) + "s?\\b", "g"), " ");
  let metric: Overlay | undefined;
  for (const [key, pattern] of overlayPhrases) {
    if (pattern.test(text)) {
      metric = key;
      text = text.replace(pattern, " ");
      break;
    }
  }
  if (!metric && /\b(?:concentration|concentrated|location quotient)\b/.test(text)) {
    for (const [key, name] of Object.entries(sectors)) {
      const label =
        key === "aerospace"
          ? "aerospace(?: manufacturing)?"
          : key === "finance"
            ? "(?:finance|financial activities)"
            : normalize(name);
      const pattern = new RegExp("\\b" + label + "\\b");
      if (pattern.test(text)) {
        metric = key as Overlay;
        text = text.replace(pattern, " ").replace(/\b(?:concentration|concentrated|location quotient)\b/, " ");
        break;
      }
    }
  }
  if (
    !metric ||
    (!places.length &&
      !/\b(county|counties|which|where|who|highest|lowest|rank|top|bottom|most|least)\b/.test(q) &&
      metric === "applications")
  )
    return;
  if (
    text
      .split(/\s+/)
      .every(
        (w) =>
          !w ||
          /^(?:a|an|the|county|counties|in|of|with|has|have|what|whats|by|on|is|are|was|were|how|many|much|florida|floridas|fl|statewide|which|who|where|show|me|give|list|all|across|compare|and|vs|versus|or|for|rank|ranks|ranking|top|bottom|highest|lowest|most|least|largest|smallest|fewest|more|leads|led|latest|current|please|\d{1,2})$/.test(
            w,
          ) ||
          (w === "gained" && metric === "agi") ||
          ((w === "fastest" || w === "slowest") && metric === "appGrowth"),
      )
  )
    return metric;
}

// A bounded query interpreter. Never pass questions to a remote model, analytics, or a URL.
export function ask(question: string, data?: DashboardDataset | null): Answer | null {
  const q = normalize(question);
  if (
    /(?:\b(?:texas|california|georgia|nationwide|usa|usa wide|new york|floridas panhandle|south florida|north florida|central florida|tampa bay|southwest florida|panhandle|miami beach|district|city of|other states|united states|us average)\b)|\b(?:march|january|february|april|may|june|july|august|september|october|november|december|q[1-4])\b/.test(
      q,
    )
  )
    return null;
  const matches = counties
    .flatMap((c) => {
      const name = normalize(c.name);
      const hit = new RegExp("\\b" + name + "s?\\b").exec(q);
      if (!hit) return [];
      return [{ c, index: hit.index }];
    })
    .sort((a, b) => a.index - b.index)
    .map((m) => m.c);
  const overlay = overlayQuestion(q, matches);
  if (!overlay) {
    if (
      /\b(?:agi|rent|median|startups?|concentrat\w*|applications|business formation)\b/.test(q) &&
      !(
        !matches.length &&
        /^(?:(?:how many|what are|show|what is|whats|the|latest|did|were|current) )*(?:(?:floridas?|statewide|fl) business applications|business applications in florida)(?: did florida have)?$/.test(
          q,
        )
      )
    )
      return null;
    if (
      /jobs?.*(?:and|vs) (?:weekly |average )?(?:pay|wages?)|wages?.*(?:and|vs) (?:payroll )?jobs?|job openings|population growth|domestic migration|international migration|residential electricity|unemployment claims.*rate|race|gender|home values?|rental|housing prices?|remote jobs|tech jobs|manufacturing jobs|construction jobs|private jobs|federal jobs|hourly|per square|by city|monthly exports|total investment/.test(
        q,
      )
    )
      return null;
    if (
      !q ||
      /forecast|predict|next year|median|salary|crime|school|household|afford|\brent\b|house price|home price|cost of living|tax|poverty|hospital|commercial|future|in 20\d\d|\b20\d\d\b|last month|last year|per 1000|year by year|historical|by industry|occupation|minimum wage|safest|why\b|should i|touris|outside florida/.test(
        q,
      )
    )
      return null;
    if (!supported(q, matches)) return null;
    // Do not infer a different denominator, a gross flow, or a missing dimension.
    const concepts = [
      /\b(gdp|economy|economies|output)\b/,
      /\bincome\b/,
      /\b(unemployment|jobless)\b/,
      /\b(jobs?|employment|payrolls?)\b/,
      /\b(wages?|pay|pays|earnings)\b/,
      /\b(migration|moves)\b/,
      /\b(population|populous)\b/,
      /\bpermits?\b/,
      /\bbridges?\b/,
    ];
    if (concepts.filter((pattern) => pattern.test(q)).length > 1) return null;
    if (/\bmoved\b|\bper (capita|residents?|people|jobs?)\b/.test(q) && !/\bincome\b/.test(q)) return null;
    if (
      /income/.test(q) &&
      (!/per (capita|resident)/.test(q) || /grow|grew|increas|declin|change|real|total/.test(q))
    )
      return null;
    if (/unemployment|jobless rate/.test(q) && /grow|grew|increas|declin|change|how many|fastest|slowest/.test(q))
      return null;
    if (
      /\b(rate|percent|percentage)\b/.test(q) &&
      !/jobs?|employment|jobless|grow|grew|increas|declin|change/.test(q)
    )
      return null;
    if (/\b(real|nominal)\b/.test(q) && !/gdp|economy|economies|output/.test(q)) return null;
    if (
      /\b(migration|permits?|homes|bridges?|population|housing)\b/.test(q) &&
      /grow|grew|increas|declin|change|slowest|fastest/.test(q)
    )
      return null;
    if (
      /\b(gdp|output|economy)\b/.test(q) &&
      /share|added|gain|most.*(grow|grew)|dollar.*(grow|grew)|(grow|grew).*dollar/.test(q)
    )
      return null;
  }
  const countyIntent = matches.length > 0 || /\b(county|counties|rank|top|bottom)\b/.test(q);
  if (
    matches.length &&
    (/\b(?:orlando|jacksonville|tampa|metro|msa)\b/.test(q) || (/\bmiami\b/.test(q) && !q.includes("miami dade")))
  )
    return null;
  if (
    !matches.length &&
    /\b(?:orlando|jacksonville|tampa|miami)\b/.test(q) &&
    !/unemployment|jobless rate/.test(q)
  )
    return null;
  if (
    /residential (electricity|power)|weekly jobs|job growth.*wage|pay.*job growth|job growth.*population|most jobs lost/.test(
      q,
    )
  )
    return null;
  if (
    !matches.length &&
    /\bcounty\b/.test(q) &&
    !/which|what county|where|highest|lowest|fastest|top|most|least|rank|largest|smallest/.test(q)
  )
    return null;
  if (
    !countyIntent &&
    data &&
    /\b(floridas?|statewide|fl|tampa|miami|jacksonville|orlando)\b/.test(q) &&
    !/highest|lowest|fastest|most|fewest|compare|which|where/.test(q)
  ) {
    const result = overlay ? null : statewide(q, data);
    if (result) return result;
    const key = overlay ?? countyMetric(q);
    if (key && !/tampa|miami|orlando|jacksonville/.test(q) && /\b(floridas?|statewide|fl)\b/.test(q))
      return { ...metrics[key], text: `Florida · ${metrics[key].label} · ${format(key, value(null, key))}` };
    return null;
  }
  if (
    !overlay &&
    /postings|claims|vacancies|annual pay|growth in population|population growth|home sales|sale price|openings|median|cost|available|(?:domestic|international) migration/.test(
      q,
    )
  )
    return null;
  const key = overlay ?? countyMetric(q);
  const ranking =
    /rank|top|bottom|highest|lowest|largest|fastest|most|least|fewest|smallest|which|what county|where|who|counties|slowest/.test(
      q,
    );
  if (
    !key ||
    matches.length > 2 ||
    (!matches.length && !ranking) ||
    (matches.length < 2 && /\b(vs|versus|compare|between)\b/.test(q))
  )
    return null;
  const ascending = /lowest|least|fewest|smallest|bottom|decline|lost|loss|slowest/.test(q);
  const sorted = order(key, ascending).filter((c) => value(c, key) != null);
  const requested = Number(q.match(/\b(?:top|bottom) (\d+)\b/)?.[1] ?? 5);
  if (requested < 1 || requested > 67) return null;
  const places = matches.length ? matches : sorted.slice(0, requested);
  const first = places[0],
    second = places[1];
  if (!first || places.some((c) => value(c, key) == null)) return null;
  const spec = metrics[key];
  const show = (c: County) => shortValue(key, value(c, key));
  const label = spec.label.replace(/^./, (s) => (key === "gdp" || key === "gdpResident" ? s : s.toLowerCase()));
  let text = `${first.name} County ranks ${rank(first, key)} of ${sorted.length} for ${label} at ${show(first)}.`;
  if (!matches.length) {
    const tied = sorted.filter((c) => value(c, key) === value(first, key));
    text =
      tied.length === 1
        ? `${first.name} County has the ${ascending ? "lowest" : "highest"} ${label} figure at ${show(first)}.`
        : `${tied.map((c) => c.name).join(", ")} share the ${ascending ? "lowest" : "highest"} reading of ${show(first)} for ${label}.`;
  } else if (second) {
    const precision = key === "realGrowth" || isSector(key) ? 2 : 1;
    const gap = Math.abs(+value(first, key)!.toFixed(precision) - +value(second, key)!.toFixed(precision));
    const diff = ["growth", "wageGrowth", "realGrowth", "unemployment", "burden", "appGrowth"].includes(key)
      ? gap.toFixed(key === "realGrowth" ? 2 : 1) + " percentage points"
      : key === "migration" || key === "added" || key === "returns"
        ? int(gap)
        : shortValue(key, gap).replace(/^\+/, "");
    text = `${spec.label} in ${first.name} County came to ${show(first)}, compared with ${show(second)} in ${second.name} County. ${gap === 0 ? "The displayed figures are equal." : "The gap was " + diff + "."}`;
  }
  if (!matches.length && key === "gdp") {
    text = `${first.name} County had Florida’s ${ascending ? "smallest" : "largest"} economy at ${show(first)} in current dollars. Real GDP growth was ${format("realGrowth", value(first, "realGrowth"))}.`;
  }
  if (!matches.length && key === "realGrowth" && value(first, key) !== value(sorted[1], key)) {
    text = `${first.name} County had Florida’s ${ascending ? "lowest" : "highest"} real GDP growth at ${show(first)}. Its economy produced ${shortValue("gdp", value(first, "gdp"))} in current dollars.`;
  }
  if (!matches.length && key === "growth" && sorted.length) {
    if (sorted.length === 1 || value(sorted[1], key) !== value(first, key))
      text =
        first.name +
        " County had the " +
        (ascending ? "lowest" : "highest") +
        " year-over-year job growth rate at " +
        show(first) +
        ".";
    const change = value(first, "added");
    const total = value(first, "jobs");
    if (change != null && total != null)
      text += ` That’s ${int(Math.abs(change))} ${change < 0 ? "fewer" : "more"} jobs over the year, bringing the total to ${int(total)}.`;
  }
  if (
    !matches.length &&
    key === "added" &&
    value(first, key)! > 0 &&
    !ascending &&
    (sorted.length === 1 || value(sorted[1], key) !== value(first, key))
  )
    text = `${first.name} County added the most jobs, up ${show(first).replace("+", "")} over the year. That’s ${format("growth", value(first, "growth"))}.`;
  if (isSector(key)) {
    if (!matches.length && sorted.filter((c) => value(c, key) === value(first, key)).length === 1)
      text = `Among ${sorted.length} counties with published values, ${first.name} had the ${ascending ? "lowest" : "highest"} concentration in ${sectors[key].toLowerCase()} at ${show(first)} the U.S. job share.`;
    text += ` ${first.name} had ${int(industryRow(key, first.fips)!.jobs)} private jobs in this industry.`;
  }
  if (isSurvey(key)) {
    text += ` The 90% margin of error is ${marginText(key, first.fips)} for ${first.name}${matches.length === 2 ? " and " + marginText(key, second.fips) + " for " + second.name : ""}.`;
  }
  if (key === "agi" && matches.length < 2) {
    const returns = value(first, "returns")!;
    if (!matches.length)
      text = `${first.name} County had Florida’s ${ascending ? "lowest" : "highest"} net income migration at ${show(first)}.`;
    text +=
      returns === 0
        ? " The number of incoming and outgoing returns was equal."
        : ` ${int(Math.abs(returns))} more tax returns moved ${returns > 0 ? "in than out" : "out than in"}.`;
  }
  if (key === "startups" && !matches.length && value(first, key) !== value(sorted[1], key))
    text = `${first.name} County had the ${ascending ? "fewest" : "most"} new employer firms in Florida, with ${show(first)} in ${spec.period}.`;
  return { ...spec, text, key, places, ascending };
}
export function seriesFor(c: County, key: Key) {
  return periods(key)
    .map((period, i) => ({ period, n: value(c, key, i) }))
    .reverse();
}
