import { describe, expect, it, vi } from "vitest";
import { DATES, lineMoments, STEP_SOUNDS, watchLine } from "@/lib/lineScore";
import * as instrument from "@/lib/beast/soundscape";
import { gsap } from "@/lib/gsap";

describe("the line sings", () => {
  it("answers each date and step in the brief's order, once going down", () => {
    expect(DATES).toEqual(["idea", "pulse", "gold", "ember", "volt", "crown"]);
    expect(STEP_SOUNDS).toEqual(["replay", "play", "live", "time"]);
    const heard: number[] = [];
    const cross = lineMoments([0.03, 0.28, 0.53, 0.78], (i) => heard.push(i));
    cross(0, true);
    for (const p of [0.1, 0.1, 0.3, 0.6, 0.8, 1]) cross(p, true);
    expect(heard).toEqual([0, 1, 2, 3]);
    cross(0, true);
    expect(heard).toEqual([0, 1, 2, 3]);
  });
  it("consumes unseen and navigation crossings without playing them on arrival", () => {
    const heard: number[] = [];
    const cross = lineMoments([0.1, 0.3, 0.6], (i) => heard.push(i));
    cross(0, false);
    cross(0.5, false);
    cross(0.5, true);
    cross(0.7, true);
    expect(heard).toEqual([2]);
  });
  it("silences the voice within half a second of stopping, offscreen and in calm mode; releases it on exit", () => {
    const frame = vi.fn(),
      stop = vi.fn();
    vi.spyOn(instrument, "lineVoice").mockReturnValue({ frame, stop });
    const add = vi.spyOn(gsap.ticker, "add").mockImplementation((callback) => callback);
    const remove = vi.spyOn(gsap.ticker, "remove");
    const clock = vi.spyOn(performance, "now").mockReturnValue(0);
    const el = document.createElement("div");
    const rect = vi
      .spyOn(el, "getBoundingClientRect")
      .mockReturnValue({ top: 0, bottom: 500 } as DOMRect);
    window.localStorage.setItem("beastfx-motion", "on");
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
    const voice = watchLine(
      el,
      () => 0.2,
      () => -0.3,
    );
    const tick = add.mock.calls[0][0];
    Object.defineProperty(window, "scrollY", { value: 20, configurable: true });
    tick(0, 16, 1, 0);
    expect(frame).toHaveBeenLastCalledWith(0.016, true);
    clock.mockReturnValue(100);
    tick(0.1, 16, 2, 0);
    expect(frame).toHaveBeenLastCalledWith(0.016, false);
    rect.mockReturnValue({ top: 2000, bottom: 2500 } as DOMRect);
    expect(voice.seen()).toBe(false);
    rect.mockReturnValue({ top: 0, bottom: 500 } as DOMRect);
    window.localStorage.setItem("beastfx-motion", "off");
    expect(voice.seen()).toBe(false);
    voice.stop();
    expect(remove).toHaveBeenCalledWith(tick);
    expect(stop).toHaveBeenCalledOnce();
    window.localStorage.clear();
    vi.restoreAllMocks();
  });
});
