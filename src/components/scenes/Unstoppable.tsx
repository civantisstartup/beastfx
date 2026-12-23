import { Convergence } from "./Convergence";
import { TitleCard } from "./TitleCard";

/** Chapter 6: Unstoppable Portfolio, in volt. */
export function Unstoppable() {
  return (
    <div id="unstoppable-portfolio" data-robot="unstoppable-portfolio" data-world="volt">
      <TitleCard
        slug="unstoppable-portfolio"
        name="Unstoppable"
        heading="Unstoppable Portfolio"
        metal="chrome"
        subtitle="Eleven markets at once."
        lead="Thirteen momentum strategies, run from a single EURUSD chart."
      />
      <Convergence />
    </div>
  );
}
