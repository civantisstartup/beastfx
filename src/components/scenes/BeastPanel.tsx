import { Translated } from "@/components/frame/Translated";
import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef } from "react";

import { LazyMount } from "@/components/frame/LazyMount";
import { Eye } from "@/components/webgl/eye/Eye";
import { createEyeState, type EyePalette } from "@/components/webgl/eye/eyeState";
import { WAKE } from "@/lib/beast/descent";
import { EASE_LID, gsap } from "@/lib/gsap";
import { panOf, play } from "@/lib/score";

export type Beast = {
  to: "/my-ai-gold" | "/the-invincible" | "/unstoppable-portfolio";
  world: EyePalette;
  name: string;
  hook: string;
  text: string;
};

const SHUT = { open: 0.03, pupil: 0.04, power: 1.25 };
const STARE = { open: 0.86, pupil: 0.13, power: 1 };
/** While its claw is on its way: open exactly as wide as the claw that lands on it. */
const WAKING = { open: WAKE, pupil: 0.04, power: 1.5 };

type Props = {
  beast: Beast;
  index: number;
  /** The claw of the fall has become this eye. */
  landed: boolean;
  open: boolean;
  calm: boolean;
  onOpen: () => void;
  onClose: () => void;
};

/** One beast: a closed eye in the dark that opens when it is chosen. */
export function BeastPanel({ beast, index, landed, open, calm, onOpen, onClose }: Props) {
  const eye = useMemo(() => createEyeState({ ...SHUT, cy: 0.16, chart: 0.9 }), []);
  const wide = open || calm;
  const link = useRef<HTMLAnchorElement>(null);
  const wasLanded = useRef(true);

  useEffect(() => {
    if (calm) {
      gsap.killTweensOf(eye);
      Object.assign(eye, STARE, { open: 0.8 });
      return;
    }
    if (open && link.current) {
      const pan = panOf(link.current);
      play((s) => s.lid(true, 0.7, pan));
    }
    const first = landed && !wasLanded.current; // the claw has just become this eye
    wasLanded.current = landed;
    const tween = gsap.to(eye, {
      ...(open ? STARE : landed ? SHUT : WAKING),
      duration: open ? 0.9 : first ? 1.1 : landed ? 0.6 : 0.2,
      delay: first && !open ? index * 0.11 : 0,
      ease: first && !open ? "power3.inOut" : EASE_LID,
      overwrite: true,
    });
    return () => {
      tween.kill();
    };
  }, [eye, open, calm, landed, index]);

  return (
    <Link
      ref={link}
      to={beast.to}
      className={`beast ${wide ? "is-open" : ""}`}
      data-world={beast.world}
      data-beast
      onPointerEnter={(e) => e.pointerType === "mouse" && onOpen()}
      onPointerLeave={(e) => e.pointerType === "mouse" && onClose()}
      onFocus={onOpen}
      onBlur={onClose}
    >
      <LazyMount className="beast-eye">
        <Eye
          state={eye}
          palette={beast.world}
          mode={calm ? "still" : open ? "live" : "rest"}
          className="block h-full w-full"
        />
      </LazyMount>
      <div className="beast-copy">
        <h2 className="beast-name">{beast.name}</h2>
        <p className="beast-hook">
          <Translated>{beast.hook}</Translated>
        </p>
        <p className="beast-text">
          <Translated>{beast.text}</Translated>
        </p>
      </div>
    </Link>
  );
}
