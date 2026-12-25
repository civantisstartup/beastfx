import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { MenuButton } from "@/components/frame/MenuButton";
import { closeMenu, holdsSlimBar, menuButton, menuClosed, useMenu } from "@/lib/menu";

function Probe() {
  const menu = useMenu();
  return <output>{`${menu.phase} ${menu.from} ${holdsSlimBar(menu) ? "bar" : "no bar"}`}</output>;
}

afterEach(() => act(() => menuClosed()));

describe("one menu, two buttons", () => {
  it("is called Menu in both headers, never Robots", () => {
    render(
      <>
        <MenuButton from="over" />
        <MenuButton from="slim" />
      </>,
    );
    expect(screen.getAllByRole("button", { name: "Menu" })).toHaveLength(2);
    expect(screen.queryByText("Robots")).toBeNull();
  });

  it("opened from the arrival header, raises no slim bar, while open or closing", () => {
    render(
      <>
        <MenuButton from="over" />
        <MenuButton from="slim" />
        <Probe />
      </>,
    );
    const [over, slim] = screen.getAllByRole("button", { name: "Menu" });
    fireEvent.click(over!);
    expect(screen.getByRole("status")).toHaveTextContent("open over no bar");
    expect(over).toHaveAttribute("aria-expanded", "true");
    expect(slim).toHaveAttribute("aria-expanded", "false");
    act(() => closeMenu());
    expect(screen.getByRole("status")).toHaveTextContent("closing over no bar");
  });

  it("opened from the slim bar, keeps that bar up until it has closed", () => {
    render(
      <>
        <MenuButton from="slim" />
        <Probe />
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.getByRole("status")).toHaveTextContent("open slim bar");
    act(() => closeMenu());
    expect(screen.getByRole("status")).toHaveTextContent("closing slim bar");
    act(() => menuClosed());
    expect(screen.getByRole("status")).toHaveTextContent("closed slim no bar");
  });

  it("remembers the button that was pressed, for the focus to go back to", () => {
    render(
      <>
        <MenuButton from="over" />
        <MenuButton from="slim" />
      </>,
    );
    const [over, slim] = screen.getAllByRole("button", { name: "Menu" });
    fireEvent.click(slim!);
    expect(menuButton()).toBe(slim);
    act(() => menuClosed());
    fireEvent.click(over!);
    expect(menuButton()).toBe(over);
  });
});
