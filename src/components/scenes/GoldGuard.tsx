import { useRef } from "react";

import { EASE_LID, gsap, useGSAP } from "@/lib/gsap";
import { setLid } from "@/lib/lid";
import { useMotionOff } from "@/lib/motion";

/** The account, drawn in a box of 1000 by 400: it climbs, turns, and falls to the limit. */
const LINE: [number, number][] = [
  [0, 250], [60, 236], [110, 244], [170, 205], [230, 214], [290, 168], [350, 176], [410, 120], [470, 128], [530, 84],
  [590, 70], [640, 92], [690, 80], [740, 132], [790, 120], [840, 190], [890, 180], [940, 262], [1000, 310],
];
const LIMIT = 310;
const pathOf = (points: [number, number][]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
/** The line up to a share of the width, and its tip. */
function lineTo(f: number): [number, number][] {
  const x = 1000 * Math.min(Math.max(f, 0), 1);
  const i = Math.max(LINE.findIndex((p) => p[0] >= x), 1);
  const [a, b] = [LINE[i - 1], LINE[i]];
  return [...LINE.slice(0, i), [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])]];
}
/** Where in the scroll the line touches the limit. */
const TOUCH = 0.62;

/** Chapter 4: Drawdown Guard. A protection the owner sets, so it has its own scene. */
export function GoldGuard() {
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      const stage = el?.querySelector<HTMLElement>(".guard-stage");
      const path = el?.querySelector<SVGPathElement>(".guard-line");
      const tip = el?.querySelector<HTMLElement>(".guard-tip");
      const rest = el?.querySelector<HTMLElement>(".guard-rest");
      const after = el?.querySelector<HTMLElement>(".guard-after");
      if (!el || !stage || !path || !tip || !rest || !after) return;
      const clear = () => {
        [stage, tip, rest, after].forEach((n) => n.removeAttribute("style"));
        path.setAttribute("d", pathOf(LINE));
        delete el.dataset["shut"];
      };
      clear();
      if (calm) return;
      const small = window.innerWidth < 768;
      const draw = (f: number) => {
        const points = lineTo(f);
        const at = points[points.length - 1];
        path.setAttribute("d", pathOf(points));
        tip.style.left = `${at[0] / 10}%`;
        tip.style.top = `${at[1] / 4}%`;
      };
      draw(0);
      gsap.set(rest, { autoAlpha: 0 });
      setLid(after, 0);
      // the eyelid: the whole scene shuts in 420ms and leaves one line of gold
      const lid = { t: 1, words: 0 };
      const shut = gsap
        .timeline({ paused: true })
        .to(lid, { t: 0, duration: 0.42, ease: EASE_LID, onUpdate: () => setLid(stage, lid.t) })
        .to(rest, { autoAlpha: 1, duration: 0.08, ease: "none" }, 0.34)
        .to(lid, { words: 1, duration: 0.5, ease: EASE_LID, onUpdate: () => setLid(after, lid.words) }, 0.5);
      const line = { f: 0 };
      let closed = false;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * (small ? 1.33 : 1.9)}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          const now = tl.progress() >= TOUCH - 0.0005;
          if (now === closed) return;
          closed = now;
          el.dataset["shut"] = now ? "1" : "0";
          if (now) shut.play();
          else shut.reverse();
        },
      });
      tl.to(line, { f: 1, duration: TOUCH * 100, onUpdate: () => draw(line.f) }).set({}, {}, 100);
      return () => {
        shut.kill();
        clear();
      };
    },
    { scope: root, dependencies: [calm], revertOnUpdate: true },
  );

  return (
    <section ref={root} className={`guard ${calm ? "is-calm" : ""}`} aria-label="Drawdown Guard">
      <div className="guard-stage gutter">
        <h3 className="t-title guard-title">Hit your limit, and it closes its eyes.</h3>
        <div className="guard-chart" aria-hidden="true">
          <svg viewBox="0 0 1000 400" preserveAspectRatio="none">
            <path className="guard-limit" d={`M0 ${LIMIT}H1000`} />
            <path className="guard-line" d={pathOf(LINE)} />
          </svg>
          <span className="t-small ash guard-label" style={{ top: `${LIMIT / 4}%` }}>
            Your limit
          </span>
          <span className="guard-tip" />
        </div>
      </div>
      <div className="guard-rest" />
      <div className="guard-after gutter">
        <p className="t-title">That’s enough for today.</p>
        <p className="t-lead">
          Set a limit for the day, one for the whole account, or both. When it is reached, no new trade opens. Trades
          already open keep their stops.
        </p>
        <p className="t-body ash">
          The daily limit lifts the next day. The account limit remembers your highest point, even after a restart, and
          can also close its open trades if you ask it to. Both are off until you set them.
        </p>
      </div>
    </section>
  );
}
