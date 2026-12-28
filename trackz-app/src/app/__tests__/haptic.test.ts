import { describe, expect, it, vi } from "vitest";
import { haptic } from "@/app/haptic";

describe("haptic", () => {
  it("vibrates 10ms where the Vibration API exists", () => {
    const vibrate = vi.fn(() => true);
    haptic(vibrate);
    expect(vibrate).toHaveBeenCalledWith(10);
  });

  it("does nothing without one (iOS Safari, node)", () => {
    expect(() => haptic(undefined)).not.toThrow();
    expect(() => haptic()).not.toThrow();
  });
});
