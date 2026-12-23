import { afterEach, describe, expect, it, vi } from "vitest";

import { lid } from "@/lib/lid";
import { isMotionOff, setMotion } from "@/lib/motion";

const system = (reduce: boolean) =>
  vi.stubGlobal("matchMedia", () => ({ matches: reduce, addEventListener() {}, removeEventListener() {} }));

describe("motion", () => {
  afterEach(() => {
    window.localStorage.clear();
    vi.unstubAllGlobals();
  });

  it("follows the system setting when the footer switch was never used", () => {
    system(true);
    expect(isMotionOff()).toBe(true);
    system(false);
    expect(isMotionOff()).toBe(false);
  });

  it("lets the footer switch win over the system setting", () => {
    system(true);
    setMotion(true);
    expect(isMotionOff()).toBe(false);
    system(false);
    setMotion(false);
    expect(isMotionOff()).toBe(true);
  });
});

describe("lid", () => {
  it("is a flat line when closed and no clip at all when open", () => {
    expect(lid(0)).toMatch(/^polygon\(-40\.0% 50\.00%/);
    expect(lid(0).match(/ 50\.00%/g)?.length).toBe(26);
    expect(lid(1)).toBe("none");
  });
});
