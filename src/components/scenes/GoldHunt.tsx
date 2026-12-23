import { useRef, useState } from "react";

import { SlitPicker } from "@/components/frame/SlitPicker";
import { defaultStrategy, families, strategies } from "@/content/facts";
import { useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { lidReveal } from "@/lib/reveal";
import { endsWhen } from "@/lib/trade";

import { TradeDrawing } from "./TradeDrawing";

/** The ten strategies side by side, one group per family: 1, 1, 4, 4. */
const GROUPS = Object.keys(families).map((family) =>
  strategies.filter((s) => s.family === family).map((s) => ({ value: s.n, label: s.n, hint: `${families[s.family].name}, ${s.exit}` })),
);

/** Chapter 4: pick how it hunts. */
export function GoldHunt() {
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  const [picked, setPicked] = useState<string>(defaultStrategy);
  const strategy = strategies.find((s) => s.n === picked) ?? strategies[0];
  const family = families[strategy.family];

  useGSAP(
    () => {
      return !calm && root.current ? lidReveal(root.current) : undefined;
    },
    { scope: root, dependencies: [calm], revertOnUpdate: true },
  );

  return (
    <section ref={root} className={`hunt gutter ${calm ? "is-calm" : ""}`} aria-label="Strategies">
      <h3 className="t-title hunt-title" data-lid="118">
        Pick how it hunts.
      </h3>
      <div className="hunt-pick">
        <SlitPicker name="strategy" legend="Strategy" groups={GROUPS} value={picked} onChange={setPicked} />
      </div>
      <div className="hunt-info" aria-live="polite">
        <p className="t-subtitle hunt-family">{family.name}</p>
        <p className="t-body ash">{family.text}</p>
        <dl className="hunt-rows">
          <div>
            <dt className="t-small ash">Way out</dt>
            <dd className="t-lead">{strategy.exit}</dd>
          </div>
          <div>
            <dt className="t-small ash">Trailing stop</dt>
            <dd className="t-lead">{strategy.trailing ?? "None"}</dd>
          </div>
          <div>
            <dt className="t-small ash">Ends when</dt>
            <dd className="t-lead">{endsWhen(strategy)}</dd>
          </div>
        </dl>
      </div>
      <div className="hunt-draw">
        <TradeDrawing strategy={strategy} />
      </div>
    </section>
  );
}
