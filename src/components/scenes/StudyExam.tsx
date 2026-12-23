import { useRef, useState } from "react";

import { simulated } from "@/content/facts";
import { useGSAP } from "@/lib/gsap";
import { useMotionOff } from "@/lib/motion";
import { lidReveal } from "@/lib/reveal";

const WORDS = ["Study.", "Adjust.", "Exam."];

/** /my-ai-gold: the only place where simulated results appear, after the live accounts, under their label. */
export function StudyExam() {
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  const [notes, setNotes] = useState(false);
  useGSAP(
    () => {
      if (calm || !root.current) return undefined;
      return lidReveal(root.current);
    },
    { scope: root, dependencies: [calm], revertOnUpdate: true },
  );

  return (
    <section ref={root} className="exam gutter" aria-label="Study. Adjust. Exam.">
      <ol className="exam-cols">
        {simulated.periods.map((period, i) => (
          <li key={period.years}>
            <h3 className="t-statement exam-word" data-lid="125">
              {WORDS[i]}
            </h3>
            <p className="t-subtitle">{period.years}</p>
            <p className="t-body ash">{period.role}</p>
            <p className="t-body">
              Profit factor {period.profitFactor} over {period.trades} trades
            </p>
          </li>
        ))}
      </ol>
      <p className="t-small ash exam-label">
        {simulated.label} Strategy 05, the default, in the developer’s own simulator. Profit factor is total gains
        divided by total losses: above 1, the gains are larger.
      </p>
      <div>
        <button type="button" className="link exam-toggle" aria-expanded={notes} aria-controls="test-notes" onClick={() => setNotes(!notes)}>
          Test notes
        </button>
        <ul id="test-notes" className="exam-notes t-body" hidden={!notes}>
          {simulated.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
