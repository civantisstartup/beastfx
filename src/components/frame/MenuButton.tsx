import { Translated } from "@/components/frame/Translated";
import { type MenuFrom, openMenu, useMenu } from "@/lib/menu";

/** "Menu": the same button in both headers. The lens opens from the one that was pressed. */
export function MenuButton({ from }: { from: MenuFrom }) {
  const menu = useMenu();
  return (
    <button
      type="button"
      className="header-slim-link"
      aria-haspopup="dialog"
      aria-expanded={menu.phase === "open" && menu.from === from}
      data-menu={from}
      onClick={(e) => openMenu(e.currentTarget, from)}
    >
      <Translated>Menu</Translated>
    </button>
  );
}
