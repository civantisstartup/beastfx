import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, useGSAP);

/** --ease-lid and --ease-out, for tweens. */
export const EASE_LID = "power4.inOut";
export const EASE_OUT = "expo.out";

export { gsap, ScrollTrigger, useGSAP };
