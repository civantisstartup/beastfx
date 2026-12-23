import { useEffect, useRef, useState } from "react";

import type { Metal, MetalRenderer } from "./metalRenderer";

type Props = {
  /** The real heading, read by screen readers and search engines. */
  name: string;
  /** What the real heading says, when it says more than the metal. */
  heading?: string;
  /** How the name stacks on a phone. A single word stays on one line. */
  phoneLines?: [string, string];
  metal: Metal;
  still: boolean;
  as?: "h1" | "h2";
  /** The light crosses the name once on arrival. */
  sweep?: boolean;
};

/** A robot's name machined out of metal. Barely visible in the dark: light crosses it, or the pointer carries it. */
export function MetalTitle({ name, heading, phoneLines, metal, still, as: Tag = "h2", sweep = false }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [phone, setPhone] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const mq = window.matchMedia("(max-width: 767px)");
    const size = () => setPhone(mq.matches);
    size();
    mq.addEventListener("change", size);
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), { rootMargin: "60% 0px" });
    io.observe(el);
    return () => {
      mq.removeEventListener("change", size);
      io.disconnect();
    };
  }, []);

  const [first, second] = phoneLines ?? [];
  useEffect(() => {
    const el = canvas.current;
    if (!el || !near || phone === null) return;
    let dead = false;
    let r: MetalRenderer | null = null;
    let onScreen = true;
    const sync = () => r?.setVisible(onScreen && !document.hidden);
    const io = new IntersectionObserver((entries) => {
      onScreen = entries.some((e) => e.isIntersecting);
      sync();
    });
    void import("./metalRenderer").then((m) => {
      if (dead) return;
      try {
        r = m.createMetalRenderer(el, phone && first && second ? [first.toUpperCase(), second.toUpperCase()] : [name.toUpperCase()], metal, still, sweep);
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
  }, [near, phone, name, first, second, metal, still, sweep]);

  return (
    <div ref={box} className={phoneLines ? "metal" : "metal metal-one"}>
      <Tag className={failed ? "metal-plain" : "sr-only-text"}>{heading ?? name}</Tag>
      {failed ? null : <canvas ref={canvas} className="metal-canvas" aria-hidden="true" />}
    </div>
  );
}
