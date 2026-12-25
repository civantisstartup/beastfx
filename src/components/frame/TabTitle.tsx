import { useLanguage } from "@/lib/beast/languages";
import { useEffect } from "react";

const AWAY = "Still watching.";

/** When the tab is hidden its title becomes "Still watching.", and it returns to normal on focus. */
export function TabTitle() {
  const { t } = useLanguage();
  useEffect(() => {
    const away = t(AWAY);
    let real = document.title;
    const onChange = () => {
      if (document.hidden) {
        if (document.title !== away) real = document.title;
        document.title = away;
      } else if (document.title === away) document.title = real;
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [t]);
  return null;
}
