import { OneShot } from "./OneShot";
import { TitleCard } from "./TitleCard";

/** Chapter 5: The Invincible, in ember. */
export function TheInvincible() {
  return (
    <div id="the-invincible" data-robot="the-invincible" data-world="ember">
      <TitleCard
        slug="the-invincible"
        name="The Invincible"
        phoneLines={["The", "Invincible"]}
        metal="obsidian"
        subtitle="One shot at a time."
        lead="One position. One stop. One target. Then it waits for the next setup."
      />
      <OneShot />
    </div>
  );
}
