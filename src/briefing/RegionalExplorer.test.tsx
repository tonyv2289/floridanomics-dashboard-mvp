import { createCanvas, Path2D } from "@napi-rs/canvas";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import economy from "../../public/data/regional-economy.json";
import { boundaries } from "../counties/boundaries";
import { countyUrl } from "../counties/paths";
import { REGION_COUNTIES } from "../regions/geographies";
import { REGIONAL_PROFILES } from "../regions/profiles";
import { RegionalExplorer } from "./RegionalExplorer";

function render(id: string) {
  vi.stubGlobal("window", { location: { search: "?view=briefing&region=" + id } });
  return renderToStaticMarkup(createElement(RegionalExplorer));
}

afterEach(() => vi.unstubAllGlobals());

describe("briefing region explorer", () => {
  it("falls back to the first profile without reflecting unrecognized IDs", () => {
    const html = render("unknown-region");
    expect(html).toContain("<h2>Space Coast</h2>");
    expect(html).not.toContain("unknown-region");
    expect(html.match(/class="regional-label"/g)).toHaveLength(8);
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
  });

  it("places every marker inside one of its actual benchmark counties", () => {
    const ctx = createCanvas(480, 480).getContext("2d");
    const html = render("space-coast");
    const pins = [...html.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="12" class="regional-halo"/g)];
    expect(pins).toHaveLength(8);
    REGIONAL_PROFILES.forEach(({ id }, i) => {
      const [, x, y] = pins[i];
      const inside = REGION_COUNTIES[id].some((c) =>
        ctx.isPointInPath(new Path2D(boundaries[c.fips]), Number(x) - 14, Number(y) - 37, "evenodd"),
      );
      expect(inside, id).toBe(true);
    });
  });

  it.each(REGIONAL_PROFILES)(
    "links $id to the correct illustration, profile, Atlas, and source rows",
    ({ id }) => {
      const html = render(id);
      const table = html.split("<tbody>")[1].split("</tbody>")[0];
      expect(html).toContain("/landmarks/" + id + ".webp");
      expect(html).toContain("/regions/" + id + "/");
      expect(html).toContain("?view=atlas&amp;region=" + id);
      expect(html).toContain(economy.sourceUrl);
      expect(html).toContain(economy.period);
      expect(html).toContain(
        new Date(economy.employmentMonth).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          timeZone: "UTC",
        }),
      );
      expect(table.match(/<tr>/g)).toHaveLength(REGION_COUNTIES[id].length);
      for (const county of REGION_COUNTIES[id]) {
        const data = economy.counties.find((c) => c.fips === county.fips)!;
        expect(table).toContain(countyUrl("/", county));
        expect(table).toContain(data.jobs.toLocaleString("en-US"));
        expect(table).toContain("$" + data.weeklyWage.toLocaleString("en-US"));
        const change = data.employmentChangePercent;
        expect(table).toContain(change == null ? "N/A" : (change > 0 ? "+" : "") + change.toFixed(1) + "%");
      }
      expect(html).not.toMatch(/undefined|NaN|Invalid Date/);
    },
  );
});
