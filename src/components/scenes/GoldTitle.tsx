import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { useRef } from "react";

import { OfferBlock } from "@/components/frame/OfferBlock";
import { RiskLine } from "@/components/frame/RiskLine";
import { GoldName } from "@/components/webgl/gold/GoldName";
import { useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { lidReveal } from "@/lib/reveal";

/** Chapter 4, the title card. */
export function GoldTitle() {
  const { t, lang } = useCopy();
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      return !calm && root.current ? lidReveal(root.current) : undefined;
    },
    { scope: root, dependencies: [calm, lang], revertOnUpdate: true },
  );
  return (
    <section ref={root} className="card gutter" aria-label={t("My AI Gold")}>
      <GoldName slug="my-ai-gold" still={calm} />
      <div className="card-copy">
        <p className="t-subtitle" data-lid="108">
          <Translated>Ten strategies. Two decisions.</Translated>
        </p>
        <p className="t-lead card-lead">
          <Translated>
            Pick how it hunts. Pick how hard it bites. It does the rest, on the one-hour gold chart.
          </Translated>
        </p>
        <OfferBlock slug="my-ai-gold" second="how" />
        <RiskLine />
      </div>
    </section>
  );
}
