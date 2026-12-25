import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import type { CSSProperties } from "react";

import { playAlways } from "@/lib/score";

import { Slit } from "./Slit";

type Props = { label: string; names: string[]; value: number; onChange: (value: number) => void };

/** The same row of slits over a real slider: drag, tap or use the arrow keys. */
export function SlitRange({ label, names, value, onChange }: Props) {
  const { t } = useCopy();
  return (
    <div className="slit-range" style={{ "--slits": names.length } as CSSProperties}>
      <Translated>
        {names.map((n, i) => (
          <div key={n} className={`slit-opt ${i === value ? "is-on" : ""}`}>
            <Slit />
            <span className="slit-label">{t(n)}</span>
          </div>
        ))}
      </Translated>
      <input
        className="slit-range-input"
        type="range"
        min={0}
        max={names.length - 1}
        step={1}
        value={value}
        aria-label={t(label)}
        aria-valuetext={t(names[value])}
        onChange={(e) => {
          const next = Number(e.target.value);
          const r = e.currentTarget.getBoundingClientRect();
          const x =
            (r.left + ((next + 0.5) / names.length) * r.width) / Math.max(window.innerWidth, 1);
          playAlways((s) => s.lid(true, 0.35, x * 2 - 1));
          onChange(next);
        }}
      />
    </div>
  );
}
