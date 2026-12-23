import { useMemo } from "react";

import { LazyMount } from "@/components/frame/LazyMount";
import { Eye } from "@/components/webgl/eye/Eye";
import { createEyeState } from "@/components/webgl/eye/eyeState";
import { useMotionOff } from "@/lib/motion";

/** /the-invincible: two eyes face each other, gold on the left, ember on the right. */
export function Instincts() {
  const calm = useMotionOff();
  const gold = useMemo(() => createEyeState({ open: 0.8, pupil: 0.14, scale: 0.9, cx: 0.12 }), []);
  const ember = useMemo(() => createEyeState({ open: 0.8, pupil: 0.14, scale: 0.9, cx: -0.12 }), []);
  const mode = calm ? "still" : "live";
  return (
    <section className="instincts" aria-labelledby="instincts-title">
      <div className="instincts-eyes" aria-hidden="true">
        <LazyMount>
          <Eye state={gold} palette="gold" mode={mode} className="block h-full w-full" />
        </LazyMount>
        <LazyMount>
          <Eye state={ember} palette="ember" mode={mode} className="block h-full w-full" />
        </LazyMount>
      </div>
      <div className="instincts-copy gutter">
        <h3 id="instincts-title" className="t-title">
          Different instincts.
        </h3>
        <p className="t-lead">
          Both hunt gold. My AI Gold reads the one-hour chart, The Invincible the thirty-minute one. Different entries,
          separate decisions.
        </p>
      </div>
    </section>
  );
}
