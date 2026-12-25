import { useEffect, useMemo } from "react";
import { LanguageGate } from "@/lib/beast/languages";
import { useMotionOff } from "@/lib/motion";
import { play, switchSound, useSoundOn } from "@/lib/score";
import { Eye } from "@/components/webgl/eye/Eye";
import { createEyeState } from "@/components/webgl/eye/eyeState";
export function LanguageScreen() {
  const calm = useMotionOff(),
    on = useSoundOn();
  const eye = useMemo(
    () => createEyeState({ open: 0, pupil: 0.6, cy: 0.14, chart: 0, power: 1.25 }),
    [],
  );
  useEffect(() => {
    if (window.innerWidth < 768) Object.assign(eye, { cy: 0.3, iris: 1 });
  }, [eye]);
  return (
    <LanguageGate
      state={eye}
      calm={calm}
      sound={{ on, set: switchSound }}
      onMoment={(m) => play((s) => (m === "peek" ? s.tick(0) : s.lid(m === "open", 0.9)))}
    >
      <Eye
        state={eye}
        palette="gold"
        mode={calm ? "still" : "live"}
        className="block h-full w-full"
      />
    </LanguageGate>
  );
}
