import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { panOf, playAlways } from "@/lib/score";

import { Slit } from "./Slit";

/** label: under the slit, "" for none. hint: what a screen reader hears after it. */
export type SlitItem = { value: string; label: string; hint?: string };

type Props = {
  name: string;
  legend: string;
  /** Slits side by side, in groups. */
  groups: SlitItem[][];
  value: string;
  onChange: (value: string) => void;
  /** One name under each group. */
  captions?: string[];
  /** One world colour per group. */
  worlds?: string[];
};

/** The Slit picker: a row of closed eyes over real radio buttons. Mouse, touch and arrow keys. */
export function SlitPicker({ name, legend, groups, value, onChange, captions, worlds }: Props) {
  const { t } = useCopy();
  const hint = (v: string) =>
    (() => {
      const [family, ...rest] = v.split(", ");
      return [t(family), rest.length ? t(rest.join(", ")) : null].filter(Boolean).join(", ");
    })();
  return (
    <fieldset className="slits">
      <legend className="sr-only-text">
        <Translated>{legend}</Translated>
      </legend>
      {groups.map((group, g) => (
        <div key={group[0].value} className="slit-group" data-world={worlds?.[g]}>
          <div className="slit-row">
            {group.map((item) => (
              <label key={item.value} className="slit-opt">
                <input
                  className="slit-input"
                  type="radio"
                  name={name}
                  value={item.value}
                  checked={item.value === value}
                  onChange={(e) => {
                    const pan = panOf(e.currentTarget.parentElement ?? e.currentTarget);
                    playAlways((s) => s.lid(true, 0.35, pan));
                    onChange(item.value);
                  }}
                  aria-label={[item.label, item.hint ? hint(item.hint) : undefined]
                    .filter(Boolean)
                    .join(", ")}
                />
                <Slit />
                <Translated>
                  {item.label ? <span className="slit-label">{t(item.label)}</span> : null}
                </Translated>
              </label>
            ))}
          </div>
          {captions ? (
            <span className="t-small slit-caption">
              <Translated>{captions[g]}</Translated>
            </span>
          ) : null}
        </div>
      ))}
    </fieldset>
  );
}
