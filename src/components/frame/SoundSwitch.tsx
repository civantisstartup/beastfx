import { allowTilt } from "@/lib/beast/touch";
import { setSound, useSoundOn } from "@/lib/sound";

/** "Sound: on / off" in the header. Off by default, on every visit. */
export function SoundSwitch() {
  const on = useSoundOn();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`Sound: ${on ? "on" : "off"}`}
      className="sound"
      onClick={() => {
        setSound(!on);
        // a phone only accepts this question inside a tap: once allowed, the way it is held moves the light
        void allowTilt();
      }}
    >
      <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true" focusable="false">
        <path d={on ? "M1 7 Q3.5 -3 6 7 T11 7 T16 7 T21 7" : "M1 7 H21"} />
      </svg>
      <span>Sound: {on ? "on" : "off"}</span>
    </button>
  );
}
