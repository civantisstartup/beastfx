import { type CSSProperties, useEffect, useRef, useState } from "react";

import { touch } from "@/lib/beast/touch";
import { CAST, WIDE_RATIO } from "@/lib/cast";
import { robotOf, type RobotSlug } from "@/lib/format";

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
    if (!el || !near || phone === null) return;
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
  }, [near, phone, cast, robot.metal, still]);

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
