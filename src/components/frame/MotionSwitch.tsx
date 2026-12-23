import { setMotion, useMotionOff } from "@/lib/motion";

/** "Motion: on / off". Stores the choice, which then wins over the system setting. */
export function MotionSwitch() {
  const off = useMotionOff();
  return (
    <button type="button" role="switch" aria-checked={!off} onClick={() => setMotion(off)}>
      Motion: {off ? "off" : "on"}
    </button>
  );
}
