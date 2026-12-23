import { useEffect, useRef, useState } from "react";

import { captionTurns } from "@/lib/captions";
import { type Conv, framePoints, frameOf, linePoints, MARKETS, mergeX, sparkAt } from "@/lib/converge";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { cutAtLength, pathOf } from "@/lib/polyline";

const CAPTIONS = ["Five currency pairs. Gold. Four stock indices. Bitcoin.", "One chart runs them all.", "Small losses. Bigger wins.", "And no AI in this one. On purpose."];
/** When each caption opens, on a scroll of 100. */
const TURNS = [0, 46, 72, 87];
/** The finished picture: one line, its frame drawn. */
const done = (phone: boolean): Conv => ({ p: 1, frame: 1, t: 3, phone });
const MID = Math.floor(MARKETS.length / 2);
/** The single bright line, from where the eleven have met. */
const trunkOf = (c: Conv) => linePoints(MID, c, Math.min(mergeX(c.p, c.phone), 1), 48);

/** Chapter 6: eleven markets bend into one line, and that line draws one chart. */
export function Convergence() {
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  const [phone, setPhone] = useState(false);
  const [hot, setHot] = useState<number | null>(null);
  /** On touch: was this name already lit when the finger came down? */
  const touched = useRef<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const size = () => setPhone(mq.matches);
    size();
    mq.addEventListener("change", size);
    return () => mq.removeEventListener("change", size);
  }, []);

  useGSAP(
    () => {
      const el = root.current;
      const halo = el?.querySelector<SVGPathElement>(".conv-halo");
      const trunk = el?.querySelector<SVGPathElement>(".conv-trunk");
      const frame = el?.querySelector<SVGPathElement>(".conv-frame");
      const tip = el?.querySelector<HTMLElement>(".conv-tip");
      const label = el?.querySelector<HTMLElement>(".conv-label");
      if (!el || !halo || !trunk || !frame || !tip || !label) return undefined;
      const lines = gsap.utils.toArray<SVGPathElement>(".conv-line", el);
      const sparks = gsap.utils.toArray<HTMLElement>(".conv-spark", el);
      const caps = gsap.utils.toArray<HTMLElement>(".cap", el);
      const box = framePoints(phone);
      const draw = (c: Conv) => {
        lines.forEach((line, i) => line.setAttribute("d", pathOf(linePoints(i, c))));
        sparks.forEach((spark, i) => {
          const [x, y] = sparkAt(i, c);
          spark.style.left = `${(x * 100).toFixed(2)}%`;
          spark.style.top = `${(y * 100).toFixed(2)}%`;
        });
        const one = c.p > 0.3 ? pathOf(trunkOf(c)) : "";
        const drawn = cutAtLength(box, c.frame);
        const edge = c.frame > 0 ? pathOf(drawn) : "";
        trunk.setAttribute("d", one);
        frame.setAttribute("d", edge);
        halo.setAttribute("d", one + edge);
        const at = drawn[drawn.length - 1];
        tip.style.left = `${at[0] / 10}%`;
        tip.style.top = `${at[1] / 10}%`;
        tip.style.visibility = c.frame > 0 && c.frame < 1 ? "visible" : "hidden";
        label.style.opacity = Math.min(c.frame * 8, 1).toFixed(3);
        el.dataset["merged"] = c.p >= 1 ? "1" : "0";
      };
      const clear = () => {
        caps.forEach((cap) => cap.removeAttribute("style"));
        draw(done(phone));
      };
      clear();
      if (calm) return undefined;
      const now: Conv = { p: 0, frame: 0, t: 0, phone };
      let live = false;
      const tick = (time: number) => {
        if (!live) return;
        now.t = time;
        draw(now);
      };
      draw(now);
      gsap.ticker.add(tick);
      // the lines only move while the scene is on screen
      const io = new IntersectionObserver((entries) => (live = entries.some((e) => e.isIntersecting)));
      io.observe(el);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * (phone ? 1.82 : 2.6)}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      tl.to(now, { p: 1, duration: 42, ease: "power1.inOut" }, 8).to(now, { frame: 1, duration: 20 }, 50).set({}, {}, 100);
      const words = captionTurns(tl, caps, TURNS);
      return () => {
        gsap.ticker.remove(tick);
        io.disconnect();
        words();
        clear();
      };
    },
    { scope: root, dependencies: [calm, phone], revertOnUpdate: true },
  );

  const f = frameOf(phone);
  const still = done(phone);
  return (
    <section ref={root} className={`conv ${calm ? "is-calm" : ""} ${hot === null ? "" : "has-hot"}`} aria-label="Eleven markets, one chart">
      <h3 className="sr-only-text">Convergence.</h3>
      <div className="conv-field">
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
          {MARKETS.map((m, i) => (
            <path key={m} className={`conv-line ${hot === i ? "is-hot" : ""}`} data-market={m} d={pathOf(linePoints(i, still))} />
          ))}
          <path className="conv-halo" d={pathOf(trunkOf(still)) + pathOf(framePoints(phone))} />
          <path className="conv-trunk" d={pathOf(trunkOf(still))} />
          <path className="conv-frame" d={pathOf(framePoints(phone))} />
        </svg>
        <ul className="conv-names gutter">
          {MARKETS.map((m, i) => (
            <li key={m}>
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
                {m}
              </button>
            </li>
          ))}
        </ul>
        <span className="t-small conv-label" style={{ left: `${f.x0 * 100}%`, top: `${f.y0 * 100}%` }}>
          EURUSD, H1
        </span>
        {MARKETS.map((m, i) => (
          <span key={m} className={`tip conv-spark ${hot === i ? "is-hot" : ""}`} />
        ))}
        <span className="tip conv-tip" />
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
