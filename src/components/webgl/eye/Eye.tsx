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
  /** Filled by the eye: a scene that covers it tells it to stop drawing. */
  handle?: EyeHandle;
};

export type EyeHandle = { show: (v: boolean) => void };
/** An eye that draws until told otherwise. */
export const createEyeHandle = (): EyeHandle => ({ show: () => {} });

/** The Eye. One component for the whole site, a different palette for each beast. */
export function Eye({ state, palette = "gold", mode = "live", className, handle }: Props) {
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
    let wanted =
      (!el.classList.contains("herofall-eye") && !el.classList.contains("rhero-eye")) ||
      document.documentElement.dataset.gate !== "on";
    const enter = () => {
      wanted = true;
      sync();
    };
    window.addEventListener("beast:enter", enter);
    const sync = () => r.setVisible(onScreen && wanted && !document.hidden);
    if (handle)
      handle.show = (v) => {
        if (v === wanted) return;
        wanted = v;
        sync();
      };
    const io = new IntersectionObserver((entries) => {
      onScreen = entries.some((e) => e.isIntersecting);
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      if (handle) handle.show = () => {};
      window.removeEventListener("beast:enter", enter);
      r.destroy();
      renderer.current = null;
    };
  }, [state, handle]);

  useEffect(() => {
    renderer.current?.setPalette(palette);
  }, [palette]);

  useEffect(() => {
    renderer.current?.setMode(mode);
  }, [mode]);

  if (failed) return <EyeStill palette={palette} className={className} />;
  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}
