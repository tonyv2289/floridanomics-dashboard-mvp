import { useEffect, useRef } from "react";

export const MAX_PARALLAX_TRAVEL = 24;

export function clampedProgress(distance: number, extent: number): number {
  if (!Number.isFinite(distance) || !Number.isFinite(extent) || extent <= 0) return 0;
  return Math.min(1, Math.max(0, distance / extent));
}

export function depthTranslation(progress: number, depth: number, reduced: boolean): number {
  if (reduced || !Number.isFinite(depth)) return 0;
  const clampedDepth = Math.max(-MAX_PARALLAX_TRAVEL, Math.min(MAX_PARALLAX_TRAVEL, depth));
  const fraction = clampedProgress(progress, 1);
  return fraction ? fraction * clampedDepth : 0;
}

// The last chapter to cross the reading line owns it until its successor arrives.
// Returns -1 while the first chapter is still below the reading line (for example, in the cover).
export function activeChapter(tops: readonly number[], line: number): number {
  if (!tops.length) return -1;
  for (let i = tops.length - 1; i >= 0; i--) {
    if (tops[i] <= line) return i;
  }
  return -1;
}

export interface ParallaxWindow {
  innerHeight: number;
  matchMedia?: (query: string) => MediaQueryList;
  requestAnimationFrame?: (cb: FrameRequestCallback) => number;
  cancelAnimationFrame?: (id: number) => void;
  IntersectionObserver?: typeof IntersectionObserver;
  ResizeObserver?: typeof ResizeObserver;
  addEventListener: Window["addEventListener"];
  removeEventListener: Window["removeEventListener"];
}

export function attachScrollParallax(page: HTMLElement, win: ParallaxWindow = window): () => void {
  if (!win.matchMedia || !win.requestAnimationFrame || !win.cancelAnimationFrame || !win.IntersectionObserver) {
    return () => {};
  }

  const reduced = win.matchMedia("(prefers-reduced-motion: reduce)");
  const desktop = win.matchMedia("(min-width: 901px)");
  const chapters = Array.from(page.querySelectorAll<HTMLElement>("[data-chapter]"));
  const links = Array.from(page.querySelectorAll<HTMLAnchorElement>("[data-jump]"));
  const flows = Array.from(page.querySelectorAll<HTMLElement>("[data-corridor]"));
  const stage = page.querySelector<HTMLElement>(".home-stage");
  const planes = Array.from(page.querySelectorAll<HTMLElement>("[data-depth]"));
  const visible = new Set<Element>();
  let frame: number | undefined;
  let current = -2;

  const isParallaxDisabled = () => reduced.matches || !desktop.matches;

  function update() {
    frame = undefined;
    const height = win.innerHeight;
    const top = (el: Element) => el.getBoundingClientRect().top;
    const next = activeChapter(chapters.map(top), height * 0.32);
    const activeFlowIndex = activeChapter(flows.map(top), height * 0.5);
    const flow = flows[activeFlowIndex >= 0 ? activeFlowIndex : 0];
    const disabled = isParallaxDisabled();

    // Measure untransformed parents first so plane offsets never feed back into layout reads.
    const offsets = new Map<Element, number>();
    if (!disabled) {
      for (const parent of visible) {
        const rect = parent.getBoundingClientRect();
        const entry = parent.hasAttribute("data-traverse") ? height : 0;
        offsets.set(parent, clampedProgress(entry - rect.top, entry + rect.height));
      }
    }

    if (next !== current) {
      current = next;
      const activeId = next >= 0 ? "#" + chapters[next]?.id : "";
      for (const link of links) {
        if (activeId && link.hash === activeId) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    }
    if (stage && flow && stage.dataset.active !== flow.dataset.corridor) {
      stage.dataset.active = flow.dataset.corridor;
    }
    for (const plane of planes) {
      if (disabled) {
        plane.style.removeProperty("--shift");
        continue;
      }
      const parent = plane.parentElement;
      const progress = parent ? offsets.get(parent) : undefined;
      if (progress === undefined) continue;
      const y = depthTranslation(progress, Number(plane.dataset.depth), false);
      plane.style.setProperty("--shift", y.toFixed(2) + "px");
    }
  }

  function schedule() {
    if (frame === undefined && win.requestAnimationFrame) {
      frame = win.requestAnimationFrame(update);
    }
  }

  const observer = new win.IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        if (entry.target.hasAttribute("data-reveal")) {
          entry.target.setAttribute("data-entered", "");
          observer.unobserve(entry.target);
        } else {
          visible.add(entry.target);
        }
      } else {
        visible.delete(entry.target);
      }
    }
    schedule();
  });

  const observedParents = new Set<Element>();
  for (const plane of planes) {
    if (plane.parentElement && !observedParents.has(plane.parentElement)) {
      observedParents.add(plane.parentElement);
      observer.observe(plane.parentElement);
    }
  }
  for (const group of page.querySelectorAll("[data-reveal]")) observer.observe(group);

  const resizeObserver = win.ResizeObserver ? new win.ResizeObserver(schedule) : null;
  resizeObserver?.observe(page);

  const configure = () => {
    page.toggleAttribute("data-motion", !reduced.matches);
    if (isParallaxDisabled()) {
      for (const plane of planes) plane.style.removeProperty("--shift");
    }
    schedule();
  };

  configure();
  reduced.addEventListener?.("change", configure);
  desktop.addEventListener?.("change", configure);
  win.addEventListener("scroll", schedule, { passive: true });
  win.addEventListener("resize", schedule);
  page.addEventListener("toggle", schedule, true);

  return () => {
    observer.disconnect();
    resizeObserver?.disconnect();
    reduced.removeEventListener?.("change", configure);
    desktop.removeEventListener?.("change", configure);
    win.removeEventListener("scroll", schedule);
    win.removeEventListener("resize", schedule);
    page.removeEventListener("toggle", schedule, true);
    if (frame !== undefined && win.cancelAnimationFrame) win.cancelAnimationFrame(frame);
  };
}

export function useScrollParallax() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const page = root.current;
    if (!page || typeof window === "undefined") return;
    return attachScrollParallax(page, window);
  }, []);

  return root;
}
