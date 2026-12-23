import { useMemo, useRef } from "react";

import { LazyMount } from "@/components/frame/LazyMount";
import { Wall } from "@/components/webgl/wall/Wall";
import { WALL_STAGES, type WallControl } from "@/components/webgl/wall/wallModel";
import { captionClock } from "@/lib/captions";
import { gsap, useGSAP } from "@/lib/gsap";
import { setLid } from "@/lib/lid";
import { useMotionOff } from "@/lib/motion";
import { usePhone } from "@/lib/phone";

const STEPS = [
  {
    label: "patterns in the Original Logic",
    text: "Compiled by its author. It reads the list from the top and stops at the first one that looks close enough.",
  },
  {
    label: "in the Updated Logic",
    text: "Selected with Random Forest on prices from 2015 to 2022, then frozen. It compares them all, keeps the closest, and only trades with the trend.",
  },
  { label: "in Best Patterns Only", text: "The strictest set. Fewer trades." },
];

/** Opens one step as a lens while its figure widens: the figure changes, it never counts. */
function paint(step: HTMLElement, t: number) {
  setLid(step, t);
  const figure = step.querySelector<HTMLElement>("[data-wall-figure]");
  if (figure) figure.style.fontStretch = `${(62 + 56 * Math.min(Math.max(t, 0), 1)).toFixed(2)}%`;
}

/** Chapter 4, the wall of scales: 713 of them, then 141, then 102. */
export function GoldWall() {
  const calm = useMotionOff();
  const phone = usePhone();
  const root = useRef<HTMLElement>(null);
  const wall = useMemo<WallControl>(() => ({ s: 0 }), []);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const steps = gsap.utils.toArray<HTMLElement>("[data-wall-step]", el);
      const clear = () => {
        wall.s = 0;
        steps.forEach((s) => {
          s.removeAttribute("style");
          s.querySelector("[data-wall-figure]")?.removeAttribute("style");
        });
      };
      clear();
      if (calm) return;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * 2.8}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      tl.to(wall, { s: 1, duration: 15 }, 29).to(wall, { s: 2, duration: 9 }, 63).set({}, {}, 100);
      // on a phone the three steps play on the clock: one flick cannot jump over the second
      if (phone) {
        const spoken = captionClock(tl, steps, [0, 32, 66], paint);
        return () => {
          spoken();
          clear();
        };
      }
      const lids = steps.map((_, i) => ({ t: i === 0 ? 1 : 0 }));
      steps.forEach((s, i) => paint(s, lids[i].t));
      const move = (i: number, t: number, at: number) =>
        tl.to(
          lids[i],
          { t, duration: 3.5, ease: "power2.inOut", onUpdate: () => paint(steps[i], lids[i].t) },
          at,
        );
      move(0, 0, 27);
      move(1, 1, 32);
      move(1, 0, 61);
      move(2, 1, 66);
      return clear;
    },
    { scope: root, dependencies: [calm, phone], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      className={`wall ${calm ? "is-calm" : ""}`}
      aria-label="The pattern library"
    >
      <LazyMount className="wall-canvas">
        <Wall control={wall} still={calm} className="block h-full w-full" />
      </LazyMount>
      <div className="wall-shade" />
      <div className="wall-copy gutter">
        <h3 className="t-title wall-title">Every scale is a market it remembers.</h3>
        <div className="wall-steps">
          {STEPS.map((step, i) => (
            <div key={step.label} className="wall-step" data-wall-step>
              <p className="t-count" data-wall-figure>
                {WALL_STAGES[i]}
              </p>
              <p className="t-subtitle">{step.label}</p>
              <p className="t-body">{step.text}</p>
            </div>
          ))}
        </div>
        <p className="t-small ash wall-note">
          Illustration. These lights are not live signals. Nothing learns while it trades: the
          library is fixed.
        </p>
      </div>
    </section>
  );
}
