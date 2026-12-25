import type { ReactNode } from "react";
import { useLanguage } from "@/lib/beast/languages";
import { protectedCopy, localizedText } from "@/lib/localized";
/** No added markup: also translates copy stored as JSX in the original content constants. */
export function Translated({ children }: { children: ReactNode }) {
  const { t, f, lang } = useLanguage();
  return typeof children === "string"
    ? protectedCopy(children)
      ? children
      : localizedText(children, t, f, lang)
    : children;
}
