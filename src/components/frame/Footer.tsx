import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { Link } from "@tanstack/react-router";

import { links } from "@/content/facts";

import { Logo } from "./Logo";
import { MotionSwitch } from "./MotionSwitch";
import { RiskLine } from "./RiskLine";

const out = { target: "_blank", rel: "noopener noreferrer" } as const;

export function Footer() {
  const { t } = useCopy();
  return (
    <footer className="footer t-small">
      <div className="footer-cols">
        <div className="footer-col">
          <Logo />
        </div>
        <nav className="footer-col" aria-label={t("Pages")}>
          <Link to="/my-ai-gold">
            <Translated>My AI Gold</Translated>
          </Link>
          <Link to="/the-invincible">
            <Translated>The Invincible</Translated>
          </Link>
          <Link to="/unstoppable-portfolio">
            <Translated>Unstoppable Portfolio</Translated>
          </Link>
          <Link to="/live">
            <Translated>Live accounts</Translated>
          </Link>
        </nav>
        <div className="footer-col">
          <a href={links.profile} {...out}>
            <Translated>MQL5 profile</Translated>
          </a>
          <a href={links.telegram} {...out}>
            <Translated>Telegram</Translated>
          </a>
          <a href={`mailto:${links.email}`}>{links.email}</a>
          <a href={links.discord} {...out}>
            <Translated>Owners’ Discord</Translated>
          </a>
          <p className="ash">
            <Translated>For owners. Your purchase is checked when you join.</Translated>
          </p>
        </div>
        <nav className="footer-col" aria-label={t("Legal")}>
          <Link to="/risk">
            <Translated>Risk</Translated>
          </Link>
          <Link to="/terms">
            <Translated>Terms</Translated>
          </Link>
          <Link to="/privacy">
            <Translated>Privacy</Translated>
          </Link>
          <MotionSwitch />
        </nav>
      </div>
      <div className="footer-legal">
        <RiskLine />
        <p className="ash">
          <Translated>
            Beast FX sells software through MQL5. It does not manage money and does not give
            investment advice. MetaTrader and MQL5 are trademarks of MetaQuotes Ltd, which is not
            affiliated with Beast FX.
          </Translated>
        </p>
      </div>
    </footer>
  );
}
