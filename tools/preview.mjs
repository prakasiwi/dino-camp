import sharp from "sharp";
import { readFile } from "node:fs/promises";
import ts from "typescript";
const layout = await readFile("src/game/scenes/layout.ts", "utf8");
const { position } = await import(
  "data:text/javascript;base64," +
    Buffer.from(
      ts.transpile(layout, {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
      }),
    ).toString("base64")
);
const { assets } = JSON.parse(
  await readFile("public/assets/asset-manifest.json", "utf8"),
);
const dir = "docs/design/visual-review/phase-01-local/";
async function layers(w, h) {
  const frames = [];
  for (const a of assets) {
    if (a.id === "rex-blink") continue;
    const r = position(a, w, h);
    const width = Math.round(r.width),
      height = Math.round(r.height),
      x = Math.round(r.left),
      y = Math.round(r.top);
    if (x >= w || y >= h || x + width <= 0 || y + height <= 0) continue;
    const crops = await sharp("public" + a.path)
      .resize(width, height, { fit: "fill" })
      .png()
      .toBuffer();
    const input = await sharp(crops)
      .extract({
        left: Math.max(-x, 0),
        top: Math.max(-y, 0),
        width: Math.min(x + width, w) - Math.max(0, x),
        height: Math.min(y + height, h) - Math.max(0, y),
      })
      .png()
      .toBuffer();
    let closed;
    if (a.id === "rex") {
      const eye = assets.find((o) => o.id === "rex-blink");
      const pose = await sharp("public" + a.path)
        .composite([
          {
            input: "public" + eye.path,
            left: eye.position[0],
            top: eye.position[1],
          },
        ])
        .png()
        .toBuffer();
      closed = await sharp(pose)
        .resize(width, height, { fit: "fill" })
        .png()
        .toBuffer();
    }
    frames.push({
      closed,
      id: a.id,
      input,
      left: Math.max(x, 0),
      top: Math.max(y, 0),
      actor: a.category === "characters",
      duration: a.animation.duration,
    });
  }
  return frames;
}
async function stack(w, h, layers, t = 0) {
  const frame = layers.map((a, i) => {
    let { input, left, top } = a;
    if (t > 0) {
      if (a.closed && t > 1.2 && t < 1.38) input = a.closed;
      if (a.actor)
        top -= Math.round(
          (a.id === "ptero" ? 4 : 1.2) * Math.sin(t * 2 + i) +
            Math.max(0, 1 - Math.abs(t - 2.4) / 0.24) * 8,
        );
      if (a.id === "clouds") left += Math.round(t * 2);
      if (a.id === "leaves") left += Math.round(1.4 * Math.sin(t * 2));
      if (a.id === "waterfall") top += Math.round((t * 6) % 4);
    }
    return { input, left, top };
  });
  return sharp({
    create: { width: w, height: h, channels: 3, background: "#99ccff" },
  }).composite(frame);
}
for (const [width, height, name] of [
  [1092, 960, "layers"],
  [1440, 900, "layers-wide"],

  [390, 844, "layers-phone"],
  [820, 960, "layers-tablet"],
]) {
  const composite = await stack(width, height, await layers(width, height));
  await composite.png().toFile(dir + name + ".png");
}
const original = await sharp("public/references/master-design.webp")
  .extract({ left: 0, top: 0, width: 546, height: 480 })
  .resize(1092)
  .toBuffer();
await sharp({
  create: { width: 2184, height: 960, channels: 3, background: "white" },
})
  .composite([
    { input: original, left: 0, top: 0 },
    { input: dir + "layers.png", left: 1092, top: 0 },
  ])
  .png()
  .toFile(dir + "layers-comparison.png");
if (process.argv.includes("--gif")) {
  const width = 640,
    height = 400,
    items = await layers(width, height),
    frames = [];
  for (let i = 0; i < 48; i++)
    frames.push(
      await (await stack(width, height, items, i / 12)).raw().toBuffer(),
    );
  await sharp(Buffer.concat(frames), {
    raw: { width, height: height * 48, channels: 4, pageHeight: height },
  })
    .gif({ loop: 0, delay: 83 })
    .toFile(dir + "motion-study.gif");
}
