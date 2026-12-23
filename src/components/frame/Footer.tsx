import { Link } from "@tanstack/react-router";

import { links } from "@/content/facts";

import { Logo } from "./Logo";
import { MotionSwitch } from "./MotionSwitch";
import { RiskLine } from "./RiskLine";

const out = { target: "_blank", rel: "noopener noreferrer" } as const;

export function Footer() {
  return (
    <footer className="footer t-small">
      <div className="footer-cols">
        <div className="footer-col">
          <Logo />
        </div>
        <nav className="footer-col" aria-label="Pages">
          <Link to="/my-ai-gold">My AI Gold</Link>
          <Link to="/the-invincible">The Invincible</Link>
          <Link to="/unstoppable-portfolio">Unstoppable Portfolio</Link>
          <Link to="/live">Live accounts</Link>
        </nav>
        <div className="footer-col">
          <a href={links.profile} {...out}>
            MQL5 profile
          </a>
          <a href={links.telegram} {...out}>
            Telegram
          </a>
          <a href={`mailto:${links.email}`}>{links.email}</a>
          <a href={links.discord} {...out}>
            Owners’ Discord
          </a>
          <p className="ash">For owners. Your purchase is checked when you join.</p>
        </div>
        <nav className="footer-col" aria-label="Legal">
          <Link to="/risk">Risk</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
          <MotionSwitch />
        </nav>
      </div>
      <div className="footer-legal">
        <RiskLine />
        <p className="ash">
          Beast FX sells software through MQL5. It does not manage money and does not give investment advice.
          MetaTrader and MQL5 are trademarks of MetaQuotes Ltd, which is not affiliated with Beast FX.
        </p>
      </div>
    </footer>
  );
}
