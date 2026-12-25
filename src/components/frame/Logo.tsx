import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { Link } from "@tanstack/react-router";

/** An eye whose pupil is a candlestick: a lens with a candle cut out of it. */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={(size * 20) / 32}
      viewBox="0 0 32 20"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M0 10 Q16 -6 32 10 Q16 26 0 10 Z M13.6 6.2 H15.3 V2.6 H16.7 V6.2 H18.4 V13.8 H16.7 V17.4 H15.3 V13.8 H13.6 Z"
      />
    </svg>
  );
}

export function Logo() {
  const { t } = useCopy();
  return (
    <Link to="/" className="logo" aria-label={t("Beast FX, home")}>
      <LogoMark />
      <span>
        <Translated>Beast FX</Translated>
      </span>
    </Link>
  );
}
