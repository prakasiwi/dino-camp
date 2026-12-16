import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  register,
  AssetRegistry,
  CharacterExpression,
  rewards,
} from "../../src/game/shared/scene";
it("excludes edge flags and resolves poses and rewards", () => {
  const { assets, library } = JSON.parse(
    readFileSync("public/assets/asset-manifest.json", "utf8"),
  );
  register([...assets, ...library]);
  expect(AssetRegistry.size).toBe(320);
  expect(AssetRegistry.has("props-start")).toBe(false);
  expect(CharacterExpression("rex", "wave")).toBe("rex-wave");
  for (const id of rewards.slice(1)) expect(AssetRegistry.has(id)).toBe(true);
});
