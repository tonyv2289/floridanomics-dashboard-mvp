import { describe, expect, it } from "vitest";
import { activeChapter, attachScrollParallax, clampedProgress, depthTranslation, MAX_PARALLAX_TRAVEL, type ParallaxWindow } from "./parallax";

describe("scroll progress", () => {
  it.each([
    [-100, 400, 0], [0, 400, 0], [100, 400, 0.25], [400, 400, 1], [900, 400, 1],
    [1, 0, 0], [0, 0, 0], [2, -1, 0], [NaN, 100, 0], [2, Infinity, 0],
  ])("maps %i pixels over %i to %f", (distance, extent, expected) => {
    expect(clampedProgress(distance, extent)).toBe(expected);
  });
});

describe("depth translation", () => {
  it("limits both directions to the plane's travel and the brand cap", () => {
    expect(depthTranslation(0.25, 16, false)).toBe(4);
    expect(depthTranslation(0.25, -16, false)).toBe(-4);
    expect(depthTranslation(-1, -16, false)).toBe(0);
    expect(depthTranslation(2, 16, false)).toBe(16);
    expect(depthTranslation(1, 60, false)).toBe(MAX_PARALLAX_TRAVEL);
    expect(depthTranslation(1, -60, false)).toBe(-MAX_PARALLAX_TRAVEL);
    expect(depthTranslation(1, NaN, false)).toBe(0);
  });

  it.each([-1, 0, 0.5, 1, 2, NaN])("leaves every plane still at %f under reduced motion", (progress) => {
    expect(depthTranslation(progress, -10, true)).toBe(0);
    expect(depthTranslation(progress, 14, true)).toBe(0);
  });
});

describe("active chapter", () => {
  it("returns -1 when chapters are missing or still below the reading line", () => {
    expect(activeChapter([], 100)).toBe(-1);
    expect(activeChapter([500], 100)).toBe(-1);
    expect(activeChapter([100], 100)).toBe(0);
  });

  it("switches precisely at the reading line and holds the final chapter", () => {
    const tops = [20, 500, 1300];
    expect(activeChapter(tops, -10)).toBe(-1);
    expect(activeChapter(tops, 20)).toBe(0);
    expect(activeChapter(tops, 499.9)).toBe(0);
    expect(activeChapter(tops, 500)).toBe(1);
    expect(activeChapter(tops, 2000)).toBe(2);
    expect(activeChapter([-2000, -100, 450], 400)).toBe(1);
  });

  it("skips a collapsed chapter at the same position", () => {
    expect(activeChapter([0, 300, 300], 300)).toBe(2);
  });
});

