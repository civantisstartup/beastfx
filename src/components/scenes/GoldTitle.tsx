import { useRef } from "react";

import { OfferBlock } from "@/components/frame/OfferBlock";
import { RiskLine } from "@/components/frame/RiskLine";
import { MetalTitle } from "@/components/webgl/metal/MetalTitle";
import { useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { lidReveal } from "@/lib/reveal";

/** Chapter 4, the title card. */
export function GoldTitle() {
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      return !calm && root.current ? lidReveal(root.current) : undefined;
    },
    { scope: root, dependencies: [calm], revertOnUpdate: true },
  );
  return (
    <section ref={root} className="card gutter" aria-label="My AI Gold">
      <MetalTitle name="My AI Gold" phoneLines={["My AI", "Gold"]} metal="gold" still={calm} />
      <div className="card-copy">
        <p className="t-subtitle" data-lid="108">
          Ten strategies. Two decisions.
        </p>
        <p className="t-lead card-lead">
          Pick how it hunts. Pick how hard it bites. It does the rest, on the one-hour gold chart.
        </p>
        <OfferBlock slug="my-ai-gold" second="how" />
        <RiskLine />
      </div>
    </section>
  );
}
