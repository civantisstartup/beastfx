import type { Robot } from "@/lib/format";
import { specsOf } from "@/lib/specs";

/** Specs: plain rows with hairlines, no cards. */
export function Specs({ robot }: { robot: Robot }) {
  return (
    <section id="specs" className="specs gutter" aria-labelledby="specs-title">
      <h2 id="specs-title" className="t-title">
        The fine print, in normal print.
      </h2>
      <dl className="rows">
        {specsOf(robot).map(([label, text]) => (
          <div key={label}>
            <dt className="t-small ash">{label}</dt>
            <dd className="t-body">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
