import { useEffect } from "react";

const AWAY = "Still watching.";

/** When the tab is hidden its title becomes "Still watching.", and it returns to normal on focus. */
export function TabTitle() {
  useEffect(() => {
    let real = document.title;
    const onChange = () => {
      if (document.hidden) {
        if (document.title !== AWAY) real = document.title;
        document.title = AWAY;
      } else if (document.title === AWAY) document.title = real;
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);
  return null;
}
