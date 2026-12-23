import type Lenis from "lenis";

let lenis: Lenis | null = null;

export function setLenis(l: Lenis | null): void {
  lenis = l;
}

export const getLenis = (): Lenis | null => lenis;

/** Scrolls to an element: smoothly with Lenis, at once when motion is off. */
export function scrollToId(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const l = lenis;
  // pinned scenes on the way can move the target: once arrived, land exactly on it
  if (l) l.scrollTo(el, { duration: 2.4, onComplete: () => Math.abs(el.getBoundingClientRect().top) > 4 && l.scrollTo(el, { immediate: true, force: true }) });
  else el.scrollIntoView();
}
