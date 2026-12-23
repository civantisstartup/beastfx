import { useMemo, useRef } from "react";

import { HeaderOver } from "@/components/frame/HeaderOver";
import { OfferBlock } from "@/components/frame/OfferBlock";
import { RiskLine } from "@/components/frame/RiskLine";
import { Eye } from "@/components/webgl/eye/Eye";
import { createEyeState } from "@/components/webgl/eye/eyeState";
import { MetalTitle } from "@/components/webgl/metal/MetalTitle";
import type { Robot } from "@/lib/format";
import { EASE_LID, gsap, useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";

export type RobotIntro = { metalName: string; phoneLines?: [string, string]; hook: string; lead: string };
const REST = 0.8;

/** A robot page's hero: the eye opens in one second, the light crosses the name once, the lids close as you scroll away. */
export function RobotHero({ robot, intro }: { robot: Robot; intro: RobotIntro }) {
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  const eye = useMemo(() => createEyeState({ open: REST, pupil: 0.14, cy: 0.05 }), []);

  useGSAP(
    () => {
      const el = root.current;
      eye.open = REST;
      if (calm || !el) return undefined;
      eye.open = 0;
      const opening = gsap.to(eye, { open: REST, duration: 1, ease: EASE_LID, delay: 0.2 });
      gsap.fromTo(
        eye,
        { open: REST },
        { open: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.8, onUpdate: (self) => self.progress > 0.003 && opening.progress() < 1 && opening.progress(1) } },
      );
      return () => {
        eye.open = REST;
      };
    },
    { scope: root, dependencies: [calm], revertOnUpdate: true },
  );

  return (
    <section ref={root} className="rhero">
      <HeaderOver />
      <Eye state={eye} palette={robot.world} mode={calm ? "still" : "live"} className="rhero-eye" />
      <div className="rhero-copy gutter">
        <MetalTitle name={intro.metalName} heading={robot.name} {...(intro.phoneLines ? { phoneLines: intro.phoneLines } : {})} metal={robot.metal} still={calm} as="h1" sweep />
        <div className="rhero-cols">
          <div className="rhero-words">
            <p className="t-subtitle">{intro.hook}</p>
            <p className="t-lead ash">{intro.lead}</p>
          </div>
          <OfferBlock slug={robot.slug} second="buy" />
        </div>
        <RiskLine />
      </div>
    </section>
  );
}
