import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SoundSwitch } from "@/components/frame/SoundSwitch";
import {
  FALL_END,
  fallFlash,
  fallSize,
  landAt,
} from "@/components/webgl/wall/wallModel";
import { sound } from "@/lib/beast/soundscape";
import { marks, soundWanted, switchSound } from "@/lib/score";

describe("the sound button", () => {
  it("starts silent, and stays off where Web Audio is unavailable", () => {
    render(<SoundSwitch />);
    const control = screen.getByRole("switch", { name: "Sound: off" });
    expect(control).toHaveAttribute("aria-checked", "false");
    expect(control).toHaveTextContent("Sound");
    fireEvent.click(control);
    expect(control).toHaveAttribute("aria-checked", "false");
    expect(sound.isOn()).toBe(false);
  });

  it("has no word in the bar of a robot page, and still says what it is", () => {
    render(<SoundSwitch bare />);
    const bare = screen.getByRole("switch", { name: "Sound: off" });
    expect(bare).toHaveTextContent("");
  });

  it("remembers the choice in this browser, and plays nothing while the sound is off", () => {
    window.localStorage.clear();
    expect(soundWanted()).toBe(false);
    window.localStorage.setItem("beastfx-sound", "on");
    expect(soundWanted()).toBe(true);
    // a visitor switches it off: the next visit starts silent
    switchSound(false);
    expect(soundWanted()).toBe(false);
    let played = 0;
    sound.play(() => played++);
    expect(played).toBe(0);
  });
});

describe("the moments of a scrolled scene", () => {
  it("plays a moment once each time it is crossed going down, and never on the first reading", () => {
    const down: number[] = [];
    const up: number[] = [];
    const cross = marks(
      [0.29, 0.63],
      (i) => down.push(i),
      (i) => up.push(i),
    );
    cross(0.5);
    expect(down).toEqual([]);
    cross(0.7);
    cross(0.9);
    expect(down).toEqual([1]);
    // going back up only tells the lids
    cross(0.1);
    expect(down).toEqual([1]);
    expect(up).toEqual([0, 1]);
    cross(1);
    expect(down).toEqual([1, 0, 1]);
  });
});

describe("the scales falling into place", () => {
  it("lands the column at x after 1.55 * x ** 0.72 seconds, from left to right", () => {
    expect(landAt(0)).toBe(0);
    expect(landAt(0.5)).toBeCloseTo(1.55 * 0.5 ** 0.72, 9);
    expect(landAt(1)).toBeCloseTo(1.55, 9);
  });

  it("grows each scale from nothing, a little too large, then to its size", () => {
    expect(fallSize(-1)).toBe(0);
    // it lands at full size
    expect(fallSize(0)).toBeCloseTo(1, 9);
    const sizes = Array.from({ length: 60 }, (_, i) => fallSize(i / 200));
    const largest = Math.max(...sizes);
    expect(largest).toBeGreaterThan(1.03);
    expect(largest).toBeLessThan(1.1);
    expect(fallSize(FALL_END)).toBe(1);
  });

  it("catches the light for a quarter of a second as it lands", () => {
    expect(fallFlash(-0.01)).toBe(0);
    expect(fallFlash(0)).toBe(1);
    expect(fallFlash(0.125)).toBeCloseTo(0.5, 9);
    expect(fallFlash(0.25)).toBe(0);
  });
});
