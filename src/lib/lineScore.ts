import { lineVoice } from "./beast/soundscape";
import { gsap, isMeasuring } from "./gsap";
import { isMotionOff } from "./motion";
import { marks } from "./score";
import { isScrollTrip } from "./scroll";

export const DATES = ["idea", "pulse", "gold", "ember", "volt", "crown"] as const;
export const STEP_SOUNDS = ["replay", "play", "live", "time"] as const;

/** Consume every crossing, including silent jumps: no queued sounds on arrival or on the way back. */
export function lineMoments(at: number[], down: (i: number) => void) {
  let audible = false;
  const cross = marks(at, (i) => {
    if (audible) down(i);
  });
  return (p: number, seen: boolean): void => {
    audible = seen;
    cross(p);
  };
}

/** Same scroll range and 0.8-second scrub, measured from the live layout after the pinned scenes above. */
export function followLine(
  el: HTMLElement,
  state: { f: number },
  start: number,
  end: number,
  draw: () => void,
) {
  const to = gsap.quickTo(state, "f", { duration: 0.8, ease: "none", onUpdate: draw });
  let last = -1;
  const tick = () => {
    if (isMeasuring()) return;
    const r = el.getBoundingClientRect(),
      h = window.innerHeight;
    const p = Math.max(
      0,
      Math.min(1, (h * start - r.top) / Math.max(1, r.height + h * (start - end))),
    );
    if (p !== last) {
      last = p;
      to(p);
    }
  };
  gsap.ticker.add(tick);
  return () => {
    gsap.ticker.remove(tick);
    to.tween.kill();
  };
}

/** Shared clock for the client's two quiet line voices. Created only in a scene's effect. */
export function watchLine(el: HTMLElement, progress: () => number, x: () => number) {
  const voice = lineVoice(progress, x);
  const seen = () => {
    const r = el.getBoundingClientRect();
    return (
      r.top < window.innerHeight &&
      r.bottom > 0 &&
      !document.hidden &&
      !document.querySelector('[role="dialog"][aria-label="Menu"]') &&
      !isMeasuring() &&
      !isScrollTrip() &&
      !isMotionOff()
    );
  };
  let y = window.scrollY;
  let moved = -Infinity;
  const tick = (_time: number, dt: number) => {
    const now = performance.now();
    if (window.scrollY !== y) {
      y = window.scrollY;
      moved = now;
    }
    // The picture may finish its scrub; the voice stops with the visitor's finger.
    voice.frame(dt / 1000, seen() && now - moved < 100);
  };
  gsap.ticker.add(tick);
  return {
    seen,
    stop: () => {
      gsap.ticker.remove(tick);
      voice.stop();
    },
  };
}
