import { moneyDigits } from "@/lib/localized";
import { digitsOf } from "@/lib/localized";
import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import type { MouseEvent } from "react";

import { type Robot, usd } from "@/lib/format";
import { SHORT_NAME } from "@/lib/cast";
import { scrollToId } from "@/lib/scroll";

import { SoundSwitch } from "./SoundSwitch";

const ANCHORS = [
  ["how", "How it works"],
  ["live", "Live"],
  ["specs", "Specs"],
];

/** The local bar of a robot page, sticky after the hero: name, anchors, price, the sound button, one gold pill. */
export function LocalBar({ robot }: { robot: Robot }) {
  const { t, f, lang } = useCopy();
  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    scrollToId(id);
  };
  return (
    <nav className="local gutter" aria-label={robot.name}>
      <span className="local-name">
        <span className="local-full">
          <Translated>{robot.name}</Translated>
        </span>
        {/* a phone has no room for the full name: it gets the short one, never a name cut in the middle */}
        <span className="local-short">{SHORT_NAME[robot.slug] ?? robot.name}</span>
      </span>
      <span className="local-anchors">
        {ANCHORS.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={go(id)}>
            <Translated>{label}</Translated>
          </a>
        ))}
      </span>
      <span className="local-price">{f.money(robot.price, moneyDigits(robot.price))}</span>
      <SoundSwitch bare />
      <a className="pill pill-gold" href={robot.url} target="_blank" rel="noopener noreferrer">
        <Translated>Try the free demo</Translated>
      </a>
    </nav>
  );
}
