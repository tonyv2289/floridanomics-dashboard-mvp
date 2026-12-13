import { createCanvas, GlobalFonts, loadImage, type Canvas, type Image, type SKRSContext2D } from "@napi-rs/canvas";
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { format, int, metrics, shortValue, value, type County } from "../../src/counties/facts";
import { featuredIndustry, sectors } from "../../src/counties/overlays";
import { REGION_COUNTIES, type RegionalEconomy } from "../../src/regions/geographies";
import type { RegionalProfile } from "../../src/regions/profiles";

export function countyStory(county: County) {
  const title = county.name + " County";
  const row = featuredIndustry(county.fips);
  if (row) {
    const sector = sectors[row.key];
    const metric = format(row.key, row.lq);
    const date = metrics[row.key].period;
    return {
      title, subtitle: sector, metric, meaning: "the national share of jobs",
      detail: int(row.jobs) + " private-sector jobs in this industry",
      source: "BLS QCEW", date,
      alt: `${title}, ${date}. ${sector} accounted for ${metric} the national share of jobs. ${int(row.jobs)} private-sector jobs in this industry. BLS QCEW.`,
    };
  }
  const gdp = value(county, "gdp");
  const growth = value(county, "realGrowth");
  if (gdp == null || !Number.isFinite(gdp) || growth == null || !Number.isFinite(growth)) {
    throw Error("Missing county GDP for " + county.fips);
  }
  const metric = shortValue("gdp", gdp);
  const date = metrics.gdp.period;
  const detail = "Annual real GDP growth · " + format("realGrowth", growth);
  return {
    title, subtitle: "Gross domestic product", metric, meaning: "in current dollars",
    detail, source: "BEA", date,
    alt: `${title}, ${date}. GDP of ${metric} in current dollars. ${detail}. BEA.`,
  };
}

export function regionalStory(profile: RegionalProfile, economy: RegionalEconomy) {
  const rows = REGION_COUNTIES[profile.id].map(({ fips, name }) => {
    const row = economy.counties.find(c => c.fips === fips);
    if (!row || row.name !== name || !Number.isInteger(row.jobs) || row.jobs < 0) throw Error("Missing benchmark: " + fips);
    return { county: name + " County", jobs: int(row.jobs) };
  });
  const date = new Date(economy.employmentMonth).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const alt = profile.title + ". Benchmark payroll jobs, " + date + ". " +
    rows.map(r => r.county + " " + r.jobs).join(". ") + ". BLS QCEW.";
  return { title: profile.title, rows, date, alt };
}

const white = "#f1f6ff", muted = "#bed0e2", sun = "#ff9247";
function line(ctx: SKRSContext2D, text: string, x: number, y: number, size: number,
              max: number, color = white, display = false) {
  // Fit the actual glyphs, including long county and sector names.
  for (let px = size; px >= 20; px--) {
    ctx.font = `700 ${px}px ${display ? "FNSora" : "FNManrope"}`;
    ctx.letterSpacing = display ? (-px * .035) + "px" : "0px";
    const width = ctx.measureText(text).width;
    if (width <= max) {
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      return width;
    }
  }
  throw Error("Sharing card overflows: " + text);
}

export async function cardWriter() {
  for (const [font, alias] of [["sora", "FNSora"], ["manrope", "FNManrope"]]) {
    if (!GlobalFonts.registerFromPath(`node_modules/@fontsource/${font}/files/${font}-latin-700-normal.woff2`, alias)) {
      throw Error("Missing brand typeface: " + font);
    }
  }
  const mark = await loadImage("public/favicon.svg");
  const card = createCanvas(1200, 630);
  const ctx = card.getContext("2d");

  function frame(map: Canvas | Image, source: string, date: string) {
    ctx.fillStyle = "#050f1e";
    ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = "#112239";
    for (let x = 600; x < 1200; x += 50) ctx.fillRect(x, 0, 1, 550);
    for (let y = 0; y < 550; y += 50) ctx.fillRect(600, y, 600, 1);
    ctx.drawImage(mark, 54, 29, 48, 48);
    const width = line(ctx, "FLORIDA", 112, 64, 25, 180, white, true);
    line(ctx, "NOMICS", 112 + width, 64, 25, 180, sun, true);
    ctx.drawImage(map, 598, 44, 524, 524);
    ctx.fillStyle = "#31445a";
    ctx.fillRect(64, 550, 1072, 1);
    line(ctx, `Source  ·  ${source}  ·  ${date}`, 64, 595, 20, 750, muted);
    line(ctx, "floridanomics.com", 949, 595, 20, 205);
  }

  async function save(folder: string, url: string, alt: string) {
    const bytes = card.encodeSync("jpeg", 94);
    const revision = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
    await writeFile(folder + "/share.jpg", bytes);
    return { url: url + "share.jpg?v=" + revision, alt };
  }

  return {
    county(folder: string, url: string, county: County, map: Canvas) {
      const s = countyStory(county);
      frame(map, s.source, s.date);
      line(ctx, s.title, 64, 176, 55, 544, white, true);
      line(ctx, s.subtitle, 64, 228, 31, 560, muted);
      line(ctx, s.metric, 58, 380, 128, 595, sun, true);
      line(ctx, s.meaning, 64, 445, 32, 585);
      line(ctx, s.detail, 64, 497, 23, 591, muted);
      return save(folder, url, s.alt);
    },
    async region(folder: string, url: string, profile: RegionalProfile, economy: RegionalEconomy) {
      const s = regionalStory(profile, economy);
      const map = await loadImage("dist/relief/" + profile.id + ".webp");
      frame(map, "BLS QCEW", s.date);
      const titles = s.title.length > 21 ? s.title.split(" & ") : [s.title];
      titles.forEach((part, i) => line(ctx, (i ? "& " : "") + part, 64, 165 + i*58, 53, 528, white, true));
      if (s.rows.length === 1) {
        const { county, jobs } = s.rows[0];
        line(ctx, jobs, 58, 372, 119, 550, sun, true);
        line(ctx, "payroll jobs in " + county, 64, 442, 34, 565);
      } else {
        line(ctx, "Payroll jobs by benchmark county", 64, 292, 28, 560, muted);
        s.rows.forEach(({ county, jobs }, i) => {
          const y = 365 + i*67;
          line(ctx, jobs, 64, y, 42, 234, sun, true);
          line(ctx, county, 321, y-3, 27, 319);
        });
      }
      return save(folder, url, s.alt);
    },
  };
}
