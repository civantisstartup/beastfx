import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let measuring = false;
/** True while every scene is being measured again: positions read then are not what the visitor sees. */
export const isMeasuring = () => measuring;

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  // a phone's address bar folds and unfolds while scrolling: scenes are not measured again for that
  ScrollTrigger.config({ ignoreMobileResize: true });
  ScrollTrigger.addEventListener("refreshInit", () => (measuring = true));
  ScrollTrigger.addEventListener("refresh", () => (measuring = false));
}

/** --ease-lid and --ease-out, for tweens. */
export const EASE_LID = "power4.inOut";
export const EASE_OUT = "expo.out";

export { gsap, ScrollTrigger, useGSAP };
