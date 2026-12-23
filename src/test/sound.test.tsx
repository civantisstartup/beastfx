import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SoundSwitch } from "@/components/frame/SoundSwitch";

describe("optional sound", () => {
  it("starts silent and stays off when Web Audio is unavailable", () => {
    render(<SoundSwitch />);
    const control = screen.getByRole("switch", { name: "Sound: off" });
    expect(control).toHaveAttribute("aria-checked", "false");
    fireEvent.click(control);
    expect(control).toHaveAttribute("aria-checked", "false");
  });
});
