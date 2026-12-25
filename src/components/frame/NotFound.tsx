import { Translated } from "@/components/frame/Translated";
import { Link } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";

import { Eye } from "@/components/webgl/eye/Eye";
import { createEyeState } from "@/components/webgl/eye/eyeState";
import { EASE_LID, gsap } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";

import { HeaderOver } from "./HeaderOver";

/** 404: a closed eye, full screen. It opens when the visitor moves. */
export function NotFound() {
  const calm = useMotionOff();
  const eye = useMemo(() => createEyeState({ open: 0, pupil: 0.2, cy: 0.1 }), []);

  useEffect(() => {
    if (calm) {
      eye.open = 0.8;
      return;
    }
    eye.open = 0;
    const wake = () => {
      stop();
      gsap.to(eye, { open: 0.8, duration: 1, ease: EASE_LID });
    };
    const events = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"] as const;
    const stop = () => events.forEach((e) => window.removeEventListener(e, wake));
    events.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    return () => {
      stop();
      gsap.killTweensOf(eye);
    };
  }, [calm, eye]);

  return (
    <main className="lost" data-world="gold">
      <Eye state={eye} palette="gold" mode={calm ? "still" : "live"} className="lost-eye" />
      <HeaderOver />
      <div className="lost-copy gutter">
        <h1 className="t-title">
          <Translated>Nothing here. It checked.</Translated>
        </h1>
        <Link to="/" className="pill pill-gold">
          <Translated>Back to the light</Translated>
        </Link>
      </div>
    </main>
  );
}
