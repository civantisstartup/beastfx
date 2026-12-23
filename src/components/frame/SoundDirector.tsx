import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import { bindPointer } from "@/components/webgl/eye/pointer";
import type { World } from "@/lib/beast/soundscape";
import { touch } from "@/lib/beast/touch";
import { useMotionOff } from "@/lib/motion";
import { panOf, play, playAlways, resumeSound, soundWanted, useSoundOn } from "@/lib/score";

const WORLDS: World[] = ["gold", "ember", "volt"];
/** The new page starts to open when the old one has shut (styles.css, page-shut). */
const SHUT_MS = 420;

/** The robot whose section holds the middle of the screen, else the night. */
function worldOnScreen(): World {
  const mid = window.innerHeight / 2;
  let world: World = "night";
  for (const el of document.querySelectorAll<HTMLElement>("[data-robot], [data-beast]")) {
    const r = el.getBoundingClientRect();
    const w = el.dataset["world"] as World;
    if (r.top <= mid && r.bottom >= mid && WORLDS.includes(w)) world = w;
  }
  return world;
}

/** Mounted once: the part of the score that belongs to the whole site. */
export function SoundDirector() {
  const on = useSoundOn();
  const calm = useMotionOff();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const first = useRef(true);

  // the sound was on during the last visit: it starts again at the first click or tap anywhere
  useEffect(() => {
    if (!soundWanted()) return undefined;
    const stop = () => window.removeEventListener("click", start, true);
    const start = (e: Event) => {
      stop();
      // a sound button does it by itself
      if (!(e.target instanceof Element && e.target.closest("[data-sound]"))) resumeSound();
    };
    window.addEventListener("click", start, true);
    return stop;
  }, []);

  // a button, a link or an answer is pressed; a slit opens
  useEffect(() => {
    const press = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target.closest("a, button, summary") : null;
      if (!el) return;
      const pan = panOf(el);
      playAlways((s) => (el.classList.contains("slit-opt") ? s.lid(true, 0.35, pan) : s.tick(pan)));
    };
    window.addEventListener("click", press, true);
    return () => window.removeEventListener("click", press, true);
  }, []);

  // the colour of the room follows the robot on screen, and the air follows the speed of the scroll
  useEffect(() => {
    if (!on) return undefined;
    bindPointer();
    let frame = 0;
    let sent: World | null = null;
    const read = () => {
      frame = 0;
      const world = worldOnScreen();
      if (world !== sent) {
        sent = world;
        playAlways((s) => s.world(world));
      }
      if (calm) return;
      play((s) => s.wind(touch.speed));
      if (touch.speed > 0) frame = requestAnimationFrame(read);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      playAlways((s) => s.wind(0));
    };
  }, [on, calm, path]);

  // a page closes, then the next one opens
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    playAlways((s) => s.lid(false, 0.8));
    const timer = window.setTimeout(() => playAlways((s) => s.lid(true, 0.8)), SHUT_MS);
    return () => window.clearTimeout(timer);
  }, [path]);

  return null;
}
