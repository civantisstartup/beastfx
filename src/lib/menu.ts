import { useSyncExternalStore } from "react";

/** The two headers that hold a "Menu" button: the one over a hero, and the slim bar. */
export type MenuFrom = "over" | "slim";
export type MenuState = {
  /** "closing" plays the lens backwards before the menu leaves. */
  phase: "closed" | "open" | "closing";
  /** Where the lens opens from, in % of the screen: the button that was pressed. */
  origin: { x: number; y: number };
  from: MenuFrom;
};

const CLOSED: MenuState = { phase: "closed", origin: { x: 50, y: 4 }, from: "slim" };

let state = CLOSED;
let pressed: HTMLElement | null = null;
const listeners = new Set<() => void>();

function set(next: MenuState): void {
  state = next;
  listeners.forEach((f) => f());
}

/** Opens the one menu from the button that was pressed. */
export function openMenu(button: HTMLElement, from: MenuFrom): void {
  const r = button.getBoundingClientRect();
  pressed = button;
  set({
    phase: "open",
    from,
    origin: {
      x: ((r.left + r.width / 2) / Math.max(window.innerWidth, 1)) * 100,
      y: ((r.top + r.height / 2) / Math.max(window.innerHeight, 1)) * 100,
    },
  });
}

/** "Close" and Escape: the lens closes first. */
export function closeMenu(): void {
  if (state.phase === "open") set({ ...state, phase: "closing" });
}

/** The lens has closed, or a line of the menu was chosen: the menu leaves. */
export function menuClosed(): void {
  if (state.phase !== "closed") set({ ...state, phase: "closed" });
}

/** The button the focus goes back to. */
export const menuButton = (): HTMLElement | null => pressed;

/** An open menu holds the slim bar in place only when it was opened from that bar. */
export const holdsSlimBar = (s: MenuState): boolean => s.phase !== "closed" && s.from === "slim";

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
};

export function useMenu(): MenuState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => CLOSED,
  );
}
