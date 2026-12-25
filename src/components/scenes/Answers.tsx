import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { type ReactNode, useRef, useState } from "react";

import { defaultPreset, presets, robots } from "@/content/facts";
import { type RobotSlug, usd } from "@/lib/format";
import { EASE_LID, gsap, useGSAP } from "@/lib/gsap";
import { setLid } from "@/lib/lid";
import { useMotionOff } from "@/lib/motion";

const [gold, ...others] = robots;
const preset = presets[defaultPreset];

/** only: the robot pages a question belongs to, when it does not concern all three. */
const G = "my-ai-gold";
const I = "the-invincible";
const U = "unstoppable-portfolio";
const ANSWERS: { q: string; a: ReactNode; only?: RobotSlug[] }[] = [
  {
    q: "What do I actually get?",
    a: "A program that runs inside MetaTrader, on your own broker account. You choose the risk, it does the trading. Your money stays with your broker.",
  },
  {
    q: "Is there really AI inside?",
    only: [G, U],
    a: "In My AI Gold, the updated library of patterns was selected with Random Forest, a machine-learning method, on prices from 2015 to 2022. The robot then trades with that fixed library. It is not a chatbot, and it does not change while it trades. Unstoppable has no AI at all.",
  },
  {
    q: "Do they use martingale or grid?",
    only: [G, I],
    a: "No grid and no averaging down in the gold robots: every trade has its own stop loss. My AI Gold has an optional Recovery setting, off by default: after a losing trade, the next ones keep the same size until the loss is recovered.",
  },
  {
    q: "How much money do I need?",
    a: <DepositAnswer />,
  },
  {
    q: "Will it make me money?",
    a: "Nobody honest can promise that. Run the free demo, then open the nine live accounts: you will see good months and bad ones. Past results do not predict future results.",
  },
  {
    q: "Which broker?",
    a: "Any broker with MetaTrader, a hedging account and a low spread. Raw spread or ECN accounts are recommended. Results differ from one broker to another.",
  },
  {
    q: "Can I use it for a prop-firm challenge?",
    only: [G],
    a: "My AI Gold has a PROP preset that holds one trade at a time, and optional daily and total loss limits. Every firm has its own rules, so check yours. Passing is never guaranteed.",
  },
  {
    q: "Where do I buy it?",
    a: `On MQL5 only. A licence comes with ${gold.activations} activations. You can also rent for one year. Version ${gold.version} of My AI Gold was free for every owner.`,
  },
  {
    q: "Is there a manual?",
    only: [G],
    a: "For My AI Gold, yes: in 14 languages, with 70 ready-made presets.",
  },
  {
    q: "Who answers me?",
    a: "Vitalii, by private message on MQL5. Owners also have a private Discord.",
  },
];

function DepositAnswer() {
  const { t, f } = useCopy();
  return (
    <>
      {t(
        "For My AI Gold, {amount} or more is recommended, and at least the step of the risk preset you choose: {step} for Conservative.",
        { amount: f.money(1000), step: f.money(preset.step) },
      )}
      <table className="answer-table">
        <tbody>
          {others.flatMap((robot) =>
            robot.deposit.map(([label, amount]) => (
              <tr key={robot.slug + label}>
                <th scope="row">{t(`{robot}, ${label.toLowerCase()}`, { robot: robot.name })}</th>
                <td>{t(amount)}</td>
              </tr>
            )),
          )}
        </tbody>
      </table>
    </>
  );
}

/** Chapter 10: straight answers. One open at a time, each opens as a lens. */
export function Answers({ slug }: { slug?: RobotSlug }) {
  const { t, lang } = useCopy();
  const list = ANSWERS.filter((item) => !slug || !item.only || item.only.includes(slug));
  const calm = useMotionOff();
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);

  useGSAP(
    () => {
      const panel = root.current?.querySelector<HTMLElement>(".answer-panel:not([hidden])");
      if (!panel) return;
      if (calm) return;
      const p = { t: 0 };
      setLid(panel, 0);
      gsap.to(p, {
        t: 1,
        duration: 0.5,
        ease: EASE_LID,
        onUpdate: () => setLid(panel, p.t),
        onComplete: () => panel.removeAttribute("style"),
      });
    },
    { scope: root, dependencies: [open, calm, lang] },
  );

  return (
    <section ref={root} id="answers" className="answers gutter" aria-labelledby="answers-title">
      <h2 id="answers-title" className="t-title">
        <Translated>Straight answers.</Translated>
      </h2>
      <div className="answer-list">
        {list.map((item, i) => (
          <div key={item.q} className={`answer ${open === i ? "is-open" : ""}`}>
            <h3>
              <button
                type="button"
                className="answer-q t-subtitle"
                aria-expanded={open === i}
                aria-controls={`answer-${i}`}
                id={`question-${i}`}
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span>
                  <Translated>{item.q}</Translated>
                </span>
                <svg className="answer-mark" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2 12 Q12 4 22 12 Q12 20 2 12 Z" />
                </svg>
              </button>
            </h3>
            <div
              id={`answer-${i}`}
              role="region"
              aria-labelledby={`question-${i}`}
              className="answer-panel t-body"
              hidden={open !== i}
            >
              <Translated>{item.a}</Translated>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
