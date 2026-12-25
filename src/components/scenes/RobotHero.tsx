import { useCopy } from "@/lib/localized";
import { enterIntro } from "@/lib/enter";
import { Translated } from "@/components/frame/Translated";
import { useMemo, useRef } from "react";

import { HeaderOver } from "@/components/frame/HeaderOver";
import { OfferBlock } from "@/components/frame/OfferBlock";
import { RiskLine } from "@/components/frame/RiskLine";
import { Eye } from "@/components/webgl/eye/Eye";
import { createEyeState } from "@/components/webgl/eye/eyeState";
import { GoldName } from "@/components/webgl/gold/GoldName";
import type { Robot } from "@/lib/format";
import { EASE_LID, gsap, useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { usePhone } from "@/lib/phone";

export type RobotIntro = { hook: string; lead: string };
const REST = 0.8;

/** A robot page's hero: the eye opens in one second, the light crosses the name once, the lids close as you scroll away. */
export function RobotHero({ robot, intro }: { robot: Robot; intro: RobotIntro }) {
  const { t, lang } = useCopy();
  const calm = useMotionOff();
  const phone = usePhone();
  const root = useRef<HTMLElement>(null);
  const eye = useMemo(() => createEyeState({ open: REST, pupil: 0.14, cy: 0.05 }), []);

  useGSAP(
    () => {
      const el = root.current;
      eye.open = REST;
      // on a phone the iris takes 70% of the width
      eye.iris = phone ? 0.7 : 0;
      if (calm || !el) return undefined;
      eye.open = 0;
      const opening = gsap.to(eye, { open: REST, duration: 1, ease: EASE_LID, delay: 0.2 });
      const release = enterIntro(opening);
      gsap.fromTo(
        eye,
        { open: REST },
        {
          open: 0,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
            onUpdate: (self) =>
              self.progress > 0.003 && opening.progress() < 1 && opening.progress(1),
          },
        },
      );
      return () => {
        release();
        eye.open = REST;
      };
    },
    { scope: root, dependencies: [calm, phone, lang], revertOnUpdate: true },
  );

  return (
    <section ref={root} className="rhero">
      <HeaderOver />
      <Eye state={eye} palette={robot.world} mode={calm ? "still" : "live"} className="rhero-eye" />
      <div className="rhero-copy gutter">
        <GoldName slug={robot.slug} still={calm} as="h1" />
        <div className="rhero-cols">
          <div className="rhero-words">
            <p className="t-subtitle">
              <Translated>{intro.hook}</Translated>
            </p>
            <p className="t-lead ash">
              <Translated>{intro.lead}</Translated>
            </p>
          </div>
          <OfferBlock slug={robot.slug} second="buy" />
        </div>
        <RiskLine />
      </div>
    </section>
  );
}
