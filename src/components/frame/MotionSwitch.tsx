import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { setMotion, useMotionOff } from "@/lib/motion";

/** "Motion: on / off". Stores the choice, which then wins over the system setting. */
export function MotionSwitch() {
  const { t, f, lang } = useCopy();
  const off = useMotionOff();
  return (
    <button type="button" role="switch" aria-checked={!off} onClick={() => setMotion(off)}>
      {t(off ? "Motion: off" : "Motion: on")}
    </button>
  );
}
