import { describe, expect, it } from "vitest";
import { assertPublicText, isPublicSourceUrl } from "../../scripts/lib/public-data";
import {
  ECOSYSTEM_ASSETS,
  ECOSYSTEM_CORRIDORS,
  ECOSYSTEM_ENTITIES,
  ECOSYSTEM_META,
  ECOSYSTEM_REGIONS,
} from "./florida-ecosystem";

describe("Florida Ecosystem & Critical Assets public contract", () => {
  it("covers all eight regions with matching entity and critical-asset totals", () => {
    expect(ECOSYSTEM_REGIONS).toHaveLength(8);
    expect(ECOSYSTEM_ENTITIES.length).toBeGreaterThanOrEqual(60);
    expect(ECOSYSTEM_ASSETS.length).toBeGreaterThanOrEqual(35);
    expect(ECOSYSTEM_CORRIDORS.length).toBeGreaterThanOrEqual(12);

    const regionIds = new Set(ECOSYSTEM_REGIONS.map((r) => r.id));
    for (const region of ECOSYSTEM_REGIONS) {
      const eCount = ECOSYSTEM_ENTITIES.filter((e) => e.regionId === region.id).length;
      const aCount = ECOSYSTEM_ASSETS.filter((a) => a.regionId === region.id).length;
      expect(eCount).toBe(region.entityCount);
      expect(aCount).toBe(region.assetCount);
      expect(eCount).toBeGreaterThanOrEqual(5);
      expect(region.regionHref).toMatch(/^\/regions\/[a-z-]+\/$/);
    }

    for (const asset of ECOSYSTEM_ASSETS) {
      expect(regionIds.has(asset.regionId)).toBe(true);
      expect(asset.whyCritical.trim().length).toBeGreaterThan(20);
    }
  });

  it("enforces valid public HTTPS official URLs and valid corridor node references", () => {
    const entityIds = new Set(ECOSYSTEM_ENTITIES.map((e) => e.id));
    for (const entity of ECOSYSTEM_ENTITIES) {
      expect(isPublicSourceUrl(entity.officialUrl)).toBe(true);
      expect(entity.publicSummary.trim().length).toBeGreaterThan(20);
    }
    for (const corridor of ECOSYSTEM_CORRIDORS) {
      expect(corridor.nodeIds.length).toBeGreaterThanOrEqual(2);
      for (const nid of corridor.nodeIds) {
        expect(entityIds.has(nid)).toBe(true);
      }
    }
  });

  it("passes strict public privacy, entity firewall, and brand guardrails (zero em dashes)", () => {
    const payload = JSON.stringify({
      ECOSYSTEM_META,
      ECOSYSTEM_REGIONS,
      ECOSYSTEM_ASSETS,
      ECOSYSTEM_ENTITIES,
      ECOSYSTEM_CORRIDORS,
    });
    expect(() => assertPublicText(payload)).not.toThrow();
    expect(payload).not.toContain("\u2014");
    expect(payload).not.toMatch(/\b(emerge|pelayo|salesforce|wispr|plaud|apollo|tvg|villa|villamil)\b/i);
  });
});
