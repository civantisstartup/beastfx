import { type EyePalette, PALETTES } from "./eyeState";

/** Shown when WebGL is not available: a still eye made with gradients. */
export function EyeStill({ palette = "gold", className }: { palette?: EyePalette; className?: string | undefined }) {
  const [c0, c1, c2, c3] = PALETTES[palette];
  return (
    <div className={className} aria-hidden="true" style={{ display: "grid", placeItems: "center", overflow: "hidden" }}>
      <div
        style={{
          width: "min(92%, 150vh)",
          aspectRatio: "2.4 / 1",
          transform: "rotate(-5deg)",
          clipPath: "ellipse(50% 50% at 50% 50%)",
          borderRadius: "50%",
          background: `radial-gradient(ellipse 2.2% 40% at 50% 50%, #000 96%, transparent 100%), radial-gradient(circle at 50% 50%, ${c3} 0%, ${c2} 9%, ${c1} 19%, ${c0} 27%, #050403 60%)`,
          maskImage: "radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, transparent 100%)",
        }}
      />
    </div>
  );
}
