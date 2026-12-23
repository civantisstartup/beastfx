import { useSyncExternalStore } from "react";

const KEY = "beastfx-motion";
const QUERY = "(prefers-reduced-motion: reduce)";
const listeners = new Set<() => void>();

function stored(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** The one place that decides whether motion is off: the footer switch first, then the system setting. */
export function isMotionOff(): boolean {
  if (typeof window === "undefined") return false;
  const choice = stored();
  if (choice === "off") return true;
  if (choice === "on") return false;
  return window.matchMedia(QUERY).matches;
}

/** Called by the footer switch. The choice is kept for the next visit. */
export function setMotion(on: boolean): void {
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // private mode: the choice lasts for this page only
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void): () => void {
  listeners.add(l);
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", l);
  return () => {
    listeners.delete(l);
    mq.removeEventListener("change", l);
  };
}

/** True when scenes must stay unpinned, readable and still. */
export function useMotionOff(): boolean {
  return useSyncExternalStore(subscribe, isMotionOff, () => false);
}
