/**
 * The three beasts on a phone: full screens stacked as sticky panels. Which one is alive?
 * A panel opens when its top reaches the middle of the screen, and stays until the next one does. -1 when none.
 * scrolled: how far the section has gone past the top of the screen. panel and screen: their heights.
 */
export function beastOnScreen(
  scrolled: number,
  panel: number,
  screen: number,
  count: number,
): number {
  const i = Math.floor((scrolled + screen / 2) / panel);
  return i >= 0 && i < count ? i : -1;
}
