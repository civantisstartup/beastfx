/** The fall through the eye, on one scrubbed timeline shared by phones and computers. */

/** How many screens of scroll the hero stays pinned. */
export const FALL_SCREENS = 8.6;
/** The length of the timeline: one unit is the same distance of scroll as before the new scene. */
export const FALL_UNITS = 165;
/** The dive into the pupil starts here, and the sky under the eye with it. */
export const DIVE_AT = 11;
export const DIVE_UNITS = 24;
/** One unit before the dive: the scene under the eye starts to draw. */
export const SCENE_FROM = 10;
/** The eye has left the screen: it stops drawing and its canvas hides. */
export const EYE_UNTIL = 35;
/** The five sentences, from here to the end. */
export const LINES_AT = 36;
export const LINES_UNITS = 122;
/** Past this point of the timeline the three eyes of the page have taken over from the claws. */
export const LANDED_AT = 160;

/** The five sentences. "dark" and "strike" only colour the calm list. */
export const FALL_LINES = [
  { text: "It doesn’t get tired." },
  { text: "It doesn’t get greedy." },
  { text: "It doesn’t get scared." },
  { text: "It waits.", dark: true },
  { text: "Then it strikes.", strike: true },
] as const;
