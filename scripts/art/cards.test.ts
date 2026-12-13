import { describe, expect, it } from "vitest";
import economy from "../../public/data/regional-economy.json";
import { counties, format, int, metrics, shortValue, value } from "../../src/counties/facts";
import { featuredIndustry, industryRow, sectorKeys, sectors } from "../../src/counties/overlays";
import { REGION_COUNTIES } from "../../src/regions/geographies";
import { REGIONAL_PROFILES } from "../../src/regions/profiles";
import { countyStory, regionalStory } from "./cards";

describe("county previews", () => {
  it("uses the strongest eligible published concentration, otherwise dated GDP", () => {
    for (const c of counties) {
      const story = countyStory(c);
      const eligible = sectorKeys.flatMap(key => {
        const row = industryRow(key, c.fips);
        return row && row.lq >= 1.25 && row.jobs >= 100 ? [{ key, ...row }] : [];
      }).sort((a, b) => b.lq - a.lq || b.jobs - a.jobs);
      expect(featuredIndustry(c.fips)).toEqual(eligible[0]);
      expect(story.title).toBe(c.name + " County");
      expect(story.alt).toContain(story.title);
      expect(story.alt).toContain(story.metric);
      expect(story.alt).toContain(story.date);
      if (eligible.length) {
        const { key, jobs, lq } = eligible[0];
        expect(story.subtitle).toBe(sectors[key]);
        expect(story.metric).toBe(format(key, lq));
        expect(story.detail).toContain(int(jobs));
        expect(story.date).toBe(metrics[key].period);
        expect(story.source).toBe("BLS QCEW");
      } else {
        expect(story.source).toBe("BEA");
        expect(story.metric).toBe(shortValue("gdp", value(c, "gdp")));
        expect(story.date).toBe(metrics.gdp.period);
        expect(story.detail).toContain(format("realGrowth", value(c, "realGrowth")));
      }
    }
  });

  it("avoids inferring an industry when no published record exists", () => {
    expect(featuredIndustry("invalid")).toBeUndefined();
  });
});

describe("regional previews", () => {
  it.each(REGIONAL_PROFILES)("pairs $id with its own named, dated county benchmarks", profile => {
    const card = regionalStory(profile, economy);
    expect(card.title).toBe(profile.title);
    expect(card.date).toContain(economy.employmentMonth.slice(0, 4));
    expect(card.rows).toEqual(REGION_COUNTIES[profile.id].map(({ name, fips }) => ({
      county: name + " County",
      jobs: int(economy.counties.find(row => row.fips === fips)!.jobs),
    })));
    for (const row of card.rows) expect(card.alt).toContain(row.county + " " + row.jobs);
  });

  it("fails closed on a missing benchmark", () => {
    expect(() => regionalStory(REGIONAL_PROFILES[0], { ...economy, counties: [] })).toThrow("Missing benchmark");
  });
});
