import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { LanguageButton } from "@/lib/beast/languages";
import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";

import { Eye } from "@/components/webgl/eye/Eye";
import { createEyeState, type EyePalette } from "@/components/webgl/eye/eyeState";
import { robots } from "@/content/facts";
import { EASE_LID, gsap, useGSAP } from "@/lib/gsap";
import { lidAt } from "@/lib/lid";
import { useMotionOff } from "@/lib/motion";
import { getLenis, scrollToId } from "@/lib/scroll";

type Props = {
  /** "closing" plays the lens backwards, then calls onClosed. */
  state: "open" | "closing";
  /** Where the lens opens from, in % of the screen: the button. */
  origin: { x: number; y: number };
  /** The button that opened it: the focus goes back there. */
  back: HTMLElement | null;
  onClose: () => void;
  onClosed: () => void;
};

const PLACES = [
  { label: "Live accounts", to: "/live" as const },
  { label: "The maker", hash: "maker" },
  { label: "Start", hash: "start" },
];

/** The menu: full screen, opens as a lens from its button. Escape closes it, focus stays inside, the page does not scroll. */
export function Menu({ state, origin, back, onClose, onClosed }: Props) {
  const { t } = useCopy();
  const calm = useMotionOff();
  const root = useRef<HTMLDivElement>(null);
  const home = useRouterState({ select: (s) => s.location.pathname === "/" });
  const eye = useMemo(() => createEyeState({ open: 0.8, pupil: 0.16, chart: 0.6 }), []);
  const lens = useRef({ t: 0 });
  const [palette, setPalette] = useState<EyePalette>("gold");

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const paint = () => {
        el.style.clipPath = lidAt(lens.current.t, origin.x, origin.y);
      };
      const to = state === "open" ? 1 : 0;
      const done = () => state === "closing" && onClosed();
      gsap.killTweensOf(lens.current);
      if (calm) {
        lens.current.t = to;
        paint();
        done();
      } else
        gsap.to(lens.current, {
          t: to,
          duration: to ? 0.72 : 0.42,
          ease: EASE_LID,
          onUpdate: paint,
          onComplete: done,
        });
    },
    { scope: root, dependencies: [state, calm] },
  );

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    getLenis()?.stop();
    document.documentElement.style.overflow = "hidden";
    el.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab") return;
      const items = Array.from(el.querySelectorAll<HTMLElement>("a, button"));
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      } else if (!el.contains(document.activeElement)) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      getLenis()?.start();
      back?.focus();
    };
  }, [onClose, back]);

  /** The eye takes the palette of a robot, and squints on the other lines. */
  const look = (world: EyePalette | null) => {
    if (world) setPalette(world);
    gsap.killTweensOf(eye);
    if (calm) eye.open = world ? 0.85 : 0.45;
    else gsap.to(eye, { open: world ? 0.85 : 0.45, duration: 0.5, ease: EASE_LID });
  };
  const watch = (world: EyePalette | null) => ({
    onPointerEnter: () => look(world),
    onFocus: () => look(world),
  });

  return (
    <div
      ref={root}
      className="menu"
      role="dialog"
      aria-modal="true"
      aria-label={t("Menu")}
      data-world={palette}
      data-lenis-prevent
    >
      <div className="menu-eye">
        <Eye
          state={eye}
          palette={palette}
          mode={calm ? "still" : "live"}
          className="block h-full w-full"
        />
      </div>
      <nav className="menu-list gutter" aria-label={t("Menu")}>
        {robots.map((robot) => (
          <Link
            key={robot.slug}
            to={`/${robot.slug}` as const}
            className="menu-link"
            onClick={onClosed}
            {...watch(robot.world)}
          >
            <Translated>{robot.name}</Translated>
          </Link>
        ))}
        {PLACES.map((place) =>
          "to" in place ? (
            <Link
              key={place.label}
              to={place.to}
              className="menu-link"
              onClick={onClosed}
              {...watch(null)}
            >
              <Translated>{place.label}</Translated>
            </Link>
          ) : (
            <Link
              key={place.label}
              to="/"
              hash={place.hash}
              className="menu-link"
              onClick={(e) => {
                onClosed();
                if (!home) return;
                e.preventDefault();
                window.setTimeout(() => scrollToId(place.hash), 60);
              }}
              {...watch(null)}
            >
              <Translated>{place.label}</Translated>
            </Link>
          ),
        )}
      </nav>
      <LanguageButton full className="menu-language t-small" onClick={onClosed} />
      <button type="button" className="pill pill-line menu-close" onClick={onClose}>
        <Translated>Close</Translated>
      </button>
    </div>
  );
}
