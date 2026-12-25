import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { useRef } from "react";

import { EASE_LID, gsap, useGSAP } from "@/lib/gsap";
import { createCandles } from "@/lib/beast/candles";
import { buzz } from "@/lib/beast/touch";
import { GUARD_FROM, GUARD_LIMIT, GUARD_TOUCH, guardCandles } from "@/lib/guard";
import { setLid } from "@/lib/lid";
import { useMotionOff } from "@/lib/motion";
import { usePhone } from "@/lib/phone";
import { play } from "@/lib/score";

/** Chapter 4: Drawdown Guard. A protection the owner sets, so it has its own scene. */
export function GoldGuard() {
  const { t, lang } = useCopy();
  const calm = useMotionOff();
  const phone = usePhone();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      const stage = el?.querySelector<HTMLElement>(".guard-stage");
      const canvas = el?.querySelector<HTMLCanvasElement>(".guard-candles");
      const rest = el?.querySelector<HTMLElement>(".guard-rest");
      const after = el?.querySelector<HTMLElement>(".guard-after");
      if (!el || !stage || !canvas || !rest || !after) return undefined;
      const clear = () => {
        [stage, rest, after].forEach((n) => n.removeAttribute("style"));
        delete el.dataset["shut"];
      };
      clear();
      const drawn = guardCandles(phone);
      const candles = createCandles(canvas, {
        ...drawn,
        still: calm,
        onClose: (i, up, pan) => play((s) => s.candle(up, (drawn.series[i]?.[3] ?? 0) / 250, pan)),
      });
      // the candles only move while the scene is on screen
      const io = new IntersectionObserver((entries) =>
        candles.setVisible(entries.some((e) => e.isIntersecting)),
      );
      io.observe(el);
      const end = () => {
        io.disconnect();
        candles.destroy();
      };
      if (calm) {
        candles.set(1);
        return end;
      }
      gsap.set(rest, { autoAlpha: 0 });
      setLid(after, 0);
      // the eyelid: the whole scene shuts in 420ms, the light leaves the candles, and one line of gold is left
      const lid = { t: 1, dark: 0, words: 0 };
      const shut = gsap
        .timeline({ paused: true })
        .to(lid, { t: 0, duration: 0.42, ease: EASE_LID, onUpdate: () => setLid(stage, lid.t) })
        .to(
          lid,
          { dark: 1, duration: 0.42, ease: "none", onUpdate: () => candles.dark(lid.dark) },
          0,
        )
        .to(rest, { autoAlpha: 1, duration: 0.08, ease: "none" }, 0.34)
        .to(
          lid,
          { words: 1, duration: 0.5, ease: EASE_LID, onUpdate: () => setLid(after, lid.words) },
          0.5,
        );
      const account = { f: 0 };
      let closed = false;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * 1.9}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          const now = tl.progress() >= GUARD_TOUCH - 0.0005;
          if (now === closed) return;
          closed = now;
          el.dataset["shut"] = now ? "1" : "0";
          if (now) {
            shut.play();
            play((s) => s.limit());
            buzz(60);
          } else shut.reverse();
        },
      });
      tl.to(
        account,
        {
          f: 1,
          duration: (GUARD_TOUCH - GUARD_FROM) * 100,
          onUpdate: () => candles.set(account.f),
        },
        GUARD_FROM * 100,
      ).set({}, {}, 100);
      return () => {
        shut.kill();
        end();
        clear();
      };
    },
    { scope: root, dependencies: [calm, phone, lang], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      className={`guard ${calm ? "is-calm" : ""}`}
      aria-label={t("Drawdown Guard")}
    >
      <div className="guard-stage gutter">
        <canvas className="guard-candles" aria-hidden="true" />
        <div className="guard-limit" style={{ top: `${GUARD_LIMIT * 100}%` }}>
          <span className="t-small ash">
            <Translated>Your limit</Translated>
          </span>
          <span className="note">
            <Translated>Illustration.</Translated>
          </span>
        </div>
        <h3 className="t-title guard-title">
          <Translated>Hit your limit, and it closes its eyes.</Translated>
        </h3>
      </div>
      <div className="guard-rest" />
      <div className="guard-after gutter">
        <p className="t-title">
          <Translated>That’s enough for today.</Translated>
        </p>
        <p className="t-lead">
          <Translated>
            Set a limit for the day, one for the whole account, or both. When it is reached, no new
            trade opens. Trades already open keep their stops.
          </Translated>
        </p>
        <p className="t-body ash">
          <Translated>
            The daily limit lifts the next day. The account limit remembers your highest point, even
            after a restart, and can also close its open trades if you ask it to. Both are off until
            you set them.
          </Translated>
        </p>
      </div>
    </section>
  );
}
