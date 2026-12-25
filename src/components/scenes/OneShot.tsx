import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { type CSSProperties, useMemo, useRef, useState } from "react";

import { LazyMount } from "@/components/frame/LazyMount";
import { Eye } from "@/components/webgl/eye/Eye";
import { createEyeState } from "@/components/webgl/eye/eyeState";
import { createCandles } from "@/lib/beast/candles";
import { buzz } from "@/lib/beast/touch";
import { captions } from "@/lib/captions";
import { gsap, useGSAP } from "@/lib/gsap";
import { setLid } from "@/lib/lid";
import { useMotionOff } from "@/lib/motion";
import { usePhone } from "@/lib/phone";
import { marks, play } from "@/lib/score";
import { SHOT_AT, shotCandles } from "@/lib/shot";

const CAPTIONS = [
  "It goes in with both exits already set.",
  "No second bet. No averaging down. It holds.",
  "Taken.",
  "Then it waits.",
];
/** When each caption opens, on a scroll of 100. */
const TURNS = [20, 36, 70, 89];
/** Half closed. */
const WAIT = 0.4;

const pc = (v: number) => `${(v * 100).toFixed(2)}%`;
const PLACE = {
  "--entry-x": pc(SHOT_AT.entryX),
  "--entry": pc(SHOT_AT.entryY),
  "--target": pc(SHOT_AT.target),
  "--stop": pc(SHOT_AT.stop),
} as CSSProperties;
/** Where in the scroll the last candle closes on the target. */
const TAKEN = 0.7;
/** Where in the scroll the pull before the target begins. */
const PULL = 0.54;
/** Where in the scroll the two exits open, and where the stage shuts for the wait. */
const LIDS = [0.2, 0.81];
/** Where in the scroll the eye that waits comes in. Before that it is not drawn. */
const WAITS = 0.84;

