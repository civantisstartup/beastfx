import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { type CSSProperties, useEffect, useRef, useState } from "react";

import { createCandles } from "@/lib/beast/candles";
import { createRivers, lane } from "@/lib/beast/rivers";
import { buzz } from "@/lib/beast/touch";
import { captions } from "@/lib/captions";
import { FRAME, hourCandles, MARKETS, NAME_ROWS, RIVERS } from "@/lib/converge";
import { gsap, useGSAP } from "@/lib/gsap";
import { setLid } from "@/lib/lid";
import { useMotionOff } from "@/lib/motion";
import { usePhone } from "@/lib/phone";
import { play } from "@/lib/score";

const CAPTIONS = [
  "Five currency pairs. Gold. Four stock indices. Bitcoin.",
  "One chart runs them all.",
  "Small losses. Bigger wins.",
  "And no AI in this one. On purpose.",
];
/** When each caption opens, on a scroll of 100. */
const TURNS = [0, 46, 72, 87];

const pc = (v: number) => `${(v * 100).toFixed(2)}%`;
/** Both layouts are written in the page: the stylesheet picks one, so nothing jumps when the page wakes up. */
const PLACE = {
  "--wl": pc(FRAME.wide.left),
  "--wr": pc(FRAME.wide.right),
  "--wt": pc(FRAME.wide.top),
  "--wh": pc(FRAME.wide.height),
  "--tl": pc(FRAME.tall.left),
  "--tr": pc(FRAME.tall.right),
  "--tt": pc(FRAME.tall.top),
  "--th": pc(FRAME.tall.height),
} as CSSProperties;
const nameAt = (i: number) =>
  ({
    "--wide": pc(lane(i, RIVERS.wide)),
    "--tall": pc(lane(i, RIVERS.tall)),
    "--row": pc(NAME_ROWS[i % 2]),
  }) as CSSProperties;

/** Chapter 6: eleven markets become one line, and that line opens one chart. */
export function Convergence() {
  const { t, lang } = useCopy();
  const calm = useMotionOff();
  const phone = usePhone();
  const root = useRef<HTMLElement>(null);
  const rivers = useRef<ReturnType<typeof createRivers> | null>(null);
  const [hot, setHot] = useState<number | null>(null);
  /** On touch: was this name already lit when the finger came down? */
  const touched = useRef<boolean | null>(null);

  useGSAP(
    () => {
      const el = root.current;
      const field = el?.querySelector<HTMLCanvasElement>(".conv-rivers");
      const frame = el?.querySelector<HTMLElement>(".conv-frame");
      const chart = el?.querySelector<HTMLCanvasElement>(".conv-candles");
      if (!el || !field || !frame || !chart) return undefined;
      const caps = gsap.utils.toArray<HTMLElement>(".cap", el);
      const clear = () => {
        [frame, ...caps].forEach((n) => n.removeAttribute("style"));
        el.dataset["merged"] = "1";
      };
      clear();
      const lines = createRivers(field, { ...(phone ? RIVERS.tall : RIVERS.wide), still: calm });
      const candles = createCandles(chart, {
        ...hourCandles(phone),
        still: calm,
        onClose: (_i, up) => play((c) => c.candle(up, 0.5, 0.5)),
      });
      const silence = () => play((c) => c.converge(0));
      rivers.current = lines;
      // nothing is drawn while the scene is off screen
      const io = new IntersectionObserver((entries) => {
        const on = entries.some((e) => e.isIntersecting);
        lines.setVisible(on);
        candles.setVisible(on);
      });
      io.observe(el);
      const end = () => {
        io.disconnect();
        rivers.current = null;
        lines.destroy();
        candles.destroy();
      };
      if (calm) {
        lines.set(1);
        candles.set(1);
        return end;
      }
      const s = { p: 0, frame: 0, chart: 0 };
      const join = () => {
        const k = s.p;
        lines.set(k);
        // eleven voices follow the eleven lines: at 1 they are one chord, and the hit plays by itself
        play((c) => c.converge(k));
        const merged = s.p >= 1;
        // the markets meet: felt once, on phones that can
        if (merged && el.dataset["merged"] === "0") buzz([20, 30, 90]);
        el.dataset["merged"] = merged ? "1" : "0";
      };
      join();
      setLid(frame, 0);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * 2.6}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onLeave: silence,
          onLeaveBack: silence,
        },
      });
      // the lines come together, the frame opens, and the chart builds itself inside it
      tl.to(s, { p: 1, duration: 40, onUpdate: join }, 6)
        .to(
          s,
          { frame: 1, duration: 3, ease: "power2.inOut", onUpdate: () => setLid(frame, s.frame) },
          47,
        )
        .to(s, { chart: 1, duration: 34, onUpdate: () => candles.set(s.chart) }, 50)
        .set({}, {}, 100);
      const words = captions(tl, caps, TURNS, phone);
      return () => {
        silence();
        words();
        end();
        clear();
      };
    },
    { scope: root, dependencies: [calm, phone, lang], revertOnUpdate: true },
  );

  useEffect(() => rivers.current?.focus(hot ?? -1), [hot, calm, phone]);

  return (
    <section
      ref={root}
      className={`conv ${calm ? "is-calm" : ""}`}
      aria-label={t("Eleven markets, one chart")}
    >
      <h3 className="sr-only-text">
        <Translated>Convergence.</Translated>
      </h3>
      <div className="conv-stage" style={PLACE}>
        <canvas className="conv-rivers" aria-hidden="true" />
        <ul className="conv-names">
          {MARKETS.map((m, i) => (
            <li key={m} style={nameAt(i)}>
              <button
                type="button"
                className={`conv-name ${hot === i ? "is-hot" : ""}`}
                aria-pressed={hot === i}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHot(i)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setHot(null)}
                onPointerDown={(e) => {
                  touched.current = e.pointerType === "mouse" ? null : hot === i;
                }}
                onFocus={() => setHot(i)}
                onBlur={() => setHot((h) => (h === i ? null : h))}
                onClick={() => {
                  if (touched.current !== null) setHot(touched.current ? null : i);
                  touched.current = null;
                }}
              >
                <Translated>{m}</Translated>
              </button>
            </li>
          ))}
        </ul>
        <div className="conv-frame" aria-hidden="true">
          <span className="t-small conv-label">
            <Translated>EURUSD, H1</Translated>
          </span>
          <canvas className="conv-candles" />
        </div>
        <div className="conv-veil" aria-hidden="true" />
      </div>
      <ol className="caps gutter">
        {CAPTIONS.map((text) => (
          <li key={text} className="t-subtitle cap">
            <Translated>{text}</Translated>
          </li>
        ))}
      </ol>
    </section>
  );
}
