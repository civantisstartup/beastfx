import { useRef } from "react";

import { OfferBlock } from "@/components/frame/OfferBlock";
import { RiskLine } from "@/components/frame/RiskLine";
import { MetalTitle } from "@/components/webgl/metal/MetalTitle";
import type { Metal } from "@/components/webgl/metal/metalRenderer";
import type { RobotSlug } from "@/lib/format";
import { useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { lidReveal } from "@/lib/reveal";

type Props = {
  slug: RobotSlug;
  /** The name machined in metal. */
  name: string;
  /** The real heading, when it says more than the metal. */
  heading?: string;
  phoneLines?: [string, string];
  metal: Metal;
  subtitle: string;
  lead: string;
};

/** A robot's title card: metal title, subtitle, lead, offer block, risk line. */
export function TitleCard({ slug, name, heading, phoneLines, metal, subtitle, lead }: Props) {
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (calm || !root.current) return undefined;
      return lidReveal(root.current);
    },
    { scope: root, dependencies: [calm], revertOnUpdate: true },
  );
  return (
    <section ref={root} className="card gutter" aria-label={heading ?? name}>
      <MetalTitle name={name} {...(heading ? { heading } : {})} {...(phoneLines ? { phoneLines } : {})} metal={metal} still={calm} />
      <div className="card-copy">
        <p className="t-subtitle" data-lid="108">
          {subtitle}
        </p>
        <p className="t-lead card-lead">{lead}</p>
        <OfferBlock slug={slug} second="how" />
        <RiskLine />
      </div>
    </section>
  );
}