/** Chapter 5: one trade, from the entry to the target, then the wait. */
export function OneShot() {
  const { t, lang } = useCopy();
  const calm = useMotionOff();
  const phone = usePhone();
  const root = useRef<HTMLElement>(null);
  const [waits, setWaits] = useState(false);
  const eye = useMemo(() => createEyeState({ open: WAIT, pupil: 0.1, chart: 0.7 }), []);

  useGSAP(
    () => {
      const el = root.current;
      const stage = el?.querySelector<HTMLElement>(".shot-stage");
      const canvas = el?.querySelector<HTMLCanvasElement>(".shot-candles");
      const eyeBox = el?.querySelector<HTMLElement>(".shot-eye");
      if (!el || !stage || !canvas || !eyeBox) return undefined;
      const caps = gsap.utils.toArray<HTMLElement>(".cap", el);
      const clear = () => {
        [stage, eyeBox, ...caps].forEach((n) => n.removeAttribute("style"));
        Object.entries(PLACE).forEach(([k, v]) => stage.style.setProperty(k, String(v)));
        eye.open = WAIT;
        delete el.dataset["taken"];
      };
      clear();
      const drawn = shotCandles(phone);
      const candles = createCandles(canvas, {
        ...drawn,
        still: calm,
        onClose: (i, up, pan) =>
          play((s) => s.candle(up, ((drawn.series[i]?.[3] ?? 0) + 100) / 240, pan)),
      });
      // the candles only move while the scene is on screen
      const io = new IntersectionObserver((entries) =>
        candles.setVisible(entries.some((e) => e.isIntersecting)),
      );
      io.observe(el);
      const end = () => {
        io.disconnect();
        candles.destroy();
      };
      if (calm) {
        candles.set(1);
        return end;
      }
      // a phone never starts a pinned scene on a black screen: its first candle is already there
      const s = { f: phone ? 1 / 9 : 0, o: 0, lit: 0, lid: 1 };
      const price = () => candles.set(s.f);
      const exits = () => stage.style.setProperty("--o", s.o.toFixed(4));
      const light = () => stage.style.setProperty("--lit", s.lit.toFixed(4));
      price();
      exits();
      light();
      eye.open = 0;
      gsap.set(eyeBox, { autoAlpha: 0 });
      // the target is touched: a wave of light travels back through the candles, in 900ms
      const wave = { v: 0 };
      const flare = gsap.fromTo(
        wave,
        { v: 0 },
        {
          v: 1.15,
          duration: 0.9,
          ease: "none",
          paused: true,
          onUpdate: () => candles.flare(wave.v),
          onComplete: () => candles.flare(-1),
        },
      );
      let taken = false;
      // going down the exits open and the stage shuts; going back up the same lids move the other way
      const lids = marks(
        LIDS,
        (i) => play((s) => (i ? s.lid(false, 1) : s.lid(true, 0.55, 0.3))),
        (i) => play((s) => (i ? s.lid(true, 1) : s.lid(false, 0.55, 0.3))),
      );
      let before = 0;
      let pull = 0;
      const slack = () => {
        pull = 0;
        play((s) => s.tension(0));
      };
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
          onLeave: slack,
          onLeaveBack: slack,
        },
        onUpdate: () => {
          const p = tl.progress();
          setWaits(p >= WAITS);
          lids(p);
          // the pull rises until the target, going down only
          const k = p > before && p >= PULL && p < TAKEN ? (p - PULL) / (TAKEN - PULL) : 0;
          before = p;
          if (k !== pull) {
            pull = k;
            play((s) => s.tension(k));
          }
          const now = p >= TAKEN - 0.0005;
          if (now === taken) return;
          taken = now;
          el.dataset["taken"] = now ? "1" : "0";
          flare.pause();
          candles.flare(-1);
          if (now) {
            flare.restart();
            play((s) => s.taken());
            buzz([30, 50, 140]);
          }
        },
      });
      // the candles before the entry, the two exits open like lids, it drops, holds, comes back, and touches the target
      tl.to(s, { f: 1 / 3, duration: 18, onUpdate: price }, 2)
        .to(s, { o: 1, duration: 8, ease: "power3.inOut", onUpdate: exits }, 20)
        .to(s, { f: 1, duration: 42, onUpdate: price }, 28)
        .to(s, { lit: 1, duration: 6, ease: "power2.out", onUpdate: light }, TAKEN * 100)
        // everything clears, and one eye waits
        .to(
          s,
          { lid: 0, duration: 5, ease: "power2.inOut", onUpdate: () => setLid(stage, s.lid) },
          81,
        )
        .to(eyeBox, { autoAlpha: 1, duration: 1 }, 85)
        .to(eye, { open: WAIT, duration: 10, ease: "power2.out" }, 86)
        .set({}, {}, 100);
      const words = captions(tl, caps, TURNS, phone);
      return () => {
        slack();
        flare.kill();
        words();
        end();
        clear();
      };
    },
    { scope: root, dependencies: [calm, phone, lang], revertOnUpdate: true },
  );

  return (
    <section ref={root} className={`shot ${calm ? "is-calm" : ""}`} aria-label={t("One shot")}>
      <h3 className="sr-only-text">
        <Translated>One shot.</Translated>
      </h3>
      <LazyMount className="shot-eye">
        <Eye
          state={eye}
          palette="ember"
          mode={calm ? "still" : waits ? "live" : "rest"}
          className="block h-full w-full"
        />
      </LazyMount>
      <div className="shot-stage" style={PLACE}>
        <div className="shot-zone shot-target" aria-hidden="true">
          <span className="t-small">
            <Translated>Target</Translated>
          </span>
        </div>
        <div className="shot-zone shot-stop" aria-hidden="true">
          <span className="t-small">
            <Translated>Stop</Translated>
          </span>
        </div>
        <div className="shot-taken" aria-hidden="true" />
        <canvas className="shot-candles" aria-hidden="true" />
        <span className="t-small ash shot-entry" aria-hidden="true">
          <Translated>Entry</Translated>
        </span>
        <span className="note shot-note">
          <Translated>Illustration.</Translated>
        </span>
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
