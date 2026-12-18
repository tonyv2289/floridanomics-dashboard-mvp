import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import regional from "../../public/data/regional-economy.json";
import type { DashboardDataset } from "../types/dashboard";
import { TJ_READ } from "../briefing/editorial";
import { buildHomeModel } from "./home-model";
import { editionsFor, featuredEdition } from "./editions";
import { homeAnswer } from "./home-answers";

const data = JSON.parse(readFileSync(new URL("../../public/data/florida-economy.json", import.meta.url), "utf8")) as DashboardDataset;
const model = () => buildHomeModel(data, regional);

describe("editorial homepage", () => {
  it("grounds the signed lead in the two states and the 50-state denominator", () => {
    const m = model();
    const edition = editionsFor(m).find(s => s.id === featuredEdition)!;
    expect(edition.headline).toContain("5th");
    expect(edition.focus).toBe("Why 31st per capita?");
    expect(edition.read).toBe(TJ_READ.excerpt);
    expect(edition.detail).toMatch(/326.*13\.9.*14\.7/);
    expect(edition.period).toContain("2025");
    expect(edition.link).toBe("?view=briefing#tj-read");
    expect(m.climb?.georgia).toEqual({ projects: 319, perMillion: 28.2 });
    expect(TJ_READ.paragraphs.join(" ")).toMatch(/326.*319.*28\.2.*13\.9/);
    const history = data.competition.stateInvestment!.facilityHistory!;
    expect(history.states).toHaveLength(50);
    expect(history.states.filter(row => row.projects.at(-1)! > 326)).toHaveLength(4);
    expect(history.states.filter(row => row.perMillion.at(-1)! > 13.9)).toHaveLength(30);
  });
  it("stops attributing the Georgia comparison to a changed vintage or a revised figure", () => {
    const m = model();
    for (const climb of [
      { ...m.climb!, years: [2023, 2024, 2025, 2026] },
      { ...m.climb!, georgia: { projects: 326, perMillion: 29 } },
      { ...m.climb!, ranks: [40, 31, 32, 22] },
    ]) {
      const story = editionsFor({ ...m, climb })[0];
      expect(story.read).not.toBe(TJ_READ.excerpt);
      expect(story.link).toBe("#climb");
    }
  });
  it("keeps releases, sources and preliminary labels with each story", () => {
    const m = model();
    const stories = editionsFor(m);
    expect(stories.map(s => s.id)).toEqual(["investment", "jobs", "space", "trade", "income"]);
    expect(stories[1].period).toBe(m.lead.period);
    expect(stories[3].detail).toContain("preliminary");
    expect(stories[4].period).toContain("2022-23");
    for (const s of stories) {
      expect(s.sources.some(l => l.url.startsWith("https://"))).toBe(true);
      expect(JSON.stringify(s)).not.toMatch(/undefined|NaN|—/);
    }
    expect(editionsFor({ ...m, climb: null, ports: null, launches: null, migration: null }).map(s => s.id)).toEqual(["jobs"]);
  });
});
describe("Ask on the homepage", () => {
  it("shows the denominator behind the project rankings", () => {
    const result = homeAnswer("How does Florida rank in facility projects?", data);
    expect(result?.detail).toMatch(/326.*319.*13\.9.*28\.2/);
    expect(result?.sources).toHaveLength(2);
    const cover = editionsFor(model())[0];
    for (const question of [
      cover.headline + " " + cover.focus, TJ_READ.title, "Why 31st per capita?",
      "Why is Florida 5th but 31st per capita?", "5th vs. 31st",
    ]) expect(homeAnswer(question, data)?.title).toMatch(/5th.*31st/);
    expect(homeAnswer("Why is Florida 15th in facility projects?", data)).toBeNull();
  });
  it("compares aerospace jobs and concentration separately and carries the evidence into the county view", () => {
    const result = homeAnswer("Where should a British aerospace company establish its first U.S. operation in Florida?", data);
    expect(result?.comparison).toEqual([
      { county: "Brevard", jobs: 11390, lq: 12.15 },
      { county: "Orange", jobs: 7436, lq: 2.05 },
    ]);
    expect(result?.period).toBe("June 2026");
    expect(result?.links[0].url).toContain("counties/brevard/?metric=aerospace&compare=12095#compare");
    expect(result?.links.some(l => l.url.includes("talentCluster=aerospace-space"))).toBe(true);
    expect(result?.detail).toContain("19 counties with published data");
    expect(homeAnswer("Where is aerospace most concentrated?", data)?.title).toContain("Brevard");
  });
  it("keeps private text out of URLs and declines unsupported advice", () => {
    const answer = homeAnswer("Compare Miami-Dade and Broward wages", data);
    expect(answer?.title).toContain("$117");
    expect(answer?.links.map(l => l.url).join(" ")).not.toMatch(/wages|compare miami/i);
    for (const q of ["Where should an aerospace company open in Texas?", "Who guarantees my incentives?", " ", "q".repeat(181)]) {
      expect(homeAnswer(q, data)).toBeNull();
    }
  });
});
