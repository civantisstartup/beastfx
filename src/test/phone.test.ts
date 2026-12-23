import { describe, expect, it } from "vitest";

import { beastOnScreen } from "@/lib/beasts";
import { CAPTION_HOLD, captionNext, captionWanted } from "@/lib/captions";
import { createPacer, PIXEL_BUDGET, pixelRatio } from "@/lib/pixels";

describe("the pixel budget", () => {
  it("gives a phone 1.7 million pixels and a computer 3.5 million", () => {
    expect(PIXEL_BUDGET).toEqual({ phone: 1.7e6, computer: 3.5e6 });
  });

  it("uses the screen's own ratio when the budget allows it, and less when it does not", () => {
    // 390 x 844 at 3: 2.96 million pixels would be drawn, over the budget
    expect(pixelRatio(390, 844, 3, PIXEL_BUDGET.phone)).toBeCloseTo(
      Math.sqrt(1.7e6 / (390 * 844)),
      9,
    );
    expect(pixelRatio(390, 844, 2, PIXEL_BUDGET.phone)).toBe(2);
    expect(pixelRatio(1440, 900, 1, PIXEL_BUDGET.computer)).toBe(1);
    expect(pixelRatio(1440, 900, 2, PIXEL_BUDGET.computer)).toBeCloseTo(
      Math.sqrt(3.5e6 / (1440 * 900)),
      9,
    );
  });

  it("lowers the budget by 20% after a full second of frames over 22ms, never under a ratio of 1", () => {
    const pacer = createPacer(true);
    const before = pacer.ratio(390, 844, 3);
    for (let i = 0; i < 30; i++) expect(pacer.frame(30, 390, 844, 3)).toBe(false);
    // one fast frame starts the second again
    expect(pacer.frame(16, 390, 844, 3)).toBe(false);
    let lowered = false;
    for (let i = 0; i < 34 && !lowered; i++) lowered = pacer.frame(30, 390, 844, 3);
    expect(lowered).toBe(true);
    expect(pacer.ratio(390, 844, 3)).toBeCloseTo(before * Math.sqrt(0.8), 9);
    for (let i = 0; i < 4000; i++) pacer.frame(30, 390, 844, 3);
    expect(pacer.ratio(390, 844, 3)).toBe(1);
  });
});

describe("sentences on the clock", () => {
  const marks = [20, 36, 70, 89];

  it("asks for the last sentence whose mark has been crossed", () => {
    expect(captionWanted(marks, 0.1)).toBe(-1);
    expect(captionWanted(marks, 0.2)).toBe(0);
    expect(captionWanted(marks, 0.95)).toBe(3);
    expect(captionWanted([0, 46], 0)).toBe(0);
  });

  it("keeps a sentence at least 700ms", () => {
    expect(CAPTION_HOLD).toBe(700);
    expect(captionNext(0, 1, 699)).toBe(0);
    expect(captionNext(0, 1, 700)).toBe(1);
  });

  it("never skips a sentence when one flick crosses several marks", () => {
    expect(captionNext(-1, 3, 0)).toBe(0);
    expect(captionNext(0, 3, 5000)).toBe(1);
    expect(captionNext(1, 3, 5000)).toBe(2);
    expect(captionNext(2, 3, 5000)).toBe(3);
    // going back up follows the scroll
    expect(captionNext(3, 0, 5000)).toBe(0);
    expect(captionNext(1, -1, 5000)).toBe(-1);
  });
});

describe("the three beasts on a phone", () => {
  it("opens a beast when its screen reaches the middle, one at a time", () => {
    const [panel, screen] = [900, 800];
    expect(beastOnScreen(-401, panel, screen, 3)).toBe(-1);
    expect(beastOnScreen(-400, panel, screen, 3)).toBe(0);
    expect(beastOnScreen(499, panel, screen, 3)).toBe(0);
    expect(beastOnScreen(500, panel, screen, 3)).toBe(1);
    expect(beastOnScreen(1400, panel, screen, 3)).toBe(2);
    expect(beastOnScreen(2300, panel, screen, 3)).toBe(-1);
  });
});
