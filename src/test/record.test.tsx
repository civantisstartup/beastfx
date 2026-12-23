import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AccountRow } from "@/components/frame/AccountRow";
import { WinLoss } from "@/components/scenes/WinLoss";
import { accounts } from "@/content/facts";

beforeEach(() => {
  // the month bars wait to be seen: this browser never shows them
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
});

afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
  vi.useRealTimers();
});

describe("the figures on 1 March 2027", () => {
  it("are still on every row of /live, with their date and the link to the account, and no widget", () => {
    vi.useFakeTimers({ now: Date.parse("2027-03-01T12:00:00Z"), toFake: ["Date"] });
    for (const account of accounts) {
      const { container } = render(
        <ul>
          <AccountRow account={account} calm />
        </ul>,
      );
      expect(container.textContent).toContain("Max drawdown");
      expect(container.textContent).toContain(`${account.drawdown}%`);
      expect(container.textContent).toContain("Read on MQL5 on 22 December 2026.");
      expect(screen.getByRole("link", { name: "Open the live account" })).toHaveAttribute(
        "href",
        `https://www.mql5.com/en/signals/${account.id}`,
      );
      expect(container.querySelector("iframe, button")).toBeNull();
      cleanup();
    }
  });

  it("are still on the Unstoppable page, with their date", () => {
    vi.useFakeTimers({ now: Date.parse("2027-03-01T12:00:00Z"), toFake: ["Date"] });
    const { container } = render(<WinLoss />);
    expect(container.textContent).toContain("$4.68");
    expect(container.textContent).toContain("Read on MQL5 on 22 December 2026.");
    expect(screen.getAllByRole("link", { name: "Open the live account" })).toHaveLength(3);
  });
});
