import { Slit } from "./Slit";

export type SlitItem = { value: string; label: string; hint?: string };

type Props = {
  name: string;
  legend: string;
  /** Slits side by side, in groups. */
  groups: SlitItem[][];
  value: string;
  onChange: (value: string) => void;
};

/** The Slit picker: a row of closed eyes over real radio buttons. Mouse, touch and arrow keys. */
export function SlitPicker({ name, legend, groups, value, onChange }: Props) {
  return (
    <fieldset className="slits">
      <legend className="sr-only-text">{legend}</legend>
      {groups.map((group) => (
        <div key={group[0].value} className="slit-group">
          {group.map((item) => (
            <label key={item.value} className="slit-opt">
              <input
                className="slit-input"
                type="radio"
                name={name}
                value={item.value}
                checked={item.value === value}
                onChange={() => onChange(item.value)}
                aria-label={item.hint ? `${item.label}, ${item.hint}` : item.label}
              />
              <Slit />
              <span className="slit-label">{item.label}</span>
            </label>
          ))}
        </div>
      ))}
    </fieldset>
  );
}
