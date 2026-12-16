import sharp from "sharp";
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { groups, regions, characters } from "./asset-regions.mjs";
import assert from "node:assert/strict";
const dir = "docs/design/visual-review/phase-01-local/",
  root = "public/assets/",
  source = "dino-assets/";
await mkdir(dir, { recursive: true });
const hash = (b) => createHash("sha256").update(b).digest("hex");
const read = async (p) => JSON.parse(await readFile(p, "utf8"));
const sheets = await read(source + "asset-manifest.json");
const files = [];
async function scan(folder) {
  for (const f of await readdir(source + folder, { withFileTypes: true })) {
    if (f.name === ".DS_Store") continue;
    const path = join(folder, f.name);
    if (f.isDirectory()) await scan(path);
    else if (f.isFile()) {
      const b = await readFile(source + path);
      files.push({ path, bytes: b.length, sha256: hash(b) });
    }
  }
}
await scan("");
assert.equal(
  files.filter((f) => f.path.endsWith(".png")).length,
  sheets.length,
  "Source manifest needs review",
);
assert.equal(groups.length, sheets.length);
const library = [],
  assets = [],
  dedup = new Map(),
  overview = [];
// Label connected regions. Assign intersecting bounding boxes by component, keeping faint edge pixels.
function label(data, w, h, threshold) {
  const tags = new Int32Array(w * h),
    queue = new Uint32Array(w * h),
    parts = [];
  for (let k = 0; k < w * h; k++) {
    if (tags[k] || data[k * 4 + 3] < threshold) continue;
    const id = parts.length + 1;
    let n = 1,
      j = 0,
      x1 = w,
      y1 = h,
      x2 = 0,
      y2 = 0;
    tags[k] = id;
    queue[0] = k;
    while (j < n) {
      const z = queue[j++],
        x = z % w,
        y = Math.floor(z / w);
      x1 = Math.min(x1, x);
      x2 = Math.max(x2, x);
      y1 = Math.min(y1, y);
      y2 = Math.max(y2, y);
      for (const step of [-1, 1, -w, w - 1, w + 1, w, -w - 1, -w + 1]) {
        const p = z + step;
        if (!tags[p] && data[p * 4 + 3] >= threshold) {
          tags[p] = id;
          queue[n++] = p;
        }
      }
    }
    parts.push({ id, n, x1, x2, y1, y2 });
  }
  return { tags, parts: parts.filter((p) => p.n >= 25) };
}
const poses = [2, 3, 4, 5, 6, 9];
function segment(image, i, name, bounds, mode) {
  const { data, w, h, parts, tags } = image;
  let [l, t, r, b] = bounds.map((n) => Math.round((n * w) / 362));
  r = Math.min(w, r);
  b = Math.min(h, b);
  const main = mode === "main";
  let keep = [];
  if (mode === "panel") {
    // Avoid rounded white gutters in the environment collages.
    l += 13;
    r -= 13;
    t += 13;
    b -= 13;
  } else if (main) {
    const best = parts
      .filter(
        (o) =>
          (o.x1 + o.x2) / 2 >= l &&
          (o.x1 + o.x2) / 2 < r &&
          (o.y1 + o.y2) / 2 >= t &&
          (o.y1 + o.y2) / 2 < b,
      )
      .sort((a, b) => b.n - a.n)[0];
    assert(best, "missing " + i + " " + name);
    keep = [best.id];
    l = Math.max(0, best.x1 - 5);
    r = Math.min(w, best.x2 + 6);
    t = Math.max(0, best.y1 - 5);
    b = Math.min(h, best.y2 + 6);
  } else {
    keep = parts
      .filter(
        (o) =>
          o.x2 >= l &&
          o.y2 >= t &&
          o.x1 < r &&
          o.y1 < b &&
          (((o.x1 + o.x2) / 2 >= l &&
            (o.x1 + o.x2) / 2 < r &&
            (o.y1 + o.y2) / 2 >= t &&
            (o.y1 + o.y2) / 2 < b) ||
            o.x2 - o.x1 > 1.25 * (r - l) ||
            o.y2 - o.y1 > 1.25 * (b - t)),
      )
      .map((o) => o.id);
  }
  let x1 = w,
    x2 = 0,
    y1 = h,
    y2 = 0,
    edge = 0;
  if (mode === "cell" && i !== 17 && keep.length) {
    const include = parts.filter((o) => keep.includes(o.id));
    const valid = include.filter(
      (o) =>
        o.n > 70 &&
        o.x2 - o.x1 < 1.19 * (r - l) &&
        o.y2 - o.y1 < 1.19 * (b - t) &&
        (o.x1 + o.x2) / 2 >= l &&
        (o.x1 + o.x2) / 2 < r &&
        (o.y1 + o.y2) / 2 >= t &&
        (o.y1 + o.y2) / 2 < b,
    );
    if (valid.length && valid.some((o) => o.n > (r - l) * (b - t) * 0.07)) {
      keep = valid.map((o) => o.id);
      l = Math.max(0, Math.min(...valid.map((o) => o.x1)) - 5);
      r = Math.min(w, Math.max(...valid.map((o) => o.x2)) + 6);
      t = Math.max(0, Math.min(...valid.map((o) => o.y1)) - 5);
      b = Math.min(h, Math.max(...valid.map((o) => o.y2)) + 6);
    }
  }
  const imageWidth = r - l;
  const bits = Buffer.alloc(imageWidth * (b - t) * 4);
  for (let y = t; y < b; y++)
    for (let x = l; x < r; x++) {
      const p = y * w + x,
        a = data[p * 4 + 3];
      if (!a) continue;
      if (tags) {
        if (tags[p] && !keep.includes(tags[p])) continue;
        if (!tags[p]) {
          let near = false;
          for (let v = -4; v <= 4 && !near; v++)
            for (let u = -4; u <= 4; u++)
              if (keep.includes(tags[p + v * w + u])) {
                near = true;
                break;
              }
          if (!near) continue;
        }
        if (a >= 175 && (x === l || x === r - 1 || y === t || y === b - 1))
          edge++;
      }
      data.copy(bits, ((y - t) * imageWidth + x - l) * 4, p * 4, p * 4 + 4);
      x1 = Math.min(x1, x);
      x2 = Math.max(x2, x);
      y1 = Math.min(y1, y);
      y2 = Math.max(y2, y);
    }
  if (x1 > x2) throw Error("Empty " + i + name);
  const width = x2 - x1 + 1,
    height = y2 - y1 + 1;
  return {
    img: sharp(bits, {
      raw: { width: imageWidth, height: b - t, channels: 4 },
    }).extract({ left: x1 - l, top: y1 - t, width, height }),
    crop: [x1, y1, width, height],
    edge,
  };
}
for (const [i, f] of sheets.entries()) {
  const file = files.find((a) => a.path === f.path);
  const input = await readFile(source + f.path),
    m = await sharp(input).metadata();
  assert(m.width === f.width && m.height === f.height);
  Object.assign(file, {
    index: i,
    group: groups[i],
    width: m.width,
    height: m.height,
    alpha: m.hasAlpha,
  });
  const id = groups[i];
  overview.push({
    input: await sharp(input)
      .resize(320, 240, { fit: "contain", background: "#526078" })
      .flatten({ background: "#526078" })
      .png()
      .toBuffer(),
    left: (i % 4) * 324,
    top: Math.floor(i / 4) * 244,
  });
  const data = await sharp(input).ensureAlpha().raw().toBuffer();
  const image = {
    data,
    w: m.width,
    h: m.height,
    ...(m.hasAlpha
      ? label(data, m.width, m.height, i === 17 ? 240 : i === 3 ? 150 : 24)
      : {}),
  };
  const sections = regions.filter((a) => a[0] === i);
  if (!sections.length) sections.push([i, "scene", null, "whole"]);
  for (const [, name, rect, mode] of sections) {
    const { img, crop, edge } = rect
      ? segment(image, i, name, rect, mode)
      : { img: null, crop: [0, 0, m.width, m.height], edge: 0 };
    const category =
      poses.includes(i) || [10, 13, 17].includes(i)
        ? "characters"
        : m.hasAlpha
          ? "ui"
          : "environments";
    const key = id + "-" + name;
    assert(!library.some((item) => item.id === key), "Duplicate asset " + key);
    const bytes = img
      ? await (m.hasAlpha ? img : img.removeAlpha()).png().toBuffer()
      : input;
    const sha = hash(bytes);
    let path = category + "/" + id + "/" + name + ".png";
    if (i === 10) path = "characters/" + name + "/landing.png";
    if (i === 16) path = "ui/landing/" + name + ".png";
    if (!dedup.has(sha)) {
      await mkdir(dirname(root + path), { recursive: true });
      await writeFile(root + path, bytes);
      dedup.set(sha, path);
    } else path = dedup.get(sha);
    const entry = {
      id: key,
      path: "/assets/" + path,
      category,
      source: source + f.path,
      crop,
      width: crop[2],
      height: crop[3],
      transparency: m.hasAlpha,
      method:
        mode === "whole"
          ? "direct-copy"
          : mode === "panel"
            ? "original-crop"
            : "alpha-isolation",
      sha256: sha,
      bytes: bytes.length,
      approval: "pending",
      review: edge > 6 || i === 17 ? "check-edge" : "candidate",
      edge,
    };
    library.push(entry);
  }
}
await sharp({
  create: { width: 1296, height: 1708, channels: 3, background: "#fff" },
})
  .composite(overview)
  .png()
  .toFile(dir + "overview.png");
