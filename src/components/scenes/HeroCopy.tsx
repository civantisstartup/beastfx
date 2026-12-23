import { forwardRef, useEffect, useRef } from "react";

import { EASE_LID, gsap } from "@/lib/gsap";
import { setLid } from "@/lib/lid";
import { scrollToId } from "@/lib/scroll";

/** Chapter 1, the words. The headline is the page's only h1. */
export const HeroCopy = forwardRef<HTMLDivElement, { calm: boolean }>(function HeroCopy({ calm }, ref) {
  const aside = useRef<HTMLParagraphElement>(null);

  // Hidden detail: nine seconds without moving.
  useEffect(() => {
    const el = aside.current;
    if (!el) return;
    let shown = false;
    let timer = 0;
    const show = () => {
      shown = true;
      if (calm) return setLid(el, 1);
      const p = { t: 0 };
      gsap.to(p, { t: 1, duration: 0.5, ease: EASE_LID, onUpdate: () => setLid(el, p.t) });
    };
    const arm = () => {
      if (shown) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(show, 9000);
    };
    const events = ["pointermove", "pointerdown", "keydown", "scroll", "wheel"] as const;
    events.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    arm();
    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, arm));
    };
  }, [calm]);

  return (
    <div ref={ref} className="hero-copy">
      <h1 className="t-hero" data-hero-title>
        It doesn’t blink.
      </h1>
      <div className="hero-row" data-hero-rest>
        <div>
          <p className="t-lead">
            Automated trading for MetaTrader.
            <br />
            No sleep. No emotion. No hesitation.
          </p>
          <p className="t-small ash" style={{ marginTop: 8 }}>
            Trading involves risk. You can lose your capital.
          </p>
        </div>
        <p ref={aside} className="t-small ash hero-aside" style={{ visibility: "hidden" }}>
          You blinked. It didn’t.
        </p>
        <div>
          <button type="button" className="pill pill-gold" onClick={() => scrollToId("beasts")}>
            Meet the beasts
          </button>
        </div>
      </div>
    </div>
  );
});
