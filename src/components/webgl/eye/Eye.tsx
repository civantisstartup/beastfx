import { useEffect, useRef, useState } from "react";

import { createEyeRenderer, type EyeMode, type EyeRenderer } from "./eyeRenderer";
import type { EyePalette, EyeState } from "./eyeState";
import { EyeStill } from "./EyeStill";

type Props = {
  /** Mutable object, tweened by GSAP and read by the render loop every frame. */
  state: EyeState;
  palette?: EyePalette;
  mode?: EyeMode;
  className?: string;
};

/** The Eye. One component for the whole site, a different palette for each beast. */
export function Eye({ state, palette = "gold", mode = "live", className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<EyeRenderer | null>(null);
  const [failed, setFailed] = useState(false);
  const first = useRef({ palette, mode });

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let r: EyeRenderer | null = null;
    try {
      r = createEyeRenderer(el, state, first.current.palette, first.current.mode);
    } catch (err) {
      console.warn(err);
    }
    if (!r) {
      setFailed(true);
      return;
    }
    renderer.current = r;
    // pause off screen and in a hidden tab
    let onScreen = true;
    const sync = () => r.setVisible(onScreen && !document.hidden);
    const io = new IntersectionObserver((entries) => {
      onScreen = entries.some((e) => e.isIntersecting);
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      r.destroy();
      renderer.current = null;
    };
  }, [state]);

  useEffect(() => {
    renderer.current?.setPalette(palette);
  }, [palette]);

  useEffect(() => {
    renderer.current?.setMode(mode);
  }, [mode]);

  if (failed) return <EyeStill palette={palette} className={className} />;
  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}
