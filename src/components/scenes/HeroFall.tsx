import { useCopy } from "@/lib/localized";
import { enterIntro } from "@/lib/enter";
import { Translated } from "@/components/frame/Translated";
import { useEffect, useMemo, useRef, useState } from "react";

import { HeaderOver } from "@/components/frame/HeaderOver";
import { createEyeHandle, Eye } from "@/components/webgl/eye/Eye";
import { createEyeState } from "@/components/webgl/eye/eyeState";
import { createDescent, type DescentMoment } from "@/lib/beast/descent";
import { createLanding } from "@/lib/beast/landing";
import { buzz, touch } from "@/lib/beast/touch";
import {
  DIVE_AT,
  DIVE_UNITS,
  EYE_UNTIL,
  FALL_LINES,
  FALL_SCREENS,
  FALL_UNITS,
  LANDED_AT,
  LINES_AT,
  LINES_UNITS,
  SCENE_FROM,
} from "@/lib/fall";
import { EASE_LID, EASE_OUT, gsap, useGSAP } from "@/lib/gsap";
import { setLid } from "@/lib/lid";
import { useMotionOff } from "@/lib/motion";
import { usePhone } from "@/lib/phone";
import { play } from "@/lib/score";

import { HeroCopy } from "./HeroCopy";

const REST = { open: 0.8, pupil: 0.12 };

