import { Translated } from "@/components/frame/Translated";
import { useEffect, useMemo, useRef, useState } from "react";

import { LazyMount } from "@/components/frame/LazyMount";
import { Eye } from "@/components/webgl/eye/Eye";
import { createEyeState } from "@/components/webgl/eye/eyeState";
import { useMotionOff } from "@/lib/motion";
import { usePhone } from "@/lib/phone";

/** /the-invincible: two eyes face each other, gold on the left, ember on the right. */
export function Instincts() {
  const calm = useMotionOff();
  const gold = useMemo(() => createEyeState({ open: 0.8, pupil: 0.14, scale: 0.9, cx: 0.12 }), []);
  const ember = useMemo(
    () => createEyeState({ open: 0.8, pupil: 0.14, scale: 0.9, cx: -0.12 }),
    [],
  );
  const phone = usePhone();
  const eyes = useRef<HTMLDivElement>(null);
  /** A phone draws one eye at a time: the one the thumb last touched stays alive, the other holds still. */
  const [lead, setLead] = useState(0);
  useEffect(() => {
    const el = eyes.current;
    if (!el || !phone) return;
    const pick = (e: TouchEvent) => {
      const t = e.touches[0];
      const box = el.getBoundingClientRect();
      if (t && t.clientY > box.top && t.clientY < box.bottom)
        setLead(t.clientY < box.top + box.height / 2 ? 0 : 1);
    };
    window.addEventListener("touchstart", pick, { passive: true });
    return () => window.removeEventListener("touchstart", pick);
  }, [phone]);
  const modeOf = (i: number) => (calm || (phone && lead !== i) ? "still" : "live");
  return (
    <section className="instincts" aria-labelledby="instincts-title">
      <div ref={eyes} className="instincts-eyes" aria-hidden="true">
        <LazyMount>
          <Eye state={gold} palette="gold" mode={modeOf(0)} className="block h-full w-full" />
        </LazyMount>
        <LazyMount>
          <Eye state={ember} palette="ember" mode={modeOf(1)} className="block h-full w-full" />
        </LazyMount>
      </div>
      <div className="instincts-copy gutter">
        <h3 id="instincts-title" className="t-title">
          <Translated>Different instincts.</Translated>
        </h3>
        <p className="t-lead">
          <Translated>
            Both hunt gold. My AI Gold reads the one-hour chart, The Invincible the thirty-minute
            one. Different entries, separate decisions.
          </Translated>
        </p>
      </div>
    </section>
  );
}
