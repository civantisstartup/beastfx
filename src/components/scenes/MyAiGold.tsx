import { GoldBite } from "./GoldBite";
import { GoldGuard } from "./GoldGuard";
import { GoldHunt } from "./GoldHunt";
import { GoldTitle } from "./GoldTitle";
import { GoldWall } from "./GoldWall";

/** Chapter 4: My AI Gold, in its own colour from the title card to the guard. */
export function MyAiGold() {
  return (
    <div id="my-ai-gold" data-robot="my-ai-gold" data-world="gold">
      <GoldTitle />
      <GoldWall />
      <GoldHunt />
      <GoldBite />
      <GoldGuard />
    </div>
  );
}
