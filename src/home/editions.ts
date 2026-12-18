import { TJ_READ } from "../briefing/editorial";
import { ordinal } from "../v3/state-investment";
import type { HomeModel, HomeFigure } from "./home-model";

type Source = NonNullable<HomeFigure["source"]>;
export type Edition = {
  id: "investment" | "jobs" | "space" | "trade" | "income";
  label: string;
  period: string;
  headline: string;
  focus: string;
  detail: string;
  read: string;
  link: string;
  action: string;
  sources: Source[];
};

// Editor's pick first. Readers can change the cover at their own pace.
// Hold the signed comparison to its reviewed vintage, even after a data refresh.
export const featuredEdition: Edition["id"] = "investment";

export function editionsFor(model: HomeModel): Edition[] {
  const { lead, climb, launches, ports, migration } = model;
  const stories: Edition[] = [];
  if (climb?.source && climb.countRanks.at(-1) && climb.ranks.at(-1)) {
    const year = climb.years.at(-1);
    const rank = ordinal(climb.countRanks.at(-1)!);
    const perResident = ordinal(climb.ranks.at(-1)!);
    const reviewed = year === 2025 && rank === "5th" && perResident === "31st" &&
      climb.counts.at(-1) === 326 && climb.florida.at(-1) === 13.9 &&
      climb.georgia?.projects === 319 && climb.georgia.perMillion === 28.2;
    stories.push({
      id: "investment", label: "Investment", period: "Facility projects · " + year,
      headline: "Florida ranked " + rank + ".",
      focus: reviewed ? "Why " + perResident + " per capita?" : perResident + " per capita.",
      detail: "Florida had " + climb.counts.at(-1)!.toLocaleString("en-US") +
        " new or expanded facilities, or " + climb.florida.at(-1)!.toFixed(1) +
        " per million residents. The median across all 50 states was " + climb.median.at(-1)!.toFixed(1) + ".",
      read: reviewed ? TJ_READ.excerpt :
        "I’d ask every county which companies came back for a second site visit. Then I’d call the ones that went elsewhere and ask what decided it.",
      link: reviewed ? "?view=briefing#tj-read" : "#climb",
      action: reviewed ? "Read the column" : "See the rankings",
      sources: [{ ...climb.source, label: "Site Selection" },
        { label: "Methodology", url: "#climb" }],
    });
  }
  stories.push({
    id: "jobs", label: "Jobs", period: lead.period,
    headline: "Florida " + lead.verb, focus: lead.amount + " payroll jobs.",
    detail: lead.detail, read: lead.read,
    link: "#labor", action: "Compare counties", sources: model.heroSources.slice(0, 2),
  });
  if (launches?.source) stories.push({
    id: "space", label: "Space", period: "Space Coast · " + launches.year,
    headline: launches.count + " launches.", focus: "Who builds here?",
    detail: "Space Florida counted " + launches.count + " launches from the Space Coast in " + launches.year + ". Who supplied the parts, tested the equipment, and did the maintenance?",
    read: "I’d sit down with the purchasing teams at the Cape and ask for the names of their out-of-state suppliers. That’s my next list of companies to call.",
    link: "regions/space-coast/", action: "Explore the Space Coast", sources: [launches.source],
  });
  const portSources = ports?.sources.filter((s): s is Source => !!s);
  if (ports && portSources?.length === 2 && ports.bars.length === 2) stories.push({
    id: "trade", label: "Trade", period: "South Florida ports",
    headline: "South Florida", focus: "moved " + ports.total + " TEUs.",
    detail: "That’s " + ports.total.replace("M", " million") + " " + ports.line,
    read: "When a company tells me it ships through Miami, my next question is where it keeps its inventory. That’s where I’d start the conversation about a Florida operation.",
    link: "?view=dashboard&tab=trade", action: "Explore trade", sources: portSources,
  });
  if (migration?.source && migration.period && migration.line.startsWith("an hour ")) stories.push({
    id: "income", label: "Income", period: "Net income migration · " + migration.period,
    headline: "Florida gained", focus: migration.value + " an hour.",
    detail: "That’s an hourly average for the year. It measures the income people brought to Florida less the income of those who left.",
    read: "When a business owner moves to Florida, I want to know where the company is staying. Who’s asking about the next office, the next hire, or the next investment?",
    link: "counties/?metric=agi#county-map", action: "Map income flows", sources: [migration.source],
  });
  return stories;
}
