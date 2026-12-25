import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { type CSSProperties, useRef } from "react";

import { Slit } from "@/components/frame/Slit";
import { CANDLE_AT, CANDLE_FROM, gateAt, gateOpen, SPARKS, sparkAt } from "@/lib/gates";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { panOf, play } from "@/lib/score";

const GATES = [
  ["Momentum.", "Nothing happens until the market moves with force."],
  ["Pattern.", "It must look close enough to something in the library."],
  ["Trend.", "The bigger trend must agree."],
  ["Volatility.", "The threshold follows the price of gold."],
  ["Conditions.", "Too wide a spread, or a day you switched off: it stays out."],
];
const place = (at: number) => ({ "--at": `${at * 100}%` }) as CSSProperties;

/** /my-ai-gold: five gates. Twelve sparks leave, eleven die, one becomes a trade with its stop and target. */
export function FiveGates() {
  const { t, lang } = useCopy();
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      const candle = el?.querySelector<HTMLElement>(".gates-candle");
      if (!el || !candle) return undefined;
      const sparks = gsap.utils.toArray<HTMLElement>(".gates-spark", el);
      const gates = gsap.utils.toArray<HTMLElement>(".gate", el);
      const clear = () => {
        sparks.forEach((s) => s.removeAttribute("style"));
        gates.forEach((g) => g.style.setProperty("--open", "1"));
        candle.style.setProperty("--born", "1");
        el.dataset["passed"] = "1";
      };
      clear();
      if (calm) return undefined;
      const s = { p: 0 };
      // what was true on the frame before: a sound plays when something happens going down, never going back up
      const was = { p: 0, through: 0, dead: sparks.map(() => false), open: gates.map(() => false) };
      const draw = () => {
        let through = 0;
        const down = s.p > was.p;
        was.p = s.p;
        sparks.forEach((spark, k) => {
          const now = sparkAt(k, s.p);
          if (down && now.dead && !was.dead[k]) play((c) => c.candle(false, 0));
          was.dead[k] = now.dead;
          const born =
            SPARKS[k] === null ? Math.min(Math.max((s.p - CANDLE_FROM) / 0.04, 0), 1) : 0;
          spark.style.setProperty("--at", `${(now.at * 100).toFixed(2)}%`);
          spark.style.opacity = (now.light * (1 - born)).toFixed(3);
          if (SPARKS[k] === null && now.at > gateAt(GATES.length - 1)) through++;
        });
        gates.forEach((gate, g) => {
          const open = gateOpen(g, s.p);
          gate.style.setProperty("--open", open.toFixed(3));
          if (down && open > 0.5 && !was.open[g]) {
            const pan = panOf(gate);
            play((c) => c.lid(true, 0.3, pan));
          }
          was.open[g] = open > 0.5;
        });
        candle.style.setProperty(
          "--born",
          Math.min(Math.max((s.p - CANDLE_FROM) / 0.04, 0), 1).toFixed(3),
        );
        if (down && through > was.through) play((c) => c.scales.match(0));
        was.through = through;
        el.dataset["passed"] = String(through);
      };
      draw();
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * 3}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      tl.to(s, { p: 1, duration: 96, onUpdate: draw }, 2).set({}, {}, 100);
      return clear;
    },
    { scope: root, dependencies: [calm, lang], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      className={`gates gutter ${calm ? "is-calm" : ""}`}
      aria-label={t("Five gates")}
    >
      <h3 className="t-title gates-title">
        <Translated>Most signals die here.</Translated>
      </h3>
      <div className="gates-field">
        <div className="gates-path" aria-hidden="true">
          <span className="gates-rail" />
          {SPARKS.map((_, k) => (
            <span key={k} className="tip gates-spark" />
          ))}
          <div className="gates-candle" style={place(CANDLE_AT)}>
            <span className="gates-exit gates-target t-small">
              <Translated>Target</Translated>
            </span>
            <span className="gates-body" />
            <span className="gates-exit gates-stop t-small">
              <Translated>Stop</Translated>
            </span>
          </div>
        </div>
        <ol className="gates-list">
          {GATES.map(([name, text]) => (
            <li key={name} className="gate">
              <Slit />
              <p className="t-small">
                <strong>
                  <Translated>{name}</Translated>
                </strong>{" "}
                <Translated>{text}</Translated>
              </p>
            </li>
          ))}
        </ol>
      </div>
      <p className="t-small ash gates-note">
        <Translated>
          The Updated Logic, simplified. The number of sparks is an illustration, not a measured
          rate.
        </Translated>
      </p>
    </section>
  );
}