const layout = (
  id,
  key,
  x,
  y,
  w,
  z,
  type = "",
  duration = 0,
  anchor = [0.5, 1],
) => {
  const entry = library.find((o) => o.id === key);
  assert(entry, key);
  const h = (w * entry.height) / entry.width;
  assets.push({
    ...entry,
    id,
    assetId: key,
    layer: z,
    anchor,
    position: [x, y],
    size: [w, h],
    scale: w / entry.width,
    animation: { type, duration },
  });
};
layout("background", "paradise-scene", 0, 0, 1672, 0, "landscape");
layout("logo", "landing-ui-logo", 330, 19, 553, 42, "settle", 0, [0.5, 0.5]);
const old = await read(
  "prototypes/image-based-v1/public/assets/asset-manifest.json",
);
const welcome = old.assets.find((a) => a.id === "welcome");
// Retain the master greeting. Improve legibility over the local forest with an alpha outline.
const text = await readFile("prototypes/image-based-v1/public" + welcome.path);
const { width, height } = welcome;
const coverage = await sharp(text).extractChannel(3).raw().toBuffer();
const grow = Buffer.alloc(width * height);
for (let i = 0; i < coverage.length; i++)
  if (coverage[i] > 96) {
    for (let v = -4; v <= 4; v++)
      for (let u = -4; u <= 4; u++)
        if (u * u + v * v <= 16) grow[i + v * width + u] = 255;
  }
