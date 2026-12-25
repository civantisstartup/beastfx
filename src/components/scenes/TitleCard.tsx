import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { useRef } from "react";

import { OfferBlock } from "@/components/frame/OfferBlock";
import { RiskLine } from "@/components/frame/RiskLine";
import { GoldName } from "@/components/webgl/gold/GoldName";
import { robotOf, type RobotSlug } from "@/lib/format";
import { useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { lidReveal } from "@/lib/reveal";

type Props = {
  slug: RobotSlug;
  subtitle: string;
  lead: string;
};

/** A robot's title card: its name in gold, subtitle, lead, offer block, risk line. */
export function TitleCard({ slug, subtitle, lead }: Props) {
  const { t, lang } = useCopy();
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (calm || !root.current) return undefined;
      return lidReveal(root.current);
    },
    { scope: root, dependencies: [calm, lang], revertOnUpdate: true },
  );
  return (
    <section ref={root} className="card gutter" aria-label={robotOf(slug).name}>
      <GoldName slug={slug} still={calm} />
      <div className="card-copy">
        <p className="t-subtitle" data-lid="108">
          <Translated>{subtitle}</Translated>
        </p>
        <p className="t-lead card-lead">
          <Translated>{lead}</Translated>
        </p>
        <OfferBlock slug={slug} second="how" />
        <RiskLine />
      </div>
    </section>
  );
}
