import { useEffect, useSyncExternalStore } from "react";
import { Directory, Profile } from "./CountyPages";
import { counties, slug, countyUrl, keys } from "./facts";
import "./counties.css";

// Static HTML always describes the county alone. Apply comparison and metric
// parameters once React has attached to that HTML.
const subscribe = () => () => {};
const query = () => window.location.search;
const staticQuery = () => "";

export default function CountyRoute() {
  const base = import.meta.env.BASE_URL;
  const path = window.location.pathname.match(/\/counties(?:\/([^/]+))?\/?$/)?.[1];
  const selected = counties.find((c) => slug(c) === path);
  const search = useSyncExternalStore(subscribe, query, staticQuery);
  const params = new URLSearchParams(search);
  const peer = params.get("compare");
  const compare = counties.find((c) => c.fips === peer && c !== selected);
  useEffect(() => {
    document.title =
      (selected ? selected.name + " County" : path ? "County not found" : "Ask Floridanomics") +
      " | Floridanomics";
  }, [selected, path]);
  const initial = keys.find((k) => k === params.get("metric"));
  if (selected)
    return <Profile key={peer + "/" + initial} initial={initial} base={base} c={selected} compare={compare} />;
  if (path)
    return (
      <main id="county-main" className="cx home-wrap">
        <h1>County not found</h1>
        <a href={countyUrl(base)}>Browse all counties</a>
      </main>
    );
  return <Directory key={initial} base={base} initial={initial} />;
}
