import { describe, expect, it } from "vitest";
import { activeChapter, clampedProgress, depthTranslation } from "./parallax";

describe("scroll progress", () => {
  it.each([
    [-100, 400, 0], [0, 400, 0], [100, 400, 0.25], [400, 400, 1], [900, 400, 1],
    [1, 0, 0], [0, 0, 0], [2, -1, 0], [NaN, 100, 0], [2, Infinity, 0],
  ])("maps %i pixels over %i to %f", (distance, extent, expected) => {
    expect(clampedProgress(distance, extent)).toBe(expected);
  });
});

describe("depth translation", () => {
  it("limits both directions to the plane's travel", () => {
    expect(depthTranslation(0.25, 16, false)).toBe(4);
    expect(depthTranslation(0.25, -16, false)).toBe(-4);
    expect(depthTranslation(-1, -16, false)).toBe(0);
    expect(depthTranslation(2, 16, false)).toBe(16);
    expect(depthTranslation(1, NaN, false)).toBe(0);
  });

  it.each([-1, 0, 0.5, 1, 2, NaN])("leaves every plane still at %f under reduced motion", progress => {
    expect(depthTranslation(progress, -10, true)).toBe(0);
    expect(depthTranslation(progress, 14, true)).toBe(0);
  });
});

describe("active chapter", () => {
  it("handles missing or single chapters", () => {
    expect(activeChapter([], 100)).toBe(-1);
    expect(activeChapter([500], 100)).toBe(0);
  });

  it("clamps at either end and switches precisely at the reading line", () => {
    const tops = [20, 500, 1300];
    expect(activeChapter(tops, -10)).toBe(0);
    expect(activeChapter(tops, 499.9)).toBe(0);
    expect(activeChapter(tops, 500)).toBe(1);
    expect(activeChapter(tops, 2000)).toBe(2);
    expect(activeChapter([-2000, -100, 450], 400)).toBe(1);
  });

  it("skips a collapsed chapter at the same position", () => {
    expect(activeChapter([0, 300, 300], 300)).toBe(2);
  });
});
