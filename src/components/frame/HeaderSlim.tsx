import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";

import { robotOf, type RobotSlug } from "@/lib/format";

import { Logo } from "./Logo";
import { Menu } from "./Menu";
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
  const [shown, setShown] = useState(false);
  const [slug, setSlug] = useState<RobotSlug>("my-ai-gold");
  const [menu, setMenu] = useState<"closed" | "open" | "closing">("closed");
  const [origin, setOrigin] = useState({ x: 50, y: 4 });
  const button = useRef<HTMLButtonElement>(null);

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

  const openMenu = () => {
    const r = button.current?.getBoundingClientRect();
    if (r)
      setOrigin({
        x: ((r.left + r.width / 2) / window.innerWidth) * 100,
        y: ((r.top + r.height / 2) / window.innerHeight) * 100,
      });
    setMenu("open");
  };
  const close = useCallback(() => setMenu((m) => (m === "open" ? "closing" : m)), []);
  const closed = useCallback(() => setMenu("closed"), []);
  const up = shown || menu !== "closed";

  return (
    <>
      <header className={`header-slim ${up ? "is-up" : ""}`} inert={!up}>
        <Logo />
        <nav className="header-slim-nav" aria-label="Main">
          <button
            ref={button}
            type="button"
            className="header-slim-link"
            aria-haspopup="dialog"
            aria-expanded={menu === "open"}
            onClick={openMenu}
          >
            Robots
          </button>
          <Link to="/live" className="header-slim-link header-slim-live">
            Live accounts
          </Link>
          <SoundSwitch />
          <a
            className="pill pill-gold"
            href={robotOf(slug).url}
            target="_blank"
            rel="noopener noreferrer"
            data-demo={slug}
          >
            Try the free demo
          </a>
        </nav>
      </header>
      {menu === "closed" ? null : (
        <Menu state={menu} origin={origin} onClose={close} onClosed={closed} />
      )}
    </>
  );
}
