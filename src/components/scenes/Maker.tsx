import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { type CSSProperties, useRef } from "react";

import { Quote } from "@/components/frame/Quote";
import { timeline } from "@/content/facts";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { cutAtX, type Point } from "@/lib/polyline";
import { DATES, followLine, lineMoments, watchLine } from "@/lib/lineScore";
import { play } from "@/lib/score";

/** A price line that runs downwards, in a box of 40 by 1000. Stored as [y, x] so it can be cut along its length. */
const LINE: Point[] = Array.from({ length: 41 }, (_, k) => [
  k * 25,
  20 + 8 * Math.sin(k * 1.9) + 4 * Math.sin(k * 4.3),
]);
const down = (points: Point[]) =>
  points.map(([y, x], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

const PAPERS = [
  [
    "StockBench: Can LLM Agents Trade Stocks Profitably In Real-world Markets?",
    "https://arxiv.org/abs/2510.02209",
  ],
  [
    "LiveTradeBench: Seeking Real-World Alpha with Large Language Models",
    "https://arxiv.org/abs/2511.03628",
  ],
  [
    "TradeTrap: Are LLM-based Trading Agents Truly Reliable and Faithful?",
    "https://arxiv.org/abs/2512.02261",
  ],
  [
    "LLM Trading Agents Earn Beta, Not Alpha: A Look-Ahead-Free Benchmark",
    "https://arxiv.org/abs/2611.19530",
  ],
];

/** Chapter 8: the maker, and his timeline as one price line drawn by the scroll. */
export function Maker() {
  const { t, lang } = useCopy();
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const list = root.current?.querySelector<HTMLElement>(".tl");
      const path = list?.querySelector<SVGPathElement>(".tl-line");
      if (!list || !path) return undefined;
      const events = gsap.utils.toArray<HTMLElement>(".tl-event", list);
      const clear = () => {
        path.setAttribute("d", down(LINE));
        events.forEach((e) => e.classList.add("is-on"));
      };
      clear();
      if (calm) return undefined;
      const s = { f: 0 };
      let tip = 20;
      const voice = watchLine(
        list,
        () => s.f,
        () => (tip - 20) / 12,
      );
      const moments = lineMoments(
        events.map((e) => (e.offsetTop + 12) / list.offsetHeight),
        (i) => {
          play((sound) => sound.knot(DATES[i], -0.35));
        },
      );
      const draw = () => {
        const points = cutAtX(LINE, s.f * 1000);
        tip = points[points.length - 1][1];
        path.setAttribute("d", down(points));
        const reach = s.f * list.offsetHeight;
        events.forEach((e) => e.classList.toggle("is-on", reach >= e.offsetTop + 12));
        moments(s.f, voice.seen());
      };
      draw();
      const stop = followLine(list, s, 0.72, 0.62, draw);
      return () => {
        stop();
        voice.stop();
        clear();
      };
    },
    { scope: root, dependencies: [calm, lang], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="maker" className="maker" aria-labelledby="maker-title">
      <div className="maker-head gutter">
        <h2 id="maker-title" className="t-title">
          <Translated>The man who feeds them.</Translated>
        </h2>
        <p className="t-lead ash">
          <Translated>
            Vitalii Kosov builds every beast himself, runs them with his own money, and answers his
            own messages.
          </Translated>
        </p>
      </div>
      <ol className="tl gutter">
        <li className="tl-rail" aria-hidden="true">
          <svg viewBox="0 0 40 1000" preserveAspectRatio="none">
            <defs>
              <linearGradient
                id="tl-light"
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2="0"
                y2="1000"
              >
                <stop offset="0" stopColor="var(--unlit-edge)" />
                <stop offset="1" stopColor="var(--world)" />
              </linearGradient>
            </defs>
            <path className="tl-line" d={down(LINE)} stroke="url(#tl-light)" />
          </svg>
        </li>
        {timeline.map((event, i) => (
          <li
            key={event.title}
            className="tl-event is-on"
            style={{ "--b": i / (timeline.length - 1) } as CSSProperties}
          >
            <span className="tl-node" aria-hidden="true" />
            <p className="t-small ash">
              <Translated>{event.date}</Translated>
            </p>
            <h3 className="t-subtitle">
              <Translated>{event.title}</Translated>
            </h3>
            <p className="t-body">
              <Translated>{event.text}</Translated>
            </p>
          </li>
        ))}
      </ol>
      <Quote
        text="If unsuccessful experiments were a reason to stop developing, nobody would ever innovate."
        date="18 December 2026"
      />
      <div className="maker-ask gutter">
        <h3 className="t-subtitle">
          <Translated>Why not just ask ChatGPT to trade?</Translated>
        </h3>
        <p className="t-body">
          <Translated>
            He tried, in 2023. General chatbots were not built for this, and researchers keep
            testing it.
          </Translated>
        </p>
        <ul>
          {PAPERS.map(([title, url]) => (
            <li key={url}>
              <a className="link" href={url} target="_blank" rel="noopener noreferrer">
                <Translated>{title}</Translated>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
