import { createFileRoute } from "@tanstack/react-router";

import { NotFound } from "@/components/frame/NotFound";
import { PageError } from "@/components/frame/PageError";
import { shareMeta } from "@/lib/share";
import { Footer } from "@/components/frame/Footer";
import { Answers } from "@/components/scenes/Answers";
import { HeroFall } from "@/components/scenes/HeroFall";
import { LastLook } from "@/components/scenes/LastLook";
import { LiveAccounts } from "@/components/scenes/LiveAccounts";
import { Maker } from "@/components/scenes/Maker";
import { MyAiGold } from "@/components/scenes/MyAiGold";
import { Start } from "@/components/scenes/Start";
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
      ...shareMeta(),
    ],
  }),
  component: Page,
  errorComponent: PageError,
  notFoundComponent: NotFound,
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
        <LiveAccounts />
        <Maker />
        <Start />
        <Answers />
        <LastLook />
      </main>
      <Footer />
    </>
  );
}
