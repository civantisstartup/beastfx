import { useCopy } from "@/lib/localized";
import { Convergence } from "./Convergence";
import { TitleCard } from "./TitleCard";

/** Chapter 6: Unstoppable Portfolio, in volt. */
export function Unstoppable() {
  const { t } = useCopy();
  return (
    <div id="unstoppable-portfolio" data-robot="unstoppable-portfolio" data-world="volt">
      <TitleCard
        slug="unstoppable-portfolio"
        subtitle="Eleven markets at once."
        lead="Thirteen momentum strategies, run from a single EURUSD chart."
      />
      <Convergence />
    </div>
  );
}
