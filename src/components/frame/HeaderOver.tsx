import { Link } from "@tanstack/react-router";

import { Logo } from "./Logo";
import { MenuButton } from "./MenuButton";
import { SoundSwitch } from "./SoundSwitch";

/** The header that sits over a hero: logo on the left; "Menu", the sound button and one outlined pill on the right. A phone has no pill. */
export function HeaderOver({ className = "" }: { className?: string }) {
  return (
    <header className={`header-over ${className}`}>
      <Logo />
      <div className="header-over-end">
        <MenuButton from="over" />
        <SoundSwitch />
        <Link to="/live" className="pill pill-line">
          Live accounts
        </Link>
      </div>
    </header>
  );
}
