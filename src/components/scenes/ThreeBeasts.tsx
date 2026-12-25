import { useCopy } from "@/lib/localized";
import { useRef, useState } from "react";

import { beastOnScreen } from "@/lib/beasts";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";

import { type Beast, BeastPanel } from "./BeastPanel";

const BEASTS: Beast[] = [
  {
    to: "/my-ai-gold",
    world: "gold",
    name: "My AI Gold",
    hook: "Hunts one thing.",
    text: "Gold, on the one-hour chart. Ten strategies, seven risk levels.",
  },
  {
    to: "/the-invincible",
    world: "ember",
    name: "The Invincible",
    hook: "One shot at a time.",
    text: "Gold again, with different instincts. One position, one stop, one target.",
  },
  {
    to: "/unstoppable-portfolio",
    world: "volt",
    name: "Unstoppable",
    hook: "Eleven markets at once.",
    text: "Thirteen momentum strategies, run from a single chart. No AI, on purpose.",
  },
];

/** Chapter 3: three closed eyes. Hover or focus opens one; on a phone each has its own screen and opens when it reaches the middle. */
export function ThreeBeasts() {
  const { t, lang } = useCopy();
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (calm || !el || window.matchMedia("(hover: hover) and (min-width: 768px)").matches)
        return undefined;
      const panels = gsap.utils.toArray<HTMLElement>("[data-beast]", el);
      if (window.innerWidth >= 768) {
        panels.forEach((panel, i) => {
          ScrollTrigger.create({
            trigger: panel,
            start: "top 55%",
            end: "bottom 45%",
            onToggle: (self) => setActive((now) => (self.isActive ? i : now === i ? null : now)),
          });
        });
        return undefined;
      }
      // on a phone each beast is a full screen that slides over the one before: the scroll is read on the whole section
      const read = () => {
        const i = beastOnScreen(
          -el.getBoundingClientRect().top,
          panels[0]?.offsetHeight ?? 1,
          window.innerHeight,
          panels.length,
        );
        setActive(i < 0 ? null : i);
      };
      read();
      window.addEventListener("scroll", read, { passive: true });
      return () => window.removeEventListener("scroll", read);
    },
    { scope: root, dependencies: [calm, lang], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      id="beasts"
      className={`beasts ${calm ? "is-calm" : ""}`}
      aria-label={t("The three beasts")}
    >
      {BEASTS.map((beast, i) => (
        <BeastPanel
          key={beast.to}
          beast={beast}
          open={active === i}
          calm={calm}
          onOpen={() => setActive(i)}
          onClose={() => setActive((now) => (now === i ? null : now))}
        />
      ))}
    </section>
  );
}
