import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { LanguageButton } from "@/lib/beast/languages";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { robotOf, type RobotSlug } from "@/lib/format";
import { holdsSlimBar, useMenu } from "@/lib/menu";

import { Logo } from "./Logo";
import { MenuButton } from "./MenuButton";
import { SoundSwitch } from "./SoundSwitch";

/** The robot on screen: the chapter or page that holds the middle of the screen. My AI Gold when there is none. */
function robotOnScreen(): RobotSlug {
  const mid = window.innerHeight / 2;
  for (const el of document.querySelectorAll<HTMLElement>("[data-robot]")) {
    const r = el.getBoundingClientRect();
    if (r.top <= mid && r.bottom >= mid) return robotOf(el.dataset["robot"] as RobotSlug).slug;
  }
  return "my-ai-gold";
}

/** The slim bar: after the hero, it slides in when scrolling up and hides when scrolling down. */
export function HeaderSlim() {
  const { t } = useCopy();
  const [shown, setShown] = useState(false);
  const [slug, setSlug] = useState<RobotSlug>("my-ai-gold");
  const menu = useMenu();

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      const past = y > window.innerHeight * 0.9;
      if (!past) setShown(false);
      else if (y < last - 2) setShown(true);
      else if (y > last + 2) setShown(false);
      last = y;
      setSlug(robotOnScreen());
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const up = shown || holdsSlimBar(menu);

  return (
    <header className={`header-slim ${up ? "is-up" : ""}`} inert={!up}>
      <Logo />
      <nav className="header-slim-nav" aria-label={t("Main")}>
        <MenuButton from="slim" />
        <LanguageButton className="header-slim-link" />
        <Link to="/live" className="header-slim-link header-slim-live">
          <Translated>Live accounts</Translated>
        </Link>
        <SoundSwitch />
        <a
          className="pill pill-gold"
          href={robotOf(slug).url}
          target="_blank"
          rel="noopener noreferrer"
          data-demo={slug}
        >
          <Translated>Try the free demo</Translated>
        </a>
      </nav>
    </header>
  );
}
