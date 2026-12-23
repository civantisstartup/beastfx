import type { MouseEvent } from "react";

import { type Robot, usd } from "@/lib/format";
import { scrollToId } from "@/lib/scroll";

const ANCHORS = [
  ["how", "How it works"],
  ["live", "Live"],
  ["specs", "Specs"],
];

/** The local bar of a robot page, sticky after the hero: name, anchors, price, one gold pill. */
export function LocalBar({ robot }: { robot: Robot }) {
  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    scrollToId(id);
  };
  return (
    <nav className="local gutter" aria-label={robot.name}>
      <span className="local-name">{robot.name}</span>
      <span className="local-anchors">
        {ANCHORS.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={go(id)}>
            {label}
          </a>
        ))}
      </span>
      <span className="local-price">{usd(robot.price)}</span>
      <a className="pill pill-gold" href={robot.url} target="_blank" rel="noopener noreferrer">
        Try the free demo
      </a>
    </nav>
  );
}
