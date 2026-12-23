import { useEffect, useRef, useState } from "react";

import type { WallControl } from "./wallModel";
import type { WallRenderer } from "./wallRenderer";

type Props = { control: WallControl; still: boolean; className?: string };

/** The wall of scales. Its code loads when the wall comes near the screen. */
export function Wall({ control, still, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let dead = false;
    let r: WallRenderer | null = null;
    let onScreen = true;
    const sync = () => r?.setVisible(onScreen && !document.hidden);
    const io = new IntersectionObserver((entries) => {
      onScreen = entries.some((e) => e.isIntersecting);
      sync();
    });
    void import("./wallRenderer").then((m) => {
      if (dead) return;
      try {
        r = m.createWallRenderer(el, control, still);
      } catch (err) {
        console.warn(err);
      }
      if (!r) return setFailed(true);
      io.observe(el);
      document.addEventListener("visibilitychange", sync);
    });
    return () => {
      dead = true;
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      r?.destroy();
    };
  }, [control, still]);

  if (failed) return null;
  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}
