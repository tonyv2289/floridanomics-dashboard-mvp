import { PerspectiveCamera, Vector3 } from "three";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, it, expect, vi } from "vitest";
import { REGIONS, ALL_ASSETS } from "./data";
import { exhibitPose } from "./exhibit";
import { placeLabel } from "./labels";
import FloridaAtlas from "./FloridaAtlas";

function page(search: string) {
  vi.stubGlobal("window", { location: { search } });
  return renderToStaticMarkup(<FloridaAtlas />);
}
afterEach(() => vi.unstubAllGlobals());

describe("regional atlas exhibits", () => {
  it.each(REGIONS)("restores the source for each site and both return links in $id", (r) => {
    for (const a of r.assets) {
      const html = page("?view=atlas&region=" + r.id + "&site=" + a.id);
      expect(html).toContain('href="' + a.source.replaceAll("&", "&amp;") + '"');
      expect(html).toContain("?view=briefing&amp;region=" + r.id + "#home-map");
      expect(html).toContain("/regions/" + r.id + "/");
      expect(html).toContain("/landmarks/" + r.id + ".webp");
      expect(html.match(/class="atlas-hotspot"/g)).toHaveLength(r.assets.length);
      expect(html.match(/class="atlas-pick"/g)).toHaveLength(8);
      expect(html.match(/aria-expanded="true"/g)).toHaveLength(1);
    }
  });
  it("rejects an incompatible site and constrains the tour to the sector", () => {
    const html = page("?region=space-coast&site=kennedy&sector=Trade%20%26%20logistics");
    expect(html).toContain("Port Canaveral");
    expect(html).not.toContain("Kennedy Space Center");
    expect(html).toContain("4 of 8 regions");
    expect(page("?region=invalid")).toContain(ALL_ASSETS.length + " sites");
  });
  it.each([1.12, 1.32, 1.6])("fits every rotating instrument in the opening frame at aspect %s", (aspect) => {
    for (const r of REGIONS) {
      const pose = exhibitPose(r.id, aspect);
      const camera = new PerspectiveCamera(28, aspect, 0.1, 120);
      camera.position.copy(pose.position);
      camera.lookAt(pose.target);
      camera.updateMatrixWorld();
      for (let angle = 0; angle < Math.PI * 2; angle += 0.1) {
        const p = new Vector3(Math.sin(angle) * 1.72, -0.23, Math.cos(angle) * 1.72).project(camera);
        expect(Math.abs(p.x), r.id).toBeLessThan(1);
        expect(Math.abs(p.y), r.id).toBeLessThan(1);
      }
    }
  });
  it("keeps close pins apart when the visitor orbits to an oblique angle", () => {
    const used: Parameters<typeof placeLabel>[7] = [];
    for (const site of REGIONS[1].assets) {
      const b = placeLabel(site.id, 20, 20, 300, 250, 44, true, used);
      expect(b.x).toBeGreaterThanOrEqual(22);
      expect(b.y).toBeGreaterThanOrEqual(22);
      expect(Number.isFinite(b.length)).toBe(true);
      for (const prev of used.slice(0, -1)) {
        expect(Math.max(Math.abs(prev.x - b.x), Math.abs(prev.y - b.y))).toBeGreaterThanOrEqual(44);
      }
    }
  });
});
