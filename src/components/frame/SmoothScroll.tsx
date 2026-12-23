import { useRouterState } from "@tanstack/react-router";
import Lenis from "lenis";
import { useEffect, useRef } from "react";

import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { setLenis } from "@/lib/scroll";

/** Mounted once: Lenis on GSAP's clock, and every scene measured again when fonts load or the page changes height. */
export function SmoothScroll() {
  const calm = useMotionOff();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    if (calm) return;
    const l = new Lenis({ autoRaf: false });
    lenis.current = l;
    setLenis(l);
    l.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      lenis.current = null;
      setLenis(null);
    };
  }, [calm]);

  // the footer switch reaches CSS too: page transitions stop with it
  useEffect(() => {
    document.documentElement.dataset["motion"] = calm ? "off" : "on";
  }, [calm]);

  useEffect(() => {
    lenis.current?.scrollTo(0, { immediate: true, force: true });
    // a link to a chapter: go there once the pinned scenes have been measured
    const id = window.location.hash.slice(1);
    if (!id) return;
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
      const el = document.getElementById(id);
      if (!el) return;
      if (lenis.current) lenis.current.scrollTo(el, { immediate: true, force: true });
      else el.scrollIntoView();
    }, 700);
    return () => window.clearTimeout(timer);
  }, [path]);

  useEffect(() => {
    let timer = 0;
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
    };
    void document.fonts.ready.then(refresh);
    let height = document.body.scrollHeight;
    const ro = new ResizeObserver(() => {
      const next = document.body.scrollHeight;
      if (next !== height) {
        height = next;
        refresh();
      }
    });
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return null;
}
