import { chromium } from "playwright";
import sharp from "sharp";
import { readFile, writeFile, stat } from "node:fs/promises";
import { resolve, sep } from "node:path";
import assert from "node:assert/strict";
const dir = "docs/design/visual-review/phase-01-local/";
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL });
try {
  const page = await browser.newPage({
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  // Serve the actual local build through Playwright without an HTTP server.
  await page.route("**/*", async (route) => {
    const u = new URL(route.request().url());
    const file = resolve(
      "dist",
      "." + (u.pathname === "/" ? "/index.html" : u.pathname),
    );
    if (
      u.hostname !== "dino.test" ||
      !file.startsWith(resolve("dist") + sep) ||
      !(await stat(file).catch(() => null))?.isFile()
    )
      return route.abort();
    await route.fulfill({ path: file });
  });
  await page.goto("http://dino.test/");
  const start = page.getByRole("button", { name: "Start Adventure" });
  await start.waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator("[data-character]").count(), 6);
  assert.equal(await page.locator("main").getAttribute("data-motion"), "off");
  for (const [width, height, name] of [
    [1440, 900, "desktop"],
    [3840, 2160, "4k"],
    [1366, 768, "laptop"],
    [820, 960, "tablet"],
    [390, 844, "mobile"],
    [1092, 960, "panel"],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(300);
    assert(
      await page
        .locator("img")
        .evaluateAll((nodes) =>
          nodes.every((n) => n.complete && n.naturalWidth > 0),
        ),
    );
    for (const el of await page.locator(".actor,.logo,.start,.welcome").all()) {
      const r = await el.boundingBox();
      assert(
        r &&
          r.x >= -0.1 &&
          r.y >= -0.1 &&
          r.x + r.width <= width + 0.1 &&
          r.y + r.height <= height + 0.1,
      );
    }
    await page.screenshot({ path: dir + "browser-" + name + ".png" });
  }
  const master = await sharp(
    dir + "../phase-01-image-based/sources/landing.png",
  )
    .resize(1092)
    .png()
    .toBuffer();
  await sharp({
    create: { width: 2184, height: 960, channels: 3, background: "white" },
  })
    .composite([
      { input: master, left: 0, top: 0 },
      { input: dir + "browser-panel.png", left: 1092, top: 0 },
    ])
    .png()
    .toFile(dir + "browser-comparison.png");
  await page.getByRole("button", { name: "Rex" }).press("Enter");
  assert.equal(await page.locator("[data-jump=true]").count(), 0);
  await page.getByRole("button", { name: "Settings" }).press("Enter");
  await page.getByRole("dialog").waitFor();
  await page.getByRole("button", { name: "Graphics" }).click();
  await page.getByRole("option", { name: "High" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await page.getByRole("button", { name: "Sound" }).press("Space");
  await page.getByRole("button", { name: "Sound" }).press("Space");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForSelector("main[data-motion=on]");
  for (const el of await page.locator(".actor").all()) {
    await el.press("Enter");
    await el.evaluate(
      (node) =>
        new Promise((ok, fail) => {
          if (node.dataset.jump === "true") return ok();
          const observer = new MutationObserver(() => {
            if (node.dataset.jump === "true") {
              observer.disconnect();
              ok();
            }
          });
          observer.observe(node, { attributes: true });
          setTimeout(fail, 1000);
        }),
    );
  }
  await page.waitForSelector("[data-closed=true]", { timeout: 5500 });
  await page.setViewportSize({ width: 1440, height: 900 });
  const stats = await page.evaluate(
    () =>
      new Promise((done) => {
        const times = [];
        let last = 0,
          first = 0;
        function sample(t) {
          if (last) times.push(t - last);
          else first = t;
          last = t;
          if (t - first < 10000) requestAnimationFrame(sample);
          else
            done({
              fps: (times.length * 1000) / (t - first),
              p95: times.sort((a, b) => a - b)[Math.floor(times.length * 0.95)],
            });
        }
        requestAnimationFrame(sample);
      }),
  );
  await writeFile(
    dir + "browser.json",
    JSON.stringify(
      {
        stats,
        errors,
        version: browser.version(),
        viewport: [1440, 900],
        quality: "High",
      },
      null,
      2,
    ),
  );
  await start.press("Enter");
  await page.getByLabel("Room code").waitFor();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
