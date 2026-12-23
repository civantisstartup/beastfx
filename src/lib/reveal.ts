import { EASE_LID, gsap, ScrollTrigger } from "./gsap";
import { setLid } from "./lid";
import { breath } from "./sound";

/**
 * Opens every [data-lid] inside "scope" as a lens when it arrives, in 500ms, while its letters widen
 * from 62% to the value of data-lid. Call it inside useGSAP and return what it returns: that puts the words back.
 */
export function lidReveal(scope: HTMLElement): () => void {
  const els = gsap.utils.toArray<HTMLElement>("[data-lid]", scope);
  els.forEach((el) => {
    const width = Number(el.dataset["lid"]) || undefined;
    const p = { t: 0 };
    setLid(el, 0, width);
    const tween = gsap.to(p, {
      t: 1,
      duration: 0.5,
      ease: EASE_LID,
      paused: true,
      onUpdate: () => setLid(el, p.t, width),
      onComplete: () => el.removeAttribute("style"),
    });
    ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      once: true,
      onEnter: () => (breath(), tween.play()),
    });
  });
  return () => els.forEach((el) => el.removeAttribute("style"));
}
