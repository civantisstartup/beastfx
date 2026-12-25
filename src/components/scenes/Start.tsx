import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { type CSSProperties, useRef } from "react";

import { Notice } from "@/components/frame/Notice";
import { Slit } from "@/components/frame/Slit";
import { robots } from "@/content/facts";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { followLine, lineMoments, STEP_SOUNDS, watchLine } from "@/lib/lineScore";
import { panOf, play } from "@/lib/score";

const [gold, , portfolio] = robots;
const STEPS = [
  {
    title: "Run the free demo.",
    text: "Download it on MQL5 and replay it on past prices in the MetaTrader Strategy Tester.",
  },
  {
    title: "Then a demo account.",
    text: "Buy or rent, and let it trade with play money for a few weeks.",
  },
  {
    title: "Then go live, gently.",
    text: "Start on the lowest risk. A raw spread or ECN account is recommended, and a VPS keeps it running when your computer is off.",
  },
  {
    title: "Then give it time.",
    text: `Judge the gold robots over ${gold.judge}, Unstoppable over ${portfolio.judge.replace(" months", "")}. A week proves nothing, good or bad.`,
  },
];

/** Chapter 9: four steps on one line that lights up with the scroll, one lens per step. */
export function Start() {
  const { t, lang } = useCopy();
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
      const wide = window.matchMedia("(min-width: 900px)");
      const voice = watchLine(
        list,
        () => s.f,
        () => (wide.matches ? s.f * 1.6 - 0.8 : -0.3),
      );
      const moments = lineMoments(
        steps.map((_, i) => i / steps.length + 0.03),
        (i) => {
          const eye = steps[i].querySelector(".slit");
          const pan = panOf(eye ?? steps[i]);
          play((sound) => {
            sound.lid(true, 0.3, pan);
            sound.knot(STEP_SOUNDS[i], pan);
          });
        },
      );
      const draw = () => {
        list.style.setProperty("--f", s.f.toFixed(4));
        steps.forEach((step, i) => step.classList.toggle("is-on", s.f >= i / steps.length + 0.03));
        moments(s.f, voice.seen());
      };
      draw();
      const stop = followLine(list, s, 0.78, 0.7, draw);
      return () => {
        stop();
        voice.stop();
        clear();
      };
    },
    { scope: root, dependencies: [calm, lang], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="start" className="start gutter" aria-labelledby="start-title">
      <h2 id="start-title" className="t-title">
        <Translated>Test it before you trust it.</Translated>
      </h2>
      <Notice />
      <ol className="steps" style={{ "--f": 1 } as CSSProperties}>
        <li className="steps-line" aria-hidden="true" />
        {STEPS.map((step) => (
          <li key={step.title} className="step is-on">
            <Slit />
            <h3 className="t-subtitle">
              <Translated>{step.title}</Translated>
            </h3>
            <p className="t-body">
              <Translated>{step.text}</Translated>
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
