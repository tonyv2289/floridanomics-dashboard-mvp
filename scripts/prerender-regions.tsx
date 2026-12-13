import { mkdir, readFile, writeFile } from "node:fs/promises";
import { Suspense } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { RegionProfile } from "../src/regions/RegionProfile";
import { SiteNav } from "../src/components/SiteNav";
import { REGIONAL_PROFILES, regionalPath } from "../src/regions/profiles";
import type { RegionalEconomy } from "../src/regions/geographies";
import { prepareMaps } from "./art/relief";
import { cardWriter } from "./art/cards";
import { withRegionContent, withRegionMetadata } from "./lib/region-html";

const base = process.env.VITE_BASE_PATH || "/floridanomics-dashboard-mvp/";
if (!/^\/[a-zA-Z0-9_/-]*\/$/.test(base) && base !== "/") throw new Error("Unsupported public base path");
const origin = "https://www.floridanomics.com";
const template = await readFile("dist/index.html", "utf8");
const economy = JSON.parse(await readFile("public/data/regional-economy.json", "utf8")) as RegionalEconomy;
const manifest = JSON.parse(await readFile("dist/.vite/manifest.json", "utf8")) as Record<string, { css?: string[] }>;
const style = manifest["src/regions/RegionRoute.tsx"]?.css;
if (!style?.length) throw new Error("Missing regional stylesheet in build manifest");

const render = prepareMaps("dist");
const cards = await cardWriter();
for (const profile of REGIONAL_PROFILES) {
  const url = `${origin}${regionalPath(profile.id)}`;
  const directory = `dist/regions/${profile.id}`;
  await mkdir(directory, { recursive: true });
  const image = await cards.region(directory, url, profile, economy);
  let html = withRegionMetadata(template, { title: profile.title, description: profile.description, url, image });
  const content = renderToStaticMarkup(<div className="compare-frame"><a className="v3-skip-link" href="#region-main">Skip to content</a><SiteNav active="regions" base={base} /><RegionProfile profile={profile} economy={economy} base={base} /></div>);
  html = withRegionContent(html, content, style.map((file) => `${base}${file}`));
  await writeFile(`${directory}/index.html`, html);
}
console.log(`Pre-rendered ${REGIONAL_PROFILES.length} shareable regional pages with individual metadata and source-linked content.`);

const { Directory, Profile } = await import("../src/counties/CountyPages");
const { counties, countyUrl, current, jobMonth, metrics, slug } = await import("../src/counties/facts");
const countyStyles = manifest["src/counties/CountyRoute.tsx"]?.css;
if(!countyStyles?.length) throw Error("Missing county page stylesheet");
const sitemap = await readFile("dist/sitemap.xml","utf8");
const urls: string[] = [];
for(const county of [undefined, ...counties]){
  const url = origin + countyUrl("/",county);
  const title = county ? county.name+" County" : "Florida county explorer";
  const description = county
    ? [title+" GDP and real growth for "+metrics.gdp.period,"income per capita","payroll jobs for "+jobMonth,"weekly wages for "+current.period,"population, migration, housing, permits, and bridges."].join(", ")
    : "Map GDP, real growth, income per capita, unemployment, and wages across all 67 Florida counties. Compare counties and download the data.";
  const folder = "dist/counties/"+(county?slug(county):"");
  await mkdir(folder,{recursive:true});
  const image = county ? await cards.county(folder, url, county, render([county.fips])) : undefined;
  const html = withRegionMetadata(template,{title,description,url,image});
  const content = renderToString(<div className="compare-frame"><a href="#county-main" className="v3-skip-link">Skip to content</a><SiteNav active="counties" base={base}/><Suspense fallback={null}>{county?<Profile c={county} base={base}/>:<Directory base={base}/>}</Suspense></div>);
  const page=withRegionContent(html,content,countyStyles.map(s=>base+s));
  await writeFile(folder+"/index.html",page);
  urls.push("  <url><loc>"+url+"</loc></url>");
}
await writeFile("dist/sitemap.xml",sitemap.replace("</urlset>",urls.join("\n")+"\n</urlset>"));
console.log("Rendered the county directory and "+counties.length+" profiles.");