/** Chapters 1 and 2: the eye opens, then the scroll falls through its pupil. */
export function HeroFall() {
  const { t, lang } = useCopy();
  const calm = useMotionOff();
  const phone = usePhone();
  const root = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const eye = useMemo(() => createEyeState({ open: 0, pupil: 0.6, cy: 0.14 }), []);
  const handle = useMemo(createEyeHandle, []);
  const city = useRef<HTMLCanvasElement>(null);
  const wordsBox = useRef<HTMLDivElement>(null);
  const descent = useRef<ReturnType<typeof createDescent>>(null);
  const lines = useRef(FALL_LINES.map((l) => t(l.text)));
  lines.current = FALL_LINES.map((l) => t(l.text));
  useEffect(() => {
    void descent.current?.setLines(lines.current);
  }, [lang]);
  const [intro, setIntro] = useState<"pending" | "done">("pending");
  /** No WebGL2 for the scene: the five sentences are the static list of the calm version. */
  const [flat, setFlat] = useState(false);

  useGSAP(
    () => {
      const el = root.current;
      const words = copy.current;
      if (!el || !words) return;
      const small = phone;
      const title = el.querySelector<HTMLElement>("[data-hero-title]");
      const eyeCanvas = el.querySelector<HTMLElement>(".herofall-eye");
      const rest = gsap.utils.toArray<HTMLElement>("[data-hero-rest], .header-over", el);
      // the header too: left hidden, the calm version would have no sound button
      const clear = () =>
        [title, words, eyeCanvas, ...rest].forEach((n) => n?.removeAttribute("style"));
      // on a phone the iris is as wide as the screen: both corners are out of the frame
      Object.assign(eye, createEyeState({ cy: small ? 0.3 : 0.14, iris: small ? 1 : 0 }));
      setIntro("done");

      if (calm || flat) {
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

      const release = enterIntro(opening, true);
      // The world inside the eye: one shot on its own canvas, under the eye. Made in idle time, or at the first scroll.
      let d: ReturnType<typeof createDescent> = null;
      let made = false;
      let idle = 0;
      const on = (m: DescentMoment) =>
        play((s) => {
          if ("line" in m) {
            if (m.line < 4) s.lid(true, 0.35);
            s.hush(m.line === 3); // the fourth sentence silences the room
          } else if ("beat" in m) {
            // closer to the strike, faster and harder
            s.heartbeat(0, m.beat);
            buzz([12, 110, 8]);
          } else if ("thunder" in m) s.thunder(m.thunder);
          else {
            // the beast attacks: three claws, then a long roar
            s.hush(false);
            s.claws();
            buzz([40, 60, 120]);
          }
        });
      // The three claws land on the three closed eyes of the next section: measured before the pin.
      const landing = createLanding(document.querySelector<HTMLElement>(".beasts-track"), () =>
        play((s) =>
          [-0.7, 0, 0.7].forEach((pan, i) =>
            window.setTimeout(() => s.lid(false, 0.45, pan), i * 110),
          ),
        ),
      );
      const make = () => {
        if (made) return;
        made = true;
        window.removeEventListener("scroll", make);
        const canvas = city.current;
        const style = el.querySelector<HTMLElement>("[data-fall-line]");
        try {
          if (canvas && style)
            d = createDescent(canvas, {
              lines: lines.current,
              style,
              on,
              tilt: () => touch.tilt,
              words: wordsBox.current,
              ...(landing ? { nests: landing.nests } : {}),
            });
        } catch (err) {
          console.warn(err);
        }
        descent.current = d;
        if (!d) setFlat(true);
      };
      window.addEventListener("scroll", make, { passive: true });
      // once the eye has opened, so the opening stays smooth
      opening.eventCallback("onComplete", () => {
        if ("requestIdleCallback" in window) window.requestIdleCallback(make, { timeout: 1200 });
        else idle = setTimeout(make, 400) as unknown as number;
      });

      // The fall, scrubbed: the same length on a phone as on a computer.
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * FALL_SCREENS}`,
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
        .to(eye, { dive: 1, duration: DIVE_UNITS, ease: "power2.in" }, DIVE_AT);
      const fall = { p: -1 };
      tl.to(fall, { p: 0, duration: DIVE_UNITS, ease: "power2.in" }, DIVE_AT) // the very move of the dive
        .to(fall, { p: 1, duration: LINES_UNITS }, LINES_AT) // the five sentences
        .set({}, {}, FALL_UNITS);

      let onScreen = true;
      const io = new IntersectionObserver((entries) => {
        onScreen = entries.some((e) => e.isIntersecting);
      });
      io.observe(el);
      let inside = false;
      const tick = () => {
        if (document.documentElement.dataset.gate === "on") {
          handle.show(false);
          d?.setVisible(false);
          return;
        }
        const u = tl.time();
        if (!made && u > 0.5) make(); // a page reloaded in the middle of the fall
        const was = inside;
        const seen = onScreen && !document.hidden;
        inside = seen && u >= SCENE_FROM;
        d?.setVisible(inside);
        d?.set(fall.p);
        landing?.set(inside && d ? d.born() : u > LANDED_AT ? 1 : 0); // 0: only the claws. 1: only the three eyes
        // under the scene the eye draws nothing
        handle.show(seen && u < EYE_UNTIL);
        if (eyeCanvas) eyeCanvas.style.visibility = u >= EYE_UNTIL ? "hidden" : "";
        if (inside) play((s) => s.descent(d?.act() ?? 5));
        else if (was)
          play((s) => {
            s.descent(5);
            s.hush(false);
          });
      };
      gsap.ticker.add(tick);

      return () => {
        release();
        gsap.ticker.remove(tick);
        io.disconnect();
        window.clearTimeout(idle);
        window.removeEventListener("scroll", make);
        d?.destroy();
        landing?.destroy();
        descent.current = null;
        if (inside)
          play((s) => {
            s.descent(5);
            s.hush(false);
          });
        handle.show(true);
        clear();
      };
    },
    { scope: root, dependencies: [calm, phone, flat], revertOnUpdate: true },
  );

  const still = calm || flat;
  return (
    <section
      ref={root}
      className={`herofall ${still ? "is-calm" : ""}`}
      data-intro={intro}
      data-world="gold"
    >
      <noscript>
        <style>{`.herofall[data-intro="pending"] .hero-copy > * { visibility: visible !important; }`}</style>
      </noscript>
      <div className="herofall-stage">
        {still ? null : <canvas ref={city} className="fall-city" aria-hidden="true" />}
        <Eye
          state={eye}
          palette="gold"
          mode={calm ? "still" : "live"}
          className="herofall-eye"
          handle={handle}
        />
        {still ? null : <div ref={wordsBox} className="fall-words" />}
        <HeaderOver />
        <HeroCopy ref={copy} calm={calm} />
      </div>
      <div className="fall-lines">
        {FALL_LINES.map((l) => (
          <p
            key={l.text}
            className="fall-line t-statement"
            data-fall-line
            data-dark={"dark" in l ? "" : undefined}
            data-strike={"strike" in l ? "" : undefined}
          >
            <Translated>{l.text}</Translated>
          </p>
        ))}
      </div>
    </section>
  );
}
