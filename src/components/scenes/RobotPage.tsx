import type { ReactNode } from "react";

import { Footer } from "@/components/frame/Footer";
import { LocalBar } from "@/components/frame/LocalBar";
import { robotOf, type RobotSlug } from "@/lib/format";

import { Answers } from "./Answers";
import { LastLook } from "./LastLook";
import { LiveAccounts } from "./LiveAccounts";
import { RobotHero, type RobotIntro } from "./RobotHero";
import { Specs } from "./Specs";
import { Start } from "./Start";

type Props = {
  slug: RobotSlug;
  intro: RobotIntro;
  /** The robot's own scenes, under "How it works". */
  scenes: ReactNode;
  /** After the live accounts. */
  afterLive?: ReactNode;
  /** After the questions, before the closing eye. */
  beforeEnd?: ReactNode;
};

/** The shared structure of the three robot pages. The page keeps the robot's colour from top to bottom. */
export function RobotPage({ slug, intro, scenes, afterLive, beforeEnd }: Props) {
  const robot = robotOf(slug);
  return (
    <>
      <main data-world={robot.world} data-robot={robot.slug}>
        <RobotHero robot={robot} intro={intro} />
        <LocalBar robot={robot} />
        <div id="how">{scenes}</div>
        <LiveAccounts only={slug} />
        {afterLive}
        <Specs robot={robot} />
        <Start />
        <Answers slug={slug} />
        {beforeEnd}
        <LastLook slug={slug} />
      </main>
      <Footer />
    </>
  );
}
