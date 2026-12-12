import * as React from "react";

export type SiteSection = "briefing" | "regions" | "industry" | "policy" | "sources" | "counties";

const SITE_SECTIONS: Array<{ id: SiteSection; label: string; query: string }> = [
  { id: "briefing", label: "Briefing", query: "?view=briefing" },
  { id: "regions", label: "Regions", query: "?view=atlas" },
  { id: "counties", label: "Counties", query: "counties/" },
  { id: "industry", label: "Industry & Investment", query: "?view=dashboard&tab=competition" },
  { id: "policy", label: "Policy", query: "?view=dashboard&tab=policy" },
  { id: "sources", label: "Sources", query: "?view=dashboard&tab=evidence" },
];

export function SiteNav({ active, base = import.meta.env.BASE_URL }: { active: SiteSection | "home"; base?: string }) {
  const [open, setOpen] = React.useState(false);
  const toggle = React.useRef<HTMLButtonElement>(null);
  return (
    <header className="site-header" onBlur={(e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
    }} onKeyDown={(e) => {
      if (open && e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }}>
      <div className="site-inner">
        <a className="site-wordmark" href={base} aria-label="Floridanomics home">
          <img width="38" height="38" src={base + "favicon.svg"} alt="" />
          FLORIDA<span>NOMICS</span>
        </a>
        <button type="button" className="site-menu" ref={toggle} aria-controls="site-links"
          aria-expanded={open} onClick={() => setOpen(!open)}>
          Menu <svg width="18" height="18" aria-hidden="true" viewBox="0 0 18 18"><path stroke="currentColor" strokeWidth="1.5" d={open ? "M3 3l12 12M3 15L15 3" : "M1 5h16M1 12h16"}/></svg>
        </button>
        <nav id="site-links" aria-label="Main navigation">
          {SITE_SECTIONS.map(({id,label,query}) => (
            <a key={id} href={base + query} aria-current={active === id ? "page" : undefined}>{label}</a>
          ))}
          <a className="site-news" href="https://floridanomics.substack.com/" target="_blank" rel="noreferrer">
            Newsletter <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
