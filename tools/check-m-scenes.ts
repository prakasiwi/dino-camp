// Static asset inspection sheets, not screenshots. Run via vite-node.
import sharp from "sharp";
import { readFileSync } from "node:fs";
import {
  register,
  CharacterExpression,
  AssetRegistry,
} from "../src/game/shared/scene";
import { geometry } from "../src/game/characters/SceneDino";
import { pins, trails, mapWidth } from "../src/features/Adventure";
import { measurements } from "../src/game/characters/measurements";
import { dinos } from "../src/schemas/game";
const { assets, library } = JSON.parse(
  readFileSync("public/assets/asset-manifest.json", "utf8"),
);
register([...assets, ...library]);
const file = (id: string) => "public" + AssetRegistry.get(id)!.path;
const folder = "docs/design/phase-m/";
const map = await sharp(file("map-scene")).resize(540, 304).png().toBuffer();
async function sprite(
  id: string,
  scene: "map" | "campfire",
  x: number,
  y: number,
  after: boolean,
  dir = 1,
) {
  const asset = CharacterExpression(id, scene === "map" ? "" : "sit"),
    g = geometry(id, asset, scene);
  const [w, h] = measurements[asset];
  const size = scene === "map" ? mapWidth : 88;
  const scale = after
    ? (size * g.width) / w
    : scene === "map"
      ? (540 * 0.037) / Math.max(w, h)
      : Math.min(72 / w, 78 / h);
  const left = after ? x + (g.x - 0.5) * size : x - (w * scale) / 2;
  const top = after
    ? y + (g.y - 1) * size
    : y - h * scale - (scene === "map" ? 0 : (78 - h * scale) / 2);
  const input = await sharp(file(asset))
    .resize(Math.round(w * scale))
    .flop(after && scene === "map" && dir < 0 !== g.left)
    .png()
    .toBuffer();
  return { input, left: Math.round(left), top: Math.round(top) };
}
const tiles: sharp.OverlayOptions[] = [];
const before = [
  [159, 111],
  [335, 111],
  [203, 157],
  [303, 178],
  [177, 222],
  [215, 242],
  [399, 205],
];
for (const [i, id] of dinos.entries())
  for (const [j, path] of trails.entries()) {
    const [x, y] = path.at(-1)!;
    const pin = Buffer.from(
      '<svg width="14" height="14"><circle cx="7" cy="7" r="6" fill="#be4210" stroke="white"/></svg>',
    );
    const frame = await sharp(map)
      .composite([
        ...pins.map(([a, b]) => ({ input: pin, left: a - 7, top: b - 7 })),
        await sprite(id, "map", x, y, true, x - path[0][0]),
      ])
      .png()
      .toBuffer();
    const input = await sharp(frame)
      .extract({ left: x - 88, top: y - 81, width: 176, height: 124 })
      .png()
      .toBuffer();
    tiles.push({ input, left: 178 * j, top: 126 * i });
  }
await sharp({
  create: { width: 1246, height: 756, channels: 3, background: "#502e18" },
})
  .composite(tiles)
  .png()
  .toFile(folder + "destinations.png");
const compare: sharp.OverlayOptions[] = [];
for (const [i, after] of [false, true].entries()) {
  const [x, y] = after ? trails[6].at(-1)! : before[6];
  const input = await sharp(map)
    .composite([await sprite("ptero", "map", x, y, after)])
    .png()
    .toBuffer();
  compare.push({ input, left: i * 540, top: 0 });
  for (const [j, id] of dinos.entries())
    compare.push(
      await sprite(id, "campfire", 540 * i + 45 + 90 * j, 408, after),
    );
}
await sharp({
  create: { width: 1080, height: 426, channels: 3, background: "#ffdfad" },
})
  .composite(compare)
  .png()
  .toFile(folder + "comparison.png");
