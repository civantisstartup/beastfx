import { useSyncExternalStore } from "react";

import { sound } from "./beast/soundscape";
import { allowTilt } from "./beast/touch";
import { isMotionOff } from "./motion";

type Cues = Parameters<Parameters<typeof sound.play>[0]>[0];

const KEY = "beastfx-sound";

/** Plays a cue of the score. Silent while the sound is off, and in the calm version. */
export const play = (f: (s: Cues) => void): void => {
  if (!isMotionOff()) sound.play(f);
};
/** The three cues the calm version keeps: world, tick and lid. */
export const playAlways = (f: (s: Cues) => void): void => sound.play(f);

/** Was the sound on during the last visit to this browser? */
export function soundWanted(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

function turn(next: boolean): void {
  try {
    sound.toggle(next);
  } catch {
    // no Web Audio here: the site stays silent
  }
}

/** The two sound buttons. Always inside a click or a tap: it also asks a phone for its motion sensor. */
export function switchSound(next = !sound.isOn()): void {
  turn(next);
  try {
    window.localStorage.setItem(KEY, sound.isOn() ? "on" : "off");
  } catch {
    // private mode: the choice lasts for this visit only
  }
  void allowTilt();
}

/** A returning visitor who left the sound on: it starts again at the first click or tap. */
export const resumeSound = (): void => turn(true);

export function useSoundOn(): boolean {
  return useSyncExternalStore(sound.subscribe, sound.isOn, () => false);
}

/** Where an element sits across the screen, -1 left to 1 right. */
export function panOf(el: Element): number {
  const r = el.getBoundingClientRect();
  const x = (r.left + r.width / 2) / Math.max(window.innerWidth, 1);
  return Math.min(Math.max(x * 2 - 1, -1), 1);
}

/**
 * Moments on a scrolled scene. Feed it the progress on every frame: down(i) is called once each time mark i is
 * crossed going down the page, up(i) each time it is crossed going back. The first reading plays nothing.
 */
export function marks(at: number[], down: (i: number) => void, up?: (i: number) => void) {
  let last: number | null = null;
  return (p: number): void => {
    const from = last;
    last = p;
    if (from === null) return;
    at.forEach((mark, i) => {
      if (from < mark && p >= mark) down(i);
      else if (from >= mark && p < mark) up?.(i);
    });
  };
}
