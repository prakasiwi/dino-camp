import { createHash } from "node:crypto";
import sharp from "sharp";
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { position, type Asset } from "../../src/game/scenes/layout";
const {
  assets,
}: {
  assets: (Asset & { width: number; height: number; transparency: boolean })[];
} = JSON.parse(readFileSync("public/assets/asset-manifest.json", "utf8"));
const actors = assets.filter(
  (a) => a.category === "characters" && a.id !== "rex-blink",
);
it("loads all layers and verifies real transparent pixels", async () => {
  expect(actors).toHaveLength(6);
  expect(new Set(assets.map((a) => a.id)).size).toBe(assets.length);
  for (const a of assets) {
    const { data, info } = await sharp("public" + a.path)
      .raw()
      .toBuffer({ resolveWithObject: true });
    expect([info.width, info.height]).toEqual([a.width, a.height]);
    if (a.transparency || actors.includes(a)) {
      expect(info.channels).toBe(4);
      let opaque = 0,
        clear = 0;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] < 5) clear++;
        if (data[i] > 245) opaque++;
      }
      expect(clear, a.id).toBeGreaterThan(0);
      expect(opaque, a.id).toBeGreaterThan(0);
    }
  }
});
it("places the blink within the head", () => {
  const eye = assets.find((a) => a.id === "rex-blink")!,
    rex = actors.find((a) => a.id === "rex")!;
  expect(eye.position[0] + eye.width).toBeLessThan(rex.width);
  expect(eye.position[1] + eye.height).toBeLessThan(rex.height / 3);
});
it("checks all published images against the manifest", () => {
  const { assets, library } = JSON.parse(
    readFileSync("public/assets/asset-manifest.json", "utf8"),
  );
  const hashes = new Set();
  for (const a of [...assets, ...library]) {
    const digest = createHash("sha256")
      .update(readFileSync("public" + a.path))
      .digest("hex");
    expect(digest, a.id).toBe(a.sha256);
    hashes.add(digest);
  }
  expect(hashes.size).toBe(assets.length + library.length);
});
describe.each([
  [320, 568],
  [390, 844],
  [768, 1024],
  [820, 960],
  [1092, 960],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [2560, 1080],
  [3840, 2160],
  [844, 390],
])("%i x %i", (w, h) => {
  it("contains all six actors and UI at original aspect ratio", () => {
    for (const a of assets.filter(
      (a) => a.category === "characters" || a.category === "ui",
    )) {
      const r = position(a, w, h);
      expect(r.width / r.height).toBeCloseTo(a.size[0] / a.size[1]);
      expect(Math.min(r.left, r.top), a.id).toBeGreaterThanOrEqual(0);
      expect(r.top + r.height, a.id).toBeLessThanOrEqual(h);
      expect(r.left + r.width, a.id).toBeLessThanOrEqual(w);
      if (a.id === "start") expect(r.height).toBeGreaterThanOrEqual(43.99);
    }
  });
});
