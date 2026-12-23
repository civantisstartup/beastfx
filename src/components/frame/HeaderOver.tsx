import { Link } from "@tanstack/react-router";

import { Logo } from "./Logo";

/** The header that sits over a hero: logo on the left, one outlined pill on the right. */
export function HeaderOver({ className = "" }: { className?: string }) {
  return (
    <header className={`header-over ${className}`}>
      <Logo />
      <Link to="/live" className="pill pill-line">
        Live accounts
      </Link>
    </header>
  );
}
