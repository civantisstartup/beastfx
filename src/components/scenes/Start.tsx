import { type CSSProperties, useRef } from "react";

import { Notice } from "@/components/frame/Notice";
import { Slit } from "@/components/frame/Slit";
import { robots } from "@/content/facts";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";

const [gold, , portfolio] = robots;
const STEPS = [
  { title: "Run the free demo.", text: "Download it on MQL5 and replay it on past prices in the MetaTrader Strategy Tester." },
  { title: "Then a demo account.", text: "Buy or rent, and let it trade with play money for a few weeks." },
  { title: "Then go live, gently.", text: "Start on the lowest risk. A raw spread or ECN account is recommended, and a VPS keeps it running when your computer is off." },
  { title: "Then give it time.", text: `Judge the gold robots over ${gold.judge}, Unstoppable over ${portfolio.judge.replace(" months", "")}. A week proves nothing, good or bad.` },
];

/** Chapter 9: four steps on one line that lights up with the scroll, one lens per step. */
export function Start() {
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const list = root.current?.querySelector<HTMLElement>(".steps");
      if (!list) return undefined;
      const steps = gsap.utils.toArray<HTMLElement>(".step", list);
      const clear = () => {
        list.style.setProperty("--f", "1");
        steps.forEach((s) => s.classList.add("is-on"));
      };
      clear();
      if (calm) return undefined;
      const s = { f: 0 };
      const draw = () => {
        list.style.setProperty("--f", s.f.toFixed(4));
        steps.forEach((step, i) => step.classList.toggle("is-on", s.f >= i / steps.length + 0.03));
      };
      draw();
      gsap.to(s, { f: 1, ease: "none", onUpdate: draw, scrollTrigger: { trigger: list, start: "top 78%", end: "bottom 70%", scrub: 0.8 } });
      return clear;
    },
    { scope: root, dependencies: [calm], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="start" className="start gutter" aria-labelledby="start-title">
      <h2 id="start-title" className="t-title">
        Test it before you trust it.
      </h2>
      <Notice />
      <ol className="steps" style={{ "--f": 1 } as CSSProperties}>
        <li className="steps-line" aria-hidden="true" />
        {STEPS.map((step) => (
          <li key={step.title} className="step is-on">
            <Slit />
            <h3 className="t-subtitle">{step.title}</h3>
            <p className="t-body">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
