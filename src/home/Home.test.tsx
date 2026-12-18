import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import Home from "./Home";

vi.mock("../hooks/useDashboardData", () => ({
  useDashboardData: () => ({
    status: "ready",
    data: JSON.parse(readFileSync(new URL("../../public/data/florida-economy.json", import.meta.url), "utf8")),
  }),
}));

describe("homepage without browser APIs", () => {
  const html = renderToStaticMarkup(createElement(Home));

  it("preserves every accessible map link and shows a complete static edition", () => {
    expect(html.match(/tabindex="0" aria-label="[^"]+ regional profile"/gi)).toHaveLength(8);
    expect(html).not.toContain("data-motion");
    expect(html).not.toContain("—");
    expect(html).toContain("$1.9 trillion");
    expect(html).toContain("World’s 14th largest");
    expect(html).toContain("https://thefloridascorecard.org/");
    expect(html).toContain("https://www.bls.gov/sae/");
    expect(html).toContain("https://www.bls.gov/lau/");
    expect(html).toContain("Floridanomics, LLC");
    expect(html).toContain("Subscribe to the Floridanomics briefing");
  });

  it("puts the story, the signed column, and the question field ahead of the map", () => {
    expect(html).toContain('aria-label="Choose the lead story"');
    expect(html).toContain("Why 31st per capita?");
    expect(html).toContain("?view=briefing#tj-read");
    expect(html.indexOf('id="home-question"')).toBeGreaterThan(html.indexOf('id="home-title"'));
    expect(html.indexOf('id="home-question"')).toBeLessThan(html.indexOf('id="regions"'));
    expect(html).toContain('aria-label="Rank states by"');
    expect(html).toContain("Aerospace sites");
  });

  it("keeps cartographic SVG layers co-registered and plot backdrops stationary", () => {
    const svgs = html.match(/<svg[\s\S]*?<\/svg>/g) ?? [];
    expect(svgs.length).toBeGreaterThanOrEqual(3);
    for (const svg of svgs) {
      expect(svg).not.toContain("data-depth");
    }
    expect(html).toContain('id="regions" data-depth="14"');
    expect(html).toContain('<div class="home-plot-plane"></div>');
  });

  it("links the chapters, desk, and full national ledger without direct raw-file downloads", () => {
    for (const id of ["desk", "labor", "climb", "flows"]) {
      expect(html).toContain('href="#' + id + '"');
      expect(html).toContain('id="' + id + '"');
    }
    for (const tab of ["brief", "capex", "policy#edr-revenues", "ecosystem", "competition", "evidence"]) {
      expect(html).toContain("?view=dashboard&amp;tab=" + tab + '"');
    }
    for (const route of ["?view=briefing", "?view=atlas", "counties/#county-map"]) {
      expect(html).toContain(route + '"');
    }
    const climbSection = html.split('id="climb"')[1].split("</section>")[0];
    expect(climbSection).not.toMatch(/href="[^"]+\.(?:csv|xlsx?|zip)"/i);
    const rankings = html.split('class="home-rankings"')[1].split("</details>")[0];
    expect(rankings.match(/<th scope="row">/g)).toHaveLength(50);
    expect(rankings).toContain("Florida");
  });

  it("pairs each scrolling corridor with accurate geography, county fills, and camera rules", () => {
    const css = readFileSync(new URL("./home.css", import.meta.url), "utf8");
    expect(html).toContain("Statewide · Palm Beach and Collier counties");
    expect(html).toContain(">Palm Beach<");
    expect(html).toContain(">Collier<");
    expect(html).toContain('fill-rule="evenodd"');
    for (const id of ["space-coast", "south-florida", "migration"]) {
      expect(html).toContain(`data-corridor="${id}"`);
      expect(html).toContain(`class="map-${id}"`);
      expect(css).toMatch(new RegExp(`\\[data-active="${id}"\\][^{]*\\.map-${id}`));
      expect(css).toMatch(new RegExp(`\\[data-active="${id}"\\]\\s+\\.home-camera\\s*\\{[^}]*transform:\\s*translate\\(`));
    }
    expect(css).toContain("transform-box: view-box;");
  });
});
