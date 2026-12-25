import { localizedSpecs, useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import type { Robot } from "@/lib/format";
import { specsOf } from "@/lib/specs";

/** Specs: plain rows with hairlines, no cards. */
export function Specs({ robot }: { robot: Robot }) {
  const { t, f } = useCopy();
  return (
    <section id="specs" className="specs gutter" aria-labelledby="specs-title">
      <h2 id="specs-title" className="t-title">
        <Translated>The fine print, in normal print.</Translated>
      </h2>
      <dl className="rows">
        {localizedSpecs(robot, t, f).map(([label, text], i) => (
          <div key={robot.slug + i}>
            <dt className="t-small ash">{label}</dt>
            <dd className="t-body">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
