import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { loadImage } from "@napi-rs/canvas";
import { countyStory, regionalStory } from "./art/cards";
import economy from "../public/data/regional-economy.json";
import { REGIONAL_PROFILES } from "../src/regions/profiles";

const base = process.env.VITE_BASE_PATH || "/floridanomics-dashboard-mvp/";
const root = await readFile("dist/index.html", "utf8");
assert(root.includes('property="og:image" content="https://www.floridanomics.com/og.png"'), "Missing evergreen sharing card");
assert((await stat("dist/og.png")).size > 10000, "Sharing card is missing or empty");
const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const pages = [root];
const revisions = new Set<string>();
async function verifyCard(html: string, url: string, alt: string) {
  const bytes = await readFile("dist" + new URL(url).pathname + "share.jpg");
  const revision = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
  assert(!revisions.has(revision), url + " duplicated sharing image");
  revisions.add(revision);
  assert(bytes.length > 10000 && bytes.length < 500000 && bytes.readUInt16BE(0) === 0xffd8, url);
  const { width, height } = await loadImage(bytes);
  assert.deepEqual([width, height], [1200, 630], url);
  const image = url + "share.jpg?v=" + revision;
  for (const tag of ['property="og:image"', 'name="twitter:image"']) {
    assert.equal(html.split("<meta " + tag).length, 2, url + " duplicate or missing image");
    assert(html.includes(tag + ' content="' + image + '"'), url + " sharing URL");
    assert(html.includes(tag.slice(0,-1) + ':alt" content="' + escape(alt) + '"'), url + " alt");
  }
  assert(!/undefined|null|NaN|Invalid Date/.test(alt), url + " invalid card data");
  assert(html.includes('name="twitter:card" content="summary_large_image"'), url);
  assert(html.includes('property="og:image:width" content="1200"') && html.includes('property="og:image:height" content="630"'), url);
}
for (const id of ["florida", ...REGIONAL_PROFILES.map(p => p.id)]) {
  const bytes = await readFile("dist/relief/" + id + ".webp");
  assert(bytes.length < 120000 && bytes.toString("ascii", 8, 12) === "WEBP", id + " map");
  const { width, height } = await loadImage(bytes);
  assert.deepEqual([width, height], [960, 960], id);
}
for (const profile of REGIONAL_PROFILES) {
  const html = await readFile(`dist/regions/${profile.id}/index.html`, "utf8");
  const url = `https://www.floridanomics.com/regions/${profile.id}/`;
  assert(html.includes(`<title>${escape(profile.title)} | Floridanomics</title>`), `${profile.id}: wrong title`);
  assert(html.includes(`rel="canonical" href="${url}"`), `${profile.id}: wrong canonical`);
  assert(html.includes(`property="og:url" content="${url}"`), `${profile.id}: wrong sharing URL`);
  assert(html.includes(`name="description" content="${escape(profile.description)}"`), `${profile.id}: wrong description`);
  await verifyCard(html, url, regionalStory(profile, economy).alt);
  assert(html.includes('src="' + base + 'relief/' + profile.id + '.webp"'), url + " missing locator");
  assert(html.includes('id="region-main"') && html.includes("Selected County Benchmarks"), `${profile.id}: missing pre-rendered content`);
  assert(!html.includes('class="region-anchor-grid"></div>'), `${profile.id}: empty anchor section`);
  assert((html.match(/aria-current="page"/g) ?? []).length === 1, `${profile.id}: navigation selection`);
  pages.push(html);
}
const { counties, countyUrl, current, metrics, shortValue, value, slug } = await import("../src/counties/facts");
const sitemap = await readFile("dist/sitemap.xml","utf8");
assert.equal(new Set(counties.map(slug)).size,67);
for(const county of [undefined,...counties]) {
  const html=await readFile("dist/counties/"+(county?slug(county)+"/":"")+"index.html","utf8");
  const url="https://www.floridanomics.com"+countyUrl("/",county);
  assert(html.includes('rel="canonical" href="'+url+'"') && sitemap.includes("<loc>"+url+"</loc>"), url);
  assert(html.includes('id="county-main"') && html.includes(county?county.name+" County":"Ask Floridanomics"), url);
  assert(html.includes('id="county-map"') && html.includes(metrics.gdp.url), url);
  assert(!html.includes("data-msg=") && html.includes("Income flows") && html.includes("GDP/person"), url);
  if(county) {
    await verifyCard(html, url, countyStory(county).alt);
    assert(html.includes(current.period) && html.includes(current.sourceUrl), url);
    for(const k of ["gdp", "realGrowth", "income", "unemployment", "agi", "burden", "startups", "applications"] as const) {
      assert(html.includes(shortValue(k,value(county,k))) && html.includes(metrics[k].period) && html.includes(metrics[k].url), url+" "+k);
    }
  }
  pages.push(html);
}
assert.equal(revisions.size, 75);
const assets = new Set<string>();
for (const html of pages) {
  assert(html.includes('http-equiv="Content-Security-Policy"'), "Missing document security policy");
  assert(!html.includes("%BASE_URL%") && !html.includes("%VITE_PUBLIC_URL%"), "Unresolved template value");
  for (const match of html.matchAll(/(?:src|href)="([^"?#]+)"/g)) {
    if (!match[1].startsWith(base)) continue;
    const path = match[1].slice(base.length);
    if (path.startsWith("assets/") || path === "favicon.svg" || path === "data/florida-economy.json") assets.add(path);
  }
}
for (const asset of assets) assert((await stat(`dist/${asset}`)).isFile(), `Missing asset: ${asset}`);
console.log(`Verified ${revisions.size} unique cards, homepage sharing metadata, ${REGIONAL_PROFILES.length} regional pages, the directory, all 67 county pages, security policies and ${assets.size} referenced assets.`);
