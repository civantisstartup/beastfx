import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AccountRow } from "@/components/frame/AccountRow";
import { LiveAccounts } from "@/components/scenes/LiveAccounts";
import { WinLoss } from "@/components/scenes/WinLoss";
import { accounts, asOf } from "@/content/facts";

/** A reading that is 15 days old, which is what an old "asOf" means. */
const later = Date.parse(asOf) + 15 * 864e5;
const FIGURE = /\d%|\d+ of \d+|Read on MQL5|Average (win|loss)/;

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("a reading older than 14 days", () => {
  it("hides every performance figure of the live accounts and keeps the link and the widget button", () => {
    vi.useFakeTimers({ now: later, toFake: ["Date"] });
    const { container } = render(<LiveAccounts />);
    expect(container.textContent).not.toMatch(FIGURE);
    expect(container.querySelector(".bars")).toBeNull();
    expect(screen.getByRole("link", { name: "Open the live account" })).toHaveAttribute("href", "https://www.mql5.com/en/signals/2385993");
    expect(screen.getByRole("button", { name: "Load live data from MQL5" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(9);
  });

  it("does the same on every row of /live", () => {
    for (const account of accounts) {
      const { container } = render(
        <ul>
          <AccountRow account={account} fresh={false} calm />
        </ul>,
      );
      expect(container.textContent).not.toMatch(FIGURE);
      expect(container.querySelector('a[href^="https://www.mql5.com/en/signals/"]')).not.toBeNull();
      expect(container.querySelector("button")?.textContent).toBe("Load live data from MQL5");
      cleanup();
    }
  });

  it("hides average wins and losses on the Unstoppable page and keeps the three links", () => {
    vi.useFakeTimers({ now: later, toFake: ["Date"] });
    const { container } = render(<WinLoss />);
    expect(container.textContent).not.toMatch(FIGURE);
    expect(container.textContent).not.toMatch(/1\.5 to 2\.3/);
    expect(screen.getAllByRole("link", { name: "Open the live account" })).toHaveLength(3);
  });
});
