import { type CSSProperties, useEffect, useRef, useState } from "react";

import { touch } from "@/lib/beast/touch";
import { CAST, WIDE_RATIO } from "@/lib/cast";
import { robotOf, type RobotSlug } from "@/lib/format";
import { play } from "@/lib/score";

type Props = {
  slug: RobotSlug;
  /** Calm version: the letters are cast once and do not move. */
  still: boolean;
  as?: "h1" | "h2";
};

/** A robot's name cast in solid gold. The real heading stays in the page: the canvas is only the picture of it. */
export function GoldName({ slug, still, as: Tag = "h2" }: Props) {
  const robot = robotOf(slug);
  const cast = CAST[slug];
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const go = () => setEntered(true);
    if (document.documentElement.dataset.gate !== "on") go();
    else window.addEventListener("beast:enter", go, { once: true });
    return () => window.removeEventListener("beast:enter", go);
  }, []);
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
    // about one screen away
    const io = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && setNear(true),
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => {
      mq.removeEventListener("change", size);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    const el = canvas.current;
    if (!el || !near || phone === null || !entered) return;
    let dead = false;
    let gold: { setVisible: (v: boolean) => void; destroy: () => void } | null = null;
    const io = new IntersectionObserver((entries) =>
      gold?.setVisible(entries.some((e) => e.isIntersecting)),
    );
    void import("@/lib/beast/goldRenderer").then((m) => {
      if (dead) return;
      try {
        gold = m.createGoldRenderer(el, phone ? cast.phone : cast.wide, {
          alloy: robot.metal,
          still,
          intro: true,
          tilt: () => touch.tilt,
        });
      } catch (err) {
        console.warn(err);
      }
      if (!gold) return setFailed(true);
      io.observe(el);
    });
    return () => {
      dead = true;
      io.disconnect();
      gold?.destroy();
    };
  }, [near, phone, cast, robot.metal, still, entered]);

  // the light slides over the letters: the gold rings, louder when the mouse or the thumb is fast
  useEffect(() => {
    const el = box.current;
    if (!el || !near || still) return undefined;
    let onScreen = false;
    let last = { x: 0, y: 0, at: -1e9 };
    const io = new IntersectionObserver((entries) => {
      onScreen = entries.some((e) => e.isIntersecting);
    });
    io.observe(el);
    const over = (x: number, y: number) => {
      if (!onScreen) return;
      const at = performance.now();
      const r = el.getBoundingClientRect();
      const ms = at - last.at;
      const speed = Math.hypot(x - last.x, y - last.y) / Math.max(ms, 1);
      last = { x, y, at };
      if (x < r.left || x > r.right || y < r.top || y > r.bottom || ms > 200 || speed < 0.05)
        return;
      play((s) => s.glint((x / Math.max(window.innerWidth, 1)) * 2 - 1, Math.min(speed / 2, 1)));
    };
    const mouse = (e: PointerEvent) => e.pointerType !== "touch" && over(e.clientX, e.clientY);
    const thumb = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) over(t.clientX, t.clientY);
    };
    window.addEventListener("pointermove", mouse, { passive: true });
    window.addEventListener("touchmove", thumb, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", mouse);
      window.removeEventListener("touchmove", thumb);
    };
  }, [near, still]);

  const shape = { "--wide": WIDE_RATIO, "--tall": cast.phoneRatio } as CSSProperties;
  return (
    <div ref={box} className="metal" data-alloy={robot.metal} style={shape}>
      <Tag className={failed ? "metal-plain" : "sr-only-text"}>{robot.name}</Tag>
      {failed ? null : (
        <canvas key={String(phone)} ref={canvas} className="metal-canvas" aria-hidden="true" />
      )}
    </div>
  );
}
