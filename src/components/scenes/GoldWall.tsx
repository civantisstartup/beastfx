import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { useMemo, useRef } from "react";

import { LazyMount } from "@/components/frame/LazyMount";
import { Wall } from "@/components/webgl/wall/Wall";
import { WALL_STAGES, type WallControl } from "@/components/webgl/wall/wallModel";
import { captionClock } from "@/lib/captions";
import { gsap, isMeasuring, useGSAP } from "@/lib/gsap";
import { setLid } from "@/lib/lid";
import { useMotionOff } from "@/lib/motion";
import { usePhone } from "@/lib/phone";
import { marks, play } from "@/lib/score";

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

/** Where in the scroll the scales start to go dark: down to 141, then to 102. */
const SINKS = [0.29, 0.63] as const;

/** Opens one step as a lens while its figure widens: the figure changes, it never counts. */
function paint(step: HTMLElement, t: number) {
  setLid(step, t);
  const figure = step.querySelector<HTMLElement>("[data-wall-figure]");
  if (figure) figure.style.fontStretch = `${(62 + 56 * Math.min(Math.max(t, 0), 1)).toFixed(2)}%`;
}

/** Chapter 4, the wall of scales: 713 of them, then 141, then 102. */
export function GoldWall() {
  const { t, f, lang } = useCopy();
  const calm = useMotionOff();
  const phone = usePhone();
  const root = useRef<HTMLElement>(null);
  const wall = useMemo<WallControl>(
    () => ({
      s: 0,
      fallAt: null,
      read: (row, pan) => play((s) => s.scales.read(row, pan)),
      match: (pan) => play((s) => s.scales.match(pan)),
    }),
    [],
  );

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
      // the scales fall into place once, on the clock, when the scene reaches the top of the screen
      const fall = () => {
        if (wall.fallAt !== null || isMeasuring()) return;
        const r = el.getBoundingClientRect();
        // the page opened further down: the scales are already in place, in silence
        if (r.bottom <= 0) wall.fallAt = -1e9;
        else if (Math.abs(r.top) <= 2) {
          wall.fallAt = performance.now();
          play((s) => s.scales.settle(1));
        } else return;
        el.dataset["fallen"] = "1";
      };
      // 713 become 141, then 102
      const sinks = marks([...SINKS], (i) => play((s) => s.scales.sink(i ? 30 : 80)));
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: () => sinks(tl.progress()),
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * 2.8}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          // not onEnter: a pin that anticipates a fast scroll enters before the scene is at the top
          onLeave: fall,
          onUpdate: fall,
        },
      });
      tl.to(wall, { s: 1, duration: 15 }, SINKS[0] * 100)
        .to(wall, { s: 2, duration: 9 }, SINKS[1] * 100)
        .set({}, {}, 100);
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
    { scope: root, dependencies: [calm, phone, lang], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      className={`wall ${calm ? "is-calm" : ""}`}
      aria-label={t("The pattern library")}
    >
      <LazyMount className="wall-canvas">
        <Wall control={wall} still={calm} className="block h-full w-full" />
      </LazyMount>
      <div className="wall-shade" />
      <div className="wall-copy gutter">
        <h3 className="t-title wall-title">
          <Translated>Every scale is a market it remembers.</Translated>
        </h3>
        <div className="wall-steps">
          {STEPS.map((step, i) => (
            <div key={step.label} className="wall-step" data-wall-step>
              <p className="t-count" data-wall-figure>
                {f.number(WALL_STAGES[i])}
              </p>
              <p className="t-subtitle">
                <Translated>{step.label}</Translated>
              </p>
              <p className="t-body">
                <Translated>{step.text}</Translated>
              </p>
            </div>
          ))}
        </div>
        <p className="t-small ash wall-note">
          <Translated>
            Illustration. These lights are not live signals. Nothing learns while it trades: the
            library is fixed.
          </Translated>
        </p>
      </div>
    </section>
  );
}
