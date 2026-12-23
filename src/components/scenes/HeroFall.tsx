import { useMemo, useRef, useState } from "react";

import { HeaderOver } from "@/components/frame/HeaderOver";
import { Eye } from "@/components/webgl/eye/Eye";
import { createEyeState } from "@/components/webgl/eye/eyeState";
import { EASE_LID, EASE_OUT, gsap, useGSAP } from "@/lib/gsap";
import { setLid } from "@/lib/lid";
import { captionClock } from "@/lib/captions";
import { useMotionOff } from "@/lib/motion";
import { usePhone } from "@/lib/phone";
import { marks as moments, play } from "@/lib/score";

import { HeroCopy } from "./HeroCopy";

/** Chapter 2, the five sentences. "hold" stretches a sentence, "lit" is what the candles do when it arrives. */
const LINES = [
  { text: "It doesn’t get tired.", hold: 1 },
  { text: "It doesn’t get greedy.", hold: 1 },
  { text: "It doesn’t get scared.", hold: 1 },
  { text: "It waits.", hold: 1.85, lit: 0 },
  { text: "Then it strikes.", hold: 1.5, lit: 1.7 },
] as const;

const REST = { open: 0.8, pupil: 0.12 };

/** Chapters 1 and 2: the eye opens, then the scroll falls through its pupil. */
export function HeroFall() {
  const calm = useMotionOff();
  const phone = usePhone();
  const root = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const eye = useMemo(() => createEyeState({ open: 0, pupil: 0.6, cy: 0.14 }), []);
  const [intro, setIntro] = useState<"pending" | "done">("pending");

  useGSAP(
    () => {
      const el = root.current;
      const words = copy.current;
      if (!el || !words) return;
      const small = phone;
      const title = el.querySelector<HTMLElement>("[data-hero-title]");
      const lines = gsap.utils.toArray<HTMLElement>("[data-fall-line]", el);
      const rest = gsap.utils.toArray<HTMLElement>("[data-hero-rest], .header-over", el);
      // the header too: left hidden, the calm version would have no sound button
      const clear = () =>
        [title, words, ...lines, ...rest].forEach((n) => n?.removeAttribute("style"));
      // on a phone the iris is as wide as the screen: both corners are out of the frame
      Object.assign(eye, createEyeState({ cy: small ? 0.3 : 0.14, iris: small ? 1 : 0 }));
      setIntro("done");

      if (calm) {
        clear();
        return;
      }

      // Black, a slit of light, a pause, then the eye opens and the pupil adapts.
      const width = small ? 106 : 125;
      const head = { t: 0 };
      Object.assign(eye, { open: 0, pupil: 0.6 });
      if (title) setLid(title, 0, width);
      gsap.set(rest, { autoAlpha: 0 });
      const opening = gsap.timeline();
      opening
        .call(() => play((s) => s.lid(true, 1)), [], 0.85)
        .to(eye, { open: 0.06, duration: 0.3, ease: "power2.out" }, 0.25)
        .to(eye, { open: REST.open, duration: 1, ease: EASE_LID }, 0.85)
        .to(eye, { pupil: REST.pupil, duration: 1.5, ease: "power2.out" }, 1.1)
        .to(
          head,
          {
            t: 1,
            duration: 1,
            ease: EASE_LID,
            onUpdate: () => title && setLid(title, head.t, width),
          },
          0.85,
        )
        .to(rest, { autoAlpha: 1, duration: 0.7, stagger: 0.07, ease: EASE_OUT }, 1.5);

      // "It waits.": the room goes quiet and a heart beats. "Then it strikes.": the hit, with the candles.
      let beat = 0;
      const settle = () => {
        if (!beat) return;
        window.clearInterval(beat);
        beat = 0;
        play((s) => s.hush(false));
      };
      let cross = (_p: number) => {};

      // The fall, scrubbed: the same length on a phone as on a computer.
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: () => cross(tl.progress()),
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * 5.2}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (self.progress > 0.003 && opening.progress() < 1) opening.progress(1);
          },
        },
      });
      tl.fromTo(
        [words, el.querySelector(".header-over")],
        { autoAlpha: 1, y: 0 },
        { autoAlpha: 0, y: -36, duration: 6, immediateRender: false },
        0,
      )
        .fromTo(eye, { open: REST.open }, { open: 1, duration: 10, immediateRender: false }, 2)
        .fromTo(eye, { pupil: REST.pupil }, { pupil: 0.8, duration: 14, immediateRender: false }, 2)
        .to(eye, { cy: 0, chart: 0, duration: 12 }, 2)
        .to(eye, { candle: 1, duration: 12, ease: "power1.inOut" }, 9)
        .to(eye, { dive: 1, duration: 24, ease: "power2.in" }, 11)
        .to(el.querySelector(".herofall-floor"), { opacity: 1, duration: 6 }, 30);

      let at = 36;
      const unit = (100 - at) / LINES.reduce((sum, l) => sum + l.hold, 0);
      const marks: number[] = [];
      lines.forEach((line, i) => {
        const spec = LINES[i];
        if (!spec) return;
        const span = unit * spec.hold;
        marks.push(at);
        if ("lit" in spec)
          tl.fromTo(
            eye,
            { lit: spec.lit === 0 ? 1 : 0 },
            { lit: spec.lit, duration: spec.lit === 0 ? 0.25 : 0.9, immediateRender: false },
            at,
          );
        if (!small) {
          const p = { t: 0 };
          const paint = () => setLid(line, p.t, 125);
          tl.to(p, { t: 1, duration: 2.6, ease: "power2.inOut", onUpdate: paint }, at);
          if (i < lines.length - 1)
            tl.to(p, { t: 0, duration: 2, ease: "power2.in", onUpdate: paint }, at + span - 2);
        }
        at += span;
      });
      tl.set({}, {}, 100);
      cross = moments(
        [(marks[3] ?? 100) / 100, (marks[4] ?? 100) / 100],
        (i) => {
          settle();
          if (i === 1) return play((s) => (s.hush(false), s.strike(1)));
          const thud = () => play((s) => s.heartbeat(0));
          play((s) => s.hush(true));
          thud();
          beat = window.setInterval(thud, 1150);
        },
        settle,
      );
      // on a phone one flick crosses several marks: the sentences play on the clock, and none is skipped
      const spoken = small
        ? captionClock(tl, lines, marks, (el, t) => setLid(el, t, 125))
        : undefined;

      return () => {
        settle();
        spoken?.();
        clear();
      };
    },
    { scope: root, dependencies: [calm, phone], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      className={`herofall ${calm ? "is-calm" : ""}`}
      data-intro={intro}
      data-world="gold"
    >
      <noscript>
        <style>{`.herofall[data-intro="pending"] .hero-copy > * { visibility: visible !important; }`}</style>
      </noscript>
      <div className="herofall-stage">
        <Eye state={eye} palette="gold" mode={calm ? "still" : "live"} className="herofall-eye" />
        <div className="herofall-floor" />
        <HeaderOver />
        <HeroCopy ref={copy} calm={calm} />
      </div>
      <div className="fall-lines">
        {LINES.map((l) => (
          <p
            key={l.text}
            className="fall-line t-statement"
            data-fall-line
            data-dark={"lit" in l && l.lit === 0 ? "" : undefined}
            data-strike={"lit" in l && l.lit > 0 ? "" : undefined}
          >
            {l.text}
          </p>
        ))}
      </div>
    </section>
  );
}
