import { localizedBite } from "@/lib/localized";
import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { useEffect, useMemo, useRef, useState } from "react";

import { LazyMount } from "@/components/frame/LazyMount";
import { SlitRange } from "@/components/frame/SlitRange";
import { Eye } from "@/components/webgl/eye/Eye";
import { createEyeState } from "@/components/webgl/eye/eyeState";
import { defaultPreset, presets } from "@/content/facts";
import { sound } from "@/lib/beast/soundscape";
import { biteOf, biteSize, biteStep, isLastBite } from "@/lib/bite";
import { EASE_LID, gsap, useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { lidReveal } from "@/lib/reveal";

const NAMES = presets.map((p) => p.name);

/** Chapter 4: the risk dial. Seven positions, and the eye obeys. */
export function GoldBite() {
  const { t, f, lang } = useCopy();
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  const [level, setLevel] = useState(defaultPreset);
  const eye = useMemo(() => createEyeState({ ...biteOf(defaultPreset), cy: 0.24, chart: 0.8 }), []);
  const preset = presets[level];
  const world = isLastBite(level) ? "ember" : "gold";

  useGSAP(
    () => {
      return !calm && root.current ? lidReveal(root.current) : undefined;
    },
    { scope: root, dependencies: [calm, lang], revertOnUpdate: true },
  );

  // the heart beats while the dial is on screen, faster at each level. Not in the calm version.
  const seen = useRef(false);
  const chosen = useRef(level);
  useEffect(() => {
    const el = root.current;
    if (!el || calm) return undefined;
    const io = new IntersectionObserver((entries) => {
      seen.current = entries.some((e) => e.isIntersecting);
      sound.heart(seen.current ? chosen.current : null);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      seen.current = false;
      sound.heart(null);
    };
  }, [calm]);

  useGSAP(
    () => {
      chosen.current = level;
      if (seen.current) sound.heart(level);
      gsap.killTweensOf(eye);
      if (calm) Object.assign(eye, biteOf(level));
      else gsap.to(eye, { ...biteOf(level), duration: 0.7, ease: EASE_LID });
    },
    { scope: root, dependencies: [level, calm, lang] },
  );

  return (
    <section
      ref={root}
      className="bite"
      data-world={world}
      data-level={level}
      aria-label={t("Risk levels")}
    >
      <LazyMount className="bite-eye">
        <Eye
          state={eye}
          palette={world}
          mode={calm ? "still" : "live"}
          className="block h-full w-full"
        />
      </LazyMount>
      <div className="bite-copy gutter">
        <h3 className="t-title bite-title" data-lid="118">
          <Translated>You choose how hard it bites.</Translated>
        </h3>
        <div className="bite-now" aria-live="polite">
          <p className="t-statement bite-name">
            <Translated>{preset.name}</Translated>
          </p>
          <p className="t-body">
            <Translated>{preset.text}</Translated>
          </p>
          <dl className="bite-facts">
            <div>
              <dt className="t-small ash">
                <Translated>Trades 0.01 lot for every</Translated>
              </dt>
              <dd className="t-data">{f.money(preset.step)}</dd>
            </div>
            <div>
              <dt className="t-small ash">
                <Translated>Position size</Translated>
              </dt>
              <dd className="t-data">{localizedBite(level, t, f)}</dd>
            </div>
          </dl>
        </div>
        <SlitRange label="Risk level" names={NAMES} value={level} onChange={setLevel} />
      </div>
    </section>
  );
}
