import { useCopy } from "@/lib/localized";
import { OneShot } from "./OneShot";
import { TitleCard } from "./TitleCard";

/** Chapter 5: The Invincible, in ember. */
export function TheInvincible() {
  const { t } = useCopy();
  return (
    <div id="the-invincible" data-robot="the-invincible" data-world="ember">
      <TitleCard
        slug="the-invincible"
        subtitle="One shot at a time."
        lead="One position. One stop. One target. Then it waits for the next setup."
      />
      <OneShot />
    </div>
  );
}
