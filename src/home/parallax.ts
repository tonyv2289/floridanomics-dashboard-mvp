import { useEffect, useRef } from "react";

export function clampedProgress(distance: number, extent: number): number {
  if (!Number.isFinite(distance) || !Number.isFinite(extent) || extent <= 0) return 0;
  return Math.min(1, Math.max(0, distance / extent));
}

export function depthTranslation(progress: number, depth: number, reduced: boolean): number {
  if (reduced || !Number.isFinite(depth)) return 0;
  const fraction = clampedProgress(progress, 1);
  return fraction ? fraction * depth : 0;
}

// The last chapter to cross the reading line owns it until its successor arrives.
export function activeChapter(tops: readonly number[], line: number): number {
  if (!tops.length) return -1;
  for (let i = tops.length - 1; i > 0; i--) {
    if (tops[i] <= line) return i;
  }
  return 0;
}

export function useScrollParallax() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const page = root.current;
    if (!page || typeof window === "undefined" || !window.matchMedia ||
        !window.requestAnimationFrame || !window.IntersectionObserver) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const chapters = Array.from(page.querySelectorAll<HTMLElement>("[data-chapter]"));
    const links = Array.from(page.querySelectorAll<HTMLAnchorElement>("[data-jump]"));
    const flows = Array.from(page.querySelectorAll<HTMLElement>("[data-corridor]"));
    const stage = page.querySelector<HTMLElement>(".home-stage");
    const planes = Array.from(page.querySelectorAll<HTMLElement | SVGElement>("[data-depth]"));
    const visible = new Set<Element>();
    let frame: number | undefined;
    let current = -1;

    function update() {
      frame = undefined;
      const height = window.innerHeight;
      const top = (el: Element) => el.getBoundingClientRect().top;
      const next = activeChapter(chapters.map(top), height * 0.32);
      const flow = flows[activeChapter(flows.map(top), height * 0.5)];
      // Measure untransformed parents first. All planes in a map share one origin.
      const offsets = new Map<Element, number>();
      for (const parent of visible) {
        if (reduced.matches) break;
        const rect = parent.getBoundingClientRect();
        const entry = parent.hasAttribute("data-traverse") ? height : 0;
        offsets.set(parent, clampedProgress(entry - rect.top, entry + rect.height));
      }

      if (next !== current) {
        current = next;
        for (const link of links) {
          if (link.hash === "#" + chapters[next]?.id) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        }
      }
      if (stage && flow && stage.dataset.active !== flow.dataset.corridor) {
        stage.dataset.active = flow.dataset.corridor;
      }
      for (const plane of planes) {
        const progress = offsets.get(plane.parentElement!);
        if (progress === undefined) continue;
        const y = depthTranslation(progress, Number(plane.dataset.depth), reduced.matches);
        plane.style.setProperty("--shift", y.toFixed(2) + "px");
      }
    }

    function schedule() {
      if (frame === undefined) frame = window.requestAnimationFrame(update);
    }

    const observer = new IntersectionObserver((entries) => {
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
    for (const plane of planes) observer.observe(plane.parentElement!);
    for (const group of page.querySelectorAll("[data-reveal]")) observer.observe(group);

    const configure = () => {
      page.toggleAttribute("data-motion", !reduced.matches);
      if (reduced.matches) {
        for (const plane of planes) plane.style.removeProperty("--shift");
      }
      schedule();
    };

    configure();
    reduced.addEventListener?.("change", configure);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    page.addEventListener("toggle", schedule, true);
    return () => {
      observer.disconnect();
      reduced.removeEventListener?.("change", configure);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      page.removeEventListener("toggle", schedule, true);
      if (frame !== undefined) window.cancelAnimationFrame(frame);
    };
  }, []);

  return root;
}
