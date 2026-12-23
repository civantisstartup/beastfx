import { type CSSProperties, useMemo, useRef } from "react";

import { LazyMount } from "@/components/frame/LazyMount";
import { Eye } from "@/components/webgl/eye/Eye";
import { createEyeState } from "@/components/webgl/eye/eyeState";
import { captionTurns } from "@/lib/captions";
import { gsap, useGSAP } from "@/lib/gsap";
import { setLid } from "@/lib/lid";
import { useMotionOff } from "@/lib/motion";
import { pathOf } from "@/lib/polyline";
import { SHOT, SHOT_ENTRY_AT, SHOT_PRICE, shotTo } from "@/lib/shot";

const CAPTIONS = ["It goes in with both exits already set.", "No second bet. No averaging down. It holds.", "Taken.", "Then it waits."];
/** When each caption opens, on a scroll of 100. */
const TURNS = [20, 36, 70, 89];
/** Half closed. */
const WAIT = 0.4;

const pc = (v: number) => `${v / 10}%`;
const PLACE = { "--entry-x": pc(SHOT.entryX), "--entry": pc(SHOT.entryY), "--target": pc(SHOT.target), "--stop": pc(SHOT.stop), "--end-x": pc(SHOT.endX) } as CSSProperties;

/** Chapter 5: one trade, from the entry to the target, then the wait. */
export function OneShot() {
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  const eye = useMemo(() => createEyeState({ open: WAIT, pupil: 0.1, chart: 0.7 }), []);

  useGSAP(
    () => {
      const el = root.current;
      const stage = el?.querySelector<HTMLElement>(".shot-stage");
      const path = el?.querySelector<SVGPathElement>(".shot-price");
      const tip = el?.querySelector<HTMLElement>(".shot-tip");
      const eyeBox = el?.querySelector<HTMLElement>(".shot-eye");
      if (!el || !stage || !path || !tip || !eyeBox) return undefined;
      const caps = gsap.utils.toArray<HTMLElement>(".cap", el);
      const clear = () => {
        [stage, tip, eyeBox, ...caps].forEach((n) => n.removeAttribute("style"));
        Object.entries(PLACE).forEach(([k, v]) => stage.style.setProperty(k, String(v)));
        path.setAttribute("d", pathOf(SHOT_PRICE));
        eye.open = WAIT;
        delete el.dataset["taken"];
      };
      clear();
      if (calm) return undefined;
      const small = window.innerWidth < 768;
      const s = { f: 0, o: 0, lit: 0, lid: 1 };
      const draw = () => {
        const points = shotTo(s.f);
        const at = points[points.length - 1];
        path.setAttribute("d", pathOf(points));
        tip.style.left = pc(at[0]);
        tip.style.top = pc(at[1]);
      };
      const exits = () => stage.style.setProperty("--o", s.o.toFixed(4));
      const light = () => {
        stage.style.setProperty("--lit", s.lit.toFixed(4));
        el.dataset["taken"] = s.lit > 0 ? "1" : "0";
      };
      draw();
      exits();
      light();
      eye.open = 0;
      gsap.set(eyeBox, { autoAlpha: 0 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * (small ? 1.82 : 2.6)}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      // it comes in, the two exits open like lids, it hesitates, it touches the target
      tl.to(s, { f: SHOT_ENTRY_AT, duration: 20, onUpdate: draw }, 0)
        .to(s, { o: 1, duration: 8, ease: "power3.inOut", onUpdate: exits }, 20)
        .to(s, { f: 1, duration: 42, onUpdate: draw }, 28)
        .to(s, { lit: 1, duration: 6, ease: "power2.out", onUpdate: light }, 70)
        // everything clears, and one eye waits
        .to(s, { lid: 0, duration: 5, ease: "power2.inOut", onUpdate: () => setLid(stage, s.lid) }, 81)
        .to(eyeBox, { autoAlpha: 1, duration: 1 }, 85)
        .to(eye, { open: WAIT, duration: 10, ease: "power2.out" }, 86)
        .set({}, {}, 100);
      const words = captionTurns(tl, caps, TURNS);
      return () => {
        words();
        clear();
      };
    },
    { scope: root, dependencies: [calm], revertOnUpdate: true },
  );

  return (
    <section ref={root} className={`shot ${calm ? "is-calm" : ""}`} aria-label="One shot">
      <h3 className="sr-only-text">One shot.</h3>
      <LazyMount className="shot-eye">
        <Eye state={eye} palette="ember" mode={calm ? "still" : "live"} className="block h-full w-full" />
      </LazyMount>
      <div className="shot-stage" style={PLACE} aria-hidden="true">
        <div className="shot-zone shot-target">
          <span className="t-small">Target</span>
        </div>
        <div className="shot-zone shot-stop">
          <span className="t-small">Stop</span>
        </div>
        <div className="shot-taken" />
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
          <path className="shot-price" d={pathOf(SHOT_PRICE)} />
        </svg>
        <span className="shot-entry">
          <span className="t-small ash">Entry</span>
        </span>
        <span className="tip shot-tip" />
      </div>
      <ol className="caps gutter">
        {CAPTIONS.map((text) => (
          <li key={text} className="t-subtitle cap">
            {text}
          </li>
        ))}
      </ol>
    </section>
  );
}
