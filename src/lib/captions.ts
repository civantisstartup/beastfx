import { EASE_LID, gsap } from "./gsap";
import { setLid } from "./lid";

type Paint = (el: HTMLElement, t: number) => void;

/**
 * Captions that take turns on a scrubbed timeline of 100: each opens as a lens at its time and closes before the next.
 * A caption timed at 0 is open from the start. Returns what puts the words back.
 */
export function captionTurns(
  tl: gsap.core.Timeline,
  caps: HTMLElement[],
  at: number[],
  width = 108,
): () => void {
  caps.forEach((cap, i) => {
    const lid = { t: at[i] <= 0 ? 1 : 0 };
    const paint = () => setLid(cap, lid.t, width);
    paint();
    if (at[i] > 0) tl.to(lid, { t: 1, duration: 3, ease: "power2.inOut", onUpdate: paint }, at[i]);
    if (i < caps.length - 1)
      tl.to(lid, { t: 0, duration: 3, ease: "power2.inOut", onUpdate: paint }, at[i + 1] - 4);
  });
  return () => caps.forEach((cap) => cap.removeAttribute("style"));
}

/** A sentence stays at least this long before the next one replaces it. */
export const CAPTION_HOLD = 700;
/** Which sentence the scroll asks for: the last one whose mark has been crossed, or -1. */
export const captionWanted = (at: number[], progress: number) =>
  at.reduce((w, mark, i) => (progress * 100 >= mark ? i : w), -1);
/**
 * Which sentence to show now. Going down, sentences come one after the other and none is skipped;
 * going back up, the scroll is followed directly. Nothing changes before the one on screen has been held.
 */
export function captionNext(shown: number, wanted: number, heldMs: number): number {
  if (wanted === shown) return shown;
  if (shown >= 0 && heldMs < CAPTION_HOLD) return shown;
  return wanted > shown ? shown + 1 : wanted;
}

const OPEN = 0.5;
const CLOSE = 0.28;

/**
 * The same captions, played on the clock: crossing a mark starts the lens opening, and the scroll never decides how
 * long a sentence can be read. Used on phones, where one flick crosses several marks.
 */
export function captionClock(
  tl: gsap.core.Timeline,
  caps: HTMLElement[],
  at: number[],
  paint: Paint,
): () => void {
  const lids = caps.map(() => ({ t: 0 }));
  const draw = (i: number) => paint(caps[i], lids[i].t);
  let shown = captionWanted(at, 0);
  let since = performance.now();
  lids.forEach((lid, i) => {
    lid.t = i === shown ? 1 : 0;
    draw(i);
  });
  const tick = () => {
    const now = performance.now();
    const next = captionNext(shown, captionWanted(at, tl.progress()), now - since - OPEN * 1000);
    if (next === shown) return;
    if (shown >= 0) {
      const old = shown;
      gsap.to(lids[old], {
        t: 0,
        duration: CLOSE,
        ease: "power2.in",
        overwrite: true,
        onUpdate: () => draw(old),
      });
    }
    if (next >= 0)
      gsap.to(lids[next], {
        t: 1,
        duration: OPEN,
        delay: shown >= 0 ? CLOSE * 0.7 : 0,
        ease: EASE_LID,
        overwrite: true,
        onUpdate: () => draw(next),
      });
    shown = next;
    since = now;
  };
  gsap.ticker.add(tick);
  return () => {
    gsap.ticker.remove(tick);
    gsap.killTweensOf(lids);
    caps.forEach((cap) => cap.removeAttribute("style"));
  };
}

/** Captions of a pinned scene: scrubbed on a computer, on the clock on a phone. */
export const captions = (
  tl: gsap.core.Timeline,
  caps: HTMLElement[],
  at: number[],
  phone: boolean,
  width = 108,
) =>
  phone
    ? captionClock(tl, caps, at, (el, t) => setLid(el, t, width))
    : captionTurns(tl, caps, at, width);
