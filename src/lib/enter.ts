import type { gsap } from "./gsap";
/** Intros wait behind the language gate, and release their listener when the scene leaves. */
export function enterIntro(intro: gsap.core.Animation, ownEye = false) {
  if (document.documentElement.dataset.gate !== "on") return () => {};
  intro.pause(0);
  const go = (e: Event) => {
    if (ownEye) e.preventDefault();
    intro.play(0);
  };
  window.addEventListener("beast:enter", go, { once: true });
  return () => window.removeEventListener("beast:enter", go);
}
