import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { Link } from "@tanstack/react-router";
import { useMemo, useRef } from "react";

import { LazyMount } from "@/components/frame/LazyMount";
import { RiskLine } from "@/components/frame/RiskLine";
import { Eye } from "@/components/webgl/eye/Eye";
import { createEyeState } from "@/components/webgl/eye/eyeState";
import { robotOf, type RobotSlug } from "@/lib/format";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { lidReveal } from "@/lib/reveal";

const OPEN = 0.9;

/** Chapter 11: the last look. At the very bottom the lids close, and the last line of light is the footer's top border. */
export function LastLook({ slug = "my-ai-gold" }: { slug?: RobotSlug }) {
  const { t, lang } = useCopy();
  const robot = robotOf(slug);
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  const eye = useMemo(() => createEyeState({ open: OPEN, pupil: 0.3, cy: 0.2 }), []);

  useGSAP(
    () => {
      const el = root.current;
      const line = el?.querySelector<HTMLElement>(".last-line");
      if (!el || !line) return undefined;
      eye.open = OPEN;
      line.removeAttribute("style");
      if (calm) return undefined;
      const words = lidReveal(el);
      const s = { t: 0 };
      const paint = () => {
        line.style.transform = `scaleX(${s.t.toFixed(4)})`;
        el.dataset["shut"] = s.t >= 0.999 ? "1" : "0";
      };
      paint();
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "bottom bottom",
          end: "max",
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      tl.to(eye, { open: 0, duration: 1 }, 0).to(s, { t: 1, duration: 0.5, onUpdate: paint }, 0.5);
      return () => {
        words();
        eye.open = OPEN;
        line.removeAttribute("style");
      };
    },
    { scope: root, dependencies: [calm, lang], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      className="last"
      data-world={robot.world}
      data-robot={robot.slug}
      aria-labelledby="last-title"
    >
      <LazyMount className="last-eye">
        <Eye
          state={eye}
          palette={robot.world}
          mode={calm ? "still" : "live"}
          className="block h-full w-full"
        />
      </LazyMount>
      <div className="last-copy gutter">
        <h2 id="last-title" className="t-statement" data-lid="125">
          <Translated>Look it in the eye.</Translated>
        </h2>
        <p className="t-lead">
          <Translated>The demo is free. The results are public. The decision is yours.</Translated>
        </p>
        <div className="offer-actions">
          <a className="pill pill-gold" href={robot.url} target="_blank" rel="noopener noreferrer">
            {t(slug === "my-ai-gold" ? "Try My AI Gold for free" : "Try the free demo")}
          </a>
          <Link className="pill pill-line" to="/live">
            <Translated>See the live accounts</Translated>
          </Link>
        </div>
        <RiskLine />
      </div>
      <span className="last-line" />
    </section>
  );
}
