import { closeMenu, menuButton, menuClosed, useMenu } from "@/lib/menu";

import { Menu } from "./Menu";

/** The one menu of the site, whichever header opened it. */
export function MenuHost() {
  const menu = useMenu();
  if (menu.phase === "closed") return null;
  return (
    <Menu
      state={menu.phase}
      origin={menu.origin}
      back={menuButton()}
      onClose={closeMenu}
      onClosed={menuClosed}
    />
  );
}
