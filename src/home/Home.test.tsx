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

  it("links the chapters, desk, and full national ledger", () => {
    for (const id of ["desk", "labor", "climb", "flows"]) {
      expect(html).toContain('href="#' + id + '"');
      expect(html).toContain('id="' + id + '"');
    }
    for (const tab of ["brief", "capex", "policy#edr-revenues", "ecosystem", "competition", "evidence"]) {
      expect(html).toContain('?view=dashboard&amp;tab=' + tab + '"');
    }
    for (const route of ["?view=briefing", "?view=atlas", "counties/#county-map"]) {
      expect(html).toContain(route + '"');
    }
    const rankings = html.split('class="home-rankings"')[1].split("</details>")[0];
    expect(rankings.match(/<th scope="row">/g)).toHaveLength(50);
    expect(rankings).toContain("Florida");
  });

  it("pairs each scrolling corridor with its map highlight and camera position", () => {
    const css = readFileSync(new URL("./home.css", import.meta.url), "utf8");
    for (const id of ["space-coast", "south-florida", "southwest"]) {
      expect(html).toContain(`data-corridor="${id}"`);
      expect(html).toContain(`class="map-${id}"`);
      expect(css).toContain(`[data-active="${id}"] .home-camera > .map-${id}`);
      expect(css).toContain(`[data-active="${id}"] .home-camera { transform:`);
    }
  });
});
