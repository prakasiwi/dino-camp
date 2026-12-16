import { it, expect } from "vitest";
import { adapt } from "../../src/game/engine/quality";
it("reduces load before the 30 FPS threshold", () =>
  expect(adapt(31, false)).toBe(true));
it("retains the previous tier inside the hysteresis band", () => {
  expect(adapt(45, true)).toBe(true);
  expect(adapt(45, false)).toBe(false);
});
it("allows recovery once stable", () => expect(adapt(56, true)).toBe(false));
