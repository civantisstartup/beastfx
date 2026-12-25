import { useCopy } from "@/lib/localized";
import { useEffect, useRef, useState } from "react";

import { eyeInSight, useLanded } from "@/lib/beast/landing";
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

/** Chapter 3: three eyes, each born from a claw of the fall. Hover or focus opens one; on touch screens the scroll does. */
export function ThreeBeasts() {
  const { t, lang } = useCopy();
  const calm = useMotionOff();
  const landed = useLanded();
  const root = useRef<HTMLElement>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = root.current;
    if (calm || !el || window.matchMedia("(hover: hover) and (min-width: 768px)").matches)
      return undefined;
    const cards = el.querySelectorAll<HTMLElement>("[data-beast]");
    const look = () => setActive(anchor.current && eyeInSight(anchor.current, cards));
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, [calm, lang, landed]);

  return (
    <div className="beasts-track">
      <span id="beasts" ref={anchor} className="beasts-anchor" aria-hidden="true" />
      <section
        ref={root}
        className={`beasts ${calm ? "is-calm" : ""}`}
        aria-label={t("The three beasts")}
      >
        {BEASTS.map((beast, i) => (
          <BeastPanel
            key={beast.to}
            beast={beast}
            index={i}
            landed={landed}
            open={(calm || landed) && active === i}
            calm={calm}
            onOpen={() => setActive(i)}
            onClose={() => setActive((now) => (now === i ? null : now))}
          />
        ))}
      </section>
    </div>
  );
}