const alpha = await sharp(grow, { raw: { width, height, channels: 1 } })
  .blur(1.3)
  .greyscale()
  .raw()
  .toBuffer();
const ink = await sharp({
  create: { width, height, channels: 3, background: "#fff8df" },
})
  .joinChannel(alpha, { raw: { width, height, channels: 1 } })
  .png()
  .toBuffer();
const outlined = await sharp(ink)
  .composite([{ input: text }])
  .png()
  .toBuffer();
await mkdir(dirname("public" + welcome.path), { recursive: true });
await writeFile("public" + welcome.path, outlined);
assets.push({
  ...welcome,
  source: "public/references/master-design.webp",
  sha256: hash(outlined),
  bytes: outlined.length,
  processing: "master lettering and outline from its alpha",
});
const placement = {
  brachio: [-5, 252, 441, 50],
  stego: [681, 500, 322, 51],
  ptero: [780, 340, 307, 53],
  "baby-dino": [489, 574, 221, 54],
  rex: [195, 505, 304, 56],
  trico: [796, 613, 279, 57],
};
for (const [k, id] of characters.entries()) {
  const key = id === "stego" ? "stego-laugh" : "stickers-" + id;
  layout(
    id,
    key,
    ...placement[id],
    id === "ptero" ? "glide" : "breathe",
    3.5 + k * 0.19,
  );
}
// Only borrow the closed eye of the same Rex, leaving its silhouette and pose unchanged.
const laugh = library.find((v) => v.id === "rex-laugh");
const face = await sharp("public" + laugh.path)
  .extract({ left: 59, top: 33, width: 84, height: 68 })
  .resize(94)
  .raw()
  .toBuffer({ resolveWithObject: true });
for (let y = 0; y < face.info.height; y++)
  for (let x = 0; x < 94; x++) {
    const d = Math.hypot((x - 44) / 45, (y - 39) / 39);
    face.data[(y * 94 + x) * 4 + 3] *= Math.max(0, Math.min(1, (1 - d) * 3.9));
  }
const eye = await sharp(face.data, { raw: face.info }).png().toBuffer();
const eyePath = "/assets/characters/rex/eyelid.png";
await mkdir(dirname("public" + eyePath), { recursive: true });
await writeFile("public" + eyePath, eye);
assets.push({
  id: "rex-blink",
  path: eyePath,
  category: "effects",
  source: laugh.source,
  crop: [laugh.crop[0] + 59, laugh.crop[1] + 33, 84, 68],
  width: 94,
  height: face.info.height,
  transparency: true,
  layer: 56,
  position: [166, 35],
  anchor: [0, 0],
  size: [94, face.info.height],
  scale: 1,
  method: "alpha-isolation",
  animation: { type: "eyelid", closedMs: 145, parent: "rex" },
  sha256: hash(eye),
  bytes: eye.length,
  approval: "pending",
});
layout("start", "landing-ui-start", 360, 819, 455, 92, "press", 0, [0.5, 0.5]);
layout("sound", "landing-ui-sound", 0, 0, 48, 100, "control");
layout("settings", "landing-ui-settings", 0, 0, 48, 100, "control");
const manifest = {
  source: "dino-assets",
  units:
    "1092 x 960 design pixels. Environment uses native cover, controls in top right. Crop is in original sheet pixels.",
  assets: assets.sort((a, b) => a.layer - b.layer),
  library: library.filter((a) => !assets.some((v) => v.assetId === a.id)),
};
await writeFile(
  root + "asset-manifest.json",
  JSON.stringify(manifest, null, 2) + "\n",
);
await writeFile(dir + "inventory.json", JSON.stringify(files, null, 2) + "\n");
console.log(
  files.length,
  "files",
  library.length,
  "regions",
  dedup.size,
  "unique",
  assets.map((a) => [a.id, a.width, a.height, a.review]),
);
