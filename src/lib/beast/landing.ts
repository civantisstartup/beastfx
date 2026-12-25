// landing.ts: where the three claws land. It tells the fall where the three closed eyes of `.beasts` are,
// lays that section exactly over the last picture of the fall, and tells the section when the claws have become its eyes.

import { useSyncExternalStore } from "react";
import type { Nest } from "./descent";

/** The eye component of the site, at rest: `cy` 0.16, and its own rule for the size of the eye. Change them here if they change there. */
const CY = 0.16, SLOPE = 0.087, halfWidth = (w: number, h: number) => Math.max(0.46 * w, Math.min(0.75 * w, 0.36 * h));

let landed = true; const listeners = new Set<() => void>();
const say = (v: boolean) => { if (v === landed) return; landed = v; listeners.forEach((f) => f()); };
/** False while the claws are still on their way. Always true in the calm version, and before the page is alive. */
export const useLanded = () => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => landed, () => true);

/** `track` is the element that wraps `.beasts`. Call it once, before the pinned timeline is created, and destroy it with the timeline. */
export function createLanding(track: HTMLElement | null, onLand?: () => void) {
  const section = track?.querySelector<HTMLElement>(".beasts"), cards = track ? Array.from(track.querySelectorAll<HTMLElement>(".beast")) : []; if (!track || !section || cards.length !== 3) return null;
  const root = document.documentElement; root.dataset.fall = "on"; section.style.setProperty("--born", "0"); section.removeAttribute("data-landed"); section.removeAttribute("data-awake"); say(false); let last = 0;
  // someone who moves with the keyboard: the page goes to the three eyes, it does not leave a link lit in the dark
  const reach = () => { if (!landed) track.querySelector(".beasts-anchor")?.scrollIntoView(); }; section.addEventListener("focusin", reach);
  // the three eyes are seen closed first. Then the one under the mouse opens: after a moment, or as soon as the mouse really moves
  let timer = 0, from: { x: number; y: number } | null = null;
  const awake = () => { sleep(); section.setAttribute("data-awake", ""); }, sleep = () => { window.clearTimeout(timer); removeEventListener("pointermove", felt); from = null; section.removeAttribute("data-awake"); };
  const felt = (e: PointerEvent) => { if (!from) from = { x: e.clientX, y: e.clientY }; else if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 4) awake(); };
  return {
    /** The three closed eyes, in pixels from the top left corner of the stage, as they will be once the section is in place. */
    nests(): Nest[] {
      const S = section.getBoundingClientRect(), phone = innerWidth < 768;
      return cards.map((card, i) => {
        const c = card.getBoundingClientRect(), eye = (card.querySelector(".beast-eye") ?? card) as HTMLElement, e = eye.getBoundingClientRect(), first = cards[0].getBoundingClientRect(), top = phone ? e.top - c.top : e.top - S.top;
        const half = halfWidth(e.width, e.height), y = top + e.height * (0.5 - CY / 2);
        if (phone) return { x: first.width / 2, y: y + i * 0.27 * first.height, half, tilt: SLOPE, left: -first.width, right: first.width * 2, away: i > 0 };      // one eye fills a phone: the two others go and wait below
        return { x: e.left - S.left + e.width / 2, y, half, tilt: SLOPE, left: c.left - S.left, right: c.right - S.left };
      });
    },
    /** 0: only the claws. 1: only the three eyes. */
    set(born: number) {
      if (born === last) return; const jumped = last <= 0; last = born; section.style.setProperty("--born", born.toFixed(3)); const there = born >= 1; if (there === landed) return;
      section.toggleAttribute("data-landed", there); say(there); if (!there) return sleep();
      if (jumped || !matchMedia("(hover: hover)").matches) awake(); else { timer = window.setTimeout(awake, 1300); addEventListener("pointermove", felt, { passive: true }); }       // jumped: someone comes back to the page, the claws have not been seen
      if (!jumped) onLand?.();
    },
    destroy() { sleep(); section.removeEventListener("focusin", reach); delete root.dataset.fall; section.style.removeProperty("--born"); say(true); },
  };
}

/** Touch screens have no pointer to open an eye: the scroll does it. Gives the eye to open, or null. `anchor` is `.beasts-anchor`. */
export function eyeInSight(anchor: Element, cards: ArrayLike<HTMLElement>) {
  if (!landed) return null; const gone = -anchor.getBoundingClientRect().top, h = innerHeight;                                         // 0 when the three eyes are exactly in place
  if (innerWidth < 768) { const i = Math.floor((gone + h / 2) / (cards[0]?.offsetHeight || h)); return i >= 0 && i < cards.length ? i : null; }
  const i = Math.floor((gone + 0.36 * h) / (0.30 * h)); return i < 0 || gone > 0.8 * h ? null : Math.min(i, cards.length - 1);
}
