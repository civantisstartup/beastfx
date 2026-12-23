import type { gsap } from "./gsap";
import { setLid } from "./lid";

/**
 * Captions that take turns on a scrubbed timeline of 100: each opens as a lens at its time and closes before the next.
 * A caption timed at 0 is open from the start. Returns what puts the words back.
 */
export function captionTurns(tl: gsap.core.Timeline, caps: HTMLElement[], at: number[], width = 108): () => void {
  caps.forEach((cap, i) => {
    const lid = { t: at[i] <= 0 ? 1 : 0 };
    const paint = () => setLid(cap, lid.t, width);
    paint();
    if (at[i] > 0) tl.to(lid, { t: 1, duration: 3, ease: "power2.inOut", onUpdate: paint }, at[i]);
    if (i < caps.length - 1) tl.to(lid, { t: 0, duration: 3, ease: "power2.inOut", onUpdate: paint }, at[i + 1] - 4);
  });
  return () => caps.forEach((cap) => cap.removeAttribute("style"));
}
