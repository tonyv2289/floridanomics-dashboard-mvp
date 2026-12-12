export type AppView = "home" | "briefing" | "dashboard" | "atlas" | "region" | "counties";

const DASHBOARD_DEEP_LINKS = ["tab", "competitionView", "lens", "metric", "innovationMetric"];

export function resolveAppView(search: string, pathname = ""): AppView {
  if (/\/regions\/[^/]+\/?$/.test(pathname)) return "region";
  if (/\/counties(?:\/[^/]+)?\/?$/.test(pathname)) return "counties";
  const params = new URLSearchParams(search);
  const requestedView = params.get("view");

  if (requestedView === "atlas") {
    return "atlas";
  }

  if (requestedView === "briefing") {
    return "briefing";
  }

  if (requestedView === "dashboard" || DASHBOARD_DEEP_LINKS.some((name) => params.has(name))) {
    return "dashboard";
  }

  return "home";
}
