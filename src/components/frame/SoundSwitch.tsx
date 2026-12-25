import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { switchSound, useSoundOn } from "@/lib/score";

/** The sound button: a line, flat when off, a wave when on. "bare" leaves the word out. Off until asked for. */
export function SoundSwitch({ bare = false }: { bare?: boolean }) {
  const { t, f, lang } = useCopy();
  const on = useSoundOn();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={t(on ? "Sound: on" : "Sound: off")}
      className="sound"
      data-sound
      onClick={() => switchSound()}
    >
      <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true" focusable="false">
        <path d={on ? "M1 7 Q3.5 -3 6 7 T11 7 T16 7 T21 7" : "M1 7 H21"} />
      </svg>
      {bare ? null : (
        <span>
          <span className="sound-short">{t("Sound")}</span>
          <span className="sound-state">{t(on ? "Sound: on" : "Sound: off")}</span>
        </span>
      )}
    </button>
  );
}
