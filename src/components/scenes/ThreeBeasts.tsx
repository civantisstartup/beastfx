import { useRef, useState } from "react";

import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";

import { type Beast, BeastPanel } from "./BeastPanel";

const BEASTS: Beast[] = [
  { to: "/my-ai-gold", world: "gold", name: "My AI Gold", hook: "Hunts one thing.", text: "Gold, on the one-hour chart. Ten strategies, seven risk levels." },
  { to: "/the-invincible", world: "ember", name: "The Invincible", hook: "One shot at a time.", text: "Gold again, with different instincts. One position, one stop, one target." },
  { to: "/unstoppable-portfolio", world: "volt", name: "Unstoppable", hook: "Eleven markets at once.", text: "Thirteen momentum strategies, run from a single chart. No AI, on purpose." },
];

/** Chapter 3: three closed eyes. Hover or focus opens one; on a phone each opens at the middle of the screen. */
export function ThreeBeasts() {
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useGSAP(
    () => {
      if (calm) return;
      const hover = window.matchMedia("(hover: hover) and (min-width: 768px)").matches;
      if (hover) return;
      document.querySelectorAll<HTMLElement>("[data-beast]").forEach((panel, i) => {
        ScrollTrigger.create({
          trigger: panel,
          start: "top 55%",
          end: "bottom 45%",
          onToggle: (self) => setActive((now) => (self.isActive ? i : now === i ? null : now)),
        });
      });
    },
    { scope: root, dependencies: [calm], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="beasts" className="beasts" aria-label="The three beasts">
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