describe("attachScrollParallax lifecycle", () => {
  function makeEl(init: {
    id?: string;
    hash?: string;
    attrs?: Record<string, string>;
    dataset?: Record<string, string>;
    rect?: { top: number; height: number };
    parent?: ReturnType<typeof makeEl>;
  } = {}) {
    const attrs = new Map<string, string>(Object.entries(init.attrs ?? {}));
    const styles = new Map<string, string>();
    const listeners = new Map<string, Set<() => void>>();
    const el = {
      id: init.id ?? "",
      hash: init.hash ?? "",
      dataset: { ...(init.dataset ?? {}) } as Record<string, string>,
      parentElement: init.parent ?? null,
      rect: init.rect ?? { top: 0, height: 400 },
      getBoundingClientRect: () => el.rect,
      hasAttribute: (k: string) => attrs.has(k),
      getAttribute: (k: string) => attrs.get(k) ?? null,
      setAttribute: (k: string, v: string) => { attrs.set(k, v); },
      removeAttribute: (k: string) => { attrs.delete(k); },
      toggleAttribute: (k: string, force?: boolean) => {
        const next = force ?? !attrs.has(k);
        if (next) attrs.set(k, "");
        else attrs.delete(k);
        return next;
      },
      style: {
        setProperty: (k: string, v: string) => { styles.set(k, v); },
        removeProperty: (k: string) => { styles.delete(k); },
        getPropertyValue: (k: string) => styles.get(k) ?? "",
      },
      addEventListener: (type: string, fn: () => void) => {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type)!.add(fn);
      },
      removeEventListener: (type: string, fn: () => void) => {
        listeners.get(type)?.delete(fn);
      },
      listeners,
    };
    return el;
  }

  it("tracks chapters, corridors, desktop-only depth, reduced-motion toggles, resize updates, and cleanup", () => {
    const cover = makeEl({ rect: { top: -200, height: 400 } });
    const plane = makeEl({ parent: cover, dataset: { depth: "14" } });
    const reveal = makeEl({ attrs: { "data-reveal": "" } });
    const desk = makeEl({ id: "desk", rect: { top: 600, height: 300 } });
    const labor = makeEl({ id: "labor", rect: { top: 1000, height: 300 } });
    const deskLink = makeEl({ hash: "#desk" });
    const laborLink = makeEl({ hash: "#labor" });
    const spaceFlow = makeEl({ dataset: { corridor: "space-coast" }, rect: { top: 900, height: 500 } });
    const portsFlow = makeEl({ dataset: { corridor: "south-florida" }, rect: { top: 1500, height: 500 } });
    const stage = makeEl({ dataset: { active: "space-coast" } });

    const page = Object.assign(makeEl(), {
      querySelector: (selector: string) => (selector === ".home-stage" ? stage : null),
      querySelectorAll: (selector: string) => {
        if (selector === "[data-chapter]") return [desk, labor];
        if (selector === "[data-jump]") return [deskLink, laborLink];
        if (selector === "[data-corridor]") return [spaceFlow, portsFlow];
        if (selector === "[data-depth]") return [plane];
        if (selector === "[data-reveal]") return [reveal];
        return [];
      },
    });

    const mqls = new Map<string, { matches: boolean; listeners: Set<() => void> }>();
    mqls.set("(prefers-reduced-motion: reduce)", { matches: false, listeners: new Set() });
    mqls.set("(min-width: 901px)", { matches: true, listeners: new Set() });

    let ioCallback: ((entries: Array<{ target: unknown; isIntersecting: boolean }>) => void) | null = null;
    let ioDisconnected = false;
    const unobserved: unknown[] = [];
    class FakeIO {
      constructor(cb: (entries: Array<{ target: unknown; isIntersecting: boolean }>) => void) { ioCallback = cb; }
      observe() {}
      unobserve(target: unknown) { unobserved.push(target); }
      disconnect() { ioDisconnected = true; }
    }

    let roCallback: (() => void) | null = null;
    let roDisconnected = false;
    class FakeRO {
      constructor(cb: () => void) { roCallback = cb; }
      observe() {}
      disconnect() { roDisconnected = true; }
    }

    let nextFrameId = 1;
    let pendingFrame: FrameRequestCallback | null = null;
    let cancelledFrame: number | null = null;
    const winListeners = new Map<string, Set<() => void>>();

    const win: ParallaxWindow = {
      innerHeight: 1000,
      matchMedia: (query: string) => {
        const entry = mqls.get(query)!;
        return {
          get matches() { return entry.matches; },
          addEventListener: (_: string, fn: () => void) => entry.listeners.add(fn),
          removeEventListener: (_: string, fn: () => void) => entry.listeners.delete(fn),
        } as unknown as MediaQueryList;
      },
      requestAnimationFrame: (cb) => {
        pendingFrame = cb;
        return nextFrameId++;
      },
      cancelAnimationFrame: (id) => {
        cancelledFrame = id;
        pendingFrame = null;
      },
      IntersectionObserver: FakeIO as unknown as typeof IntersectionObserver,
      ResizeObserver: FakeRO as unknown as typeof ResizeObserver,
      addEventListener: ((type: string, fn: () => void) => {
        if (!winListeners.has(type)) winListeners.set(type, new Set());
        winListeners.get(type)!.add(fn);
      }) as Window["addEventListener"],
      removeEventListener: ((type: string, fn: () => void) => {
        winListeners.get(type)?.delete(fn);
      }) as Window["removeEventListener"],
    };

    const flush = () => {
      const cb = pendingFrame;
      pendingFrame = null;
      cb?.(0);
    };

    const cleanup = attachScrollParallax(page as unknown as HTMLElement, win);
    expect(page.hasAttribute("data-motion")).toBe(true);

    // Initial cover state: no chapter crossed reading line, first corridor active.
    flush();
    expect(deskLink.getAttribute("aria-current")).toBeNull();
    expect(laborLink.getAttribute("aria-current")).toBeNull();
    expect(stage.dataset.active).toBe("space-coast");

    // Reveal group and map container intersect viewport.
    ioCallback!([
      { target: reveal, isIntersecting: true },
      { target: cover, isIntersecting: true },
    ]);
    flush();
    expect(reveal.hasAttribute("data-entered")).toBe(true);
    expect(unobserved).toContain(reveal);
    expect(plane.style.getPropertyValue("--shift")).toBe("7.00px");

    // Scroll into second chapter and second corridor; resize observer refreshes too.
    desk.rect.top = -100;
    labor.rect.top = 280;
    spaceFlow.rect.top = -400;
    portsFlow.rect.top = 420;
    roCallback!();
    flush();
    expect(deskLink.getAttribute("aria-current")).toBeNull();
    expect(laborLink.getAttribute("aria-current")).toBe("location");
    expect(stage.dataset.active).toBe("south-florida");

    // Switch to mobile width: depth shift clears while chapter tracking stays active.
    const desktopMql = mqls.get("(min-width: 901px)")!;
    desktopMql.matches = false;
    for (const fn of desktopMql.listeners) fn();
    flush();
    expect(plane.style.getPropertyValue("--shift")).toBe("");
    expect(page.hasAttribute("data-motion")).toBe(true);

    // Toggle reduced motion on: data-motion clears and shift stays empty.
    desktopMql.matches = true;
    const reducedMql = mqls.get("(prefers-reduced-motion: reduce)")!;
    reducedMql.matches = true;
    for (const fn of reducedMql.listeners) fn();
    expect(page.hasAttribute("data-motion")).toBe(false);
    expect(plane.style.getPropertyValue("--shift")).toBe("");

    // Cleanup cancels pending rAF, disconnects observers, and detaches listeners.
    cleanup();
    expect(cancelledFrame).toBeGreaterThan(0);
    expect(ioDisconnected).toBe(true);
    expect(roDisconnected).toBe(true);
    expect(winListeners.get("scroll")?.size ?? 0).toBe(0);
    expect(page.listeners.get("toggle")?.size ?? 0).toBe(0);
  });
});
