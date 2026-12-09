import { describe, expect, it } from "vitest";
import { assertPublicText, isPublicSourceUrl } from "../../scripts/lib/public-data";
import { REGIONAL_PROFILES } from "../regions/profiles";
import {
  ECOSYSTEM_ASSET_CATEGORIES,
  ECOSYSTEM_ASSETS,
  ECOSYSTEM_CORRIDORS,
  ECOSYSTEM_ENTITIES,
  ECOSYSTEM_META,
  ECOSYSTEM_REGIONS,
} from "./florida-ecosystem";

describe("Florida Ecosystem & Critical Assets public contract (v2.2)", () => {
  it("matches the canonical eight regional profiles 1-to-1 with exact asset and entity counts", () => {
    expect([...ECOSYSTEM_REGIONS.map((r) => r.id)].sort()).toEqual([...REGIONAL_PROFILES.map((p) => p.id)].sort());
    expect(ECOSYSTEM_ENTITIES.length).toBeGreaterThanOrEqual(60);
    expect(ECOSYSTEM_ASSETS.length).toBeGreaterThanOrEqual(35);
    expect(ECOSYSTEM_CORRIDORS.length).toBeGreaterThanOrEqual(12);

    const regionIds = new Set(ECOSYSTEM_REGIONS.map((r) => r.id));
    for (const region of ECOSYSTEM_REGIONS) {
      const eCount = ECOSYSTEM_ENTITIES.filter((e) => e.regionId === region.id).length;
      const aCount = ECOSYSTEM_ASSETS.filter((a) => a.regionId === region.id).length;
      expect(eCount).toBe(region.entityCount);
      expect(aCount).toBe(region.assetCount);
      expect(region.regionHref).toBe(`/regions/${region.id}/`);
    }

    const allowedCats = new Set(ECOSYSTEM_ASSET_CATEGORIES);
    expect(ECOSYSTEM_ASSET_CATEGORIES).toHaveLength(7);
    for (const asset of ECOSYSTEM_ASSETS) {
      expect(regionIds.has(asset.regionId)).toBe(true);
      expect(allowedCats.has(asset.category)).toBe(true);
      expect(isPublicSourceUrl(asset.sourceUrl)).toBe(true);
      expect(asset.sourceLabel.trim().length).toBeGreaterThan(2);
      expect(asset.asOf).toMatch(/^20\d{2}-\d{2}$/);
      expect(asset.lat).toBeGreaterThanOrEqual(24.5);
      expect(asset.lat).toBeLessThanOrEqual(31.1);
      expect(asset.lon).toBeGreaterThanOrEqual(-87.7);
      expect(asset.lon).toBeLessThanOrEqual(-79.9);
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
    expect(payload).not.toMatch(/\b(emerge|pelayo|salesforce|wispr|plaud|apollo|tvg|villa|villamil|closed-channel)\b/i);
  });
});
