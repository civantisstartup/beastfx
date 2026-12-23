import { createFileRoute } from "@tanstack/react-router";

import { Footer } from "@/components/frame/Footer";
import { HeroFall } from "@/components/scenes/HeroFall";
import { MyAiGold } from "@/components/scenes/MyAiGold";
import { TheInvincible } from "@/components/scenes/TheInvincible";
import { ThreeBeasts } from "@/components/scenes/ThreeBeasts";
import { Unstoppable } from "@/components/scenes/Unstoppable";

const title = "Beast FX: trading robots for MetaTrader by Vitalii Kosov";
const description =
  "Beast FX builds three trading robots for MetaTrader: My AI Gold, The Invincible and Unstoppable Portfolio. Try the free demo on MQL5.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <>
      <main>
        <HeroFall />
        <ThreeBeasts />
        <MyAiGold />
        <TheInvincible />
        <Unstoppable />
      </main>
      <Footer />
    </>
  );
}
