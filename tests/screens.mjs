import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL });
try {
  const out = "docs/design/visual-review/phase-p11";
  await mkdir(out, { recursive: true });
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("request", (req) => {
    if (
      new URL(req.url()).pathname.startsWith("/api/") ||
      new URL(req.url()).hostname.endsWith(".supabase.co")
    )
      errors.push("Unexpected backend call");
  });
  await page.goto("http://127.0.0.1:5173/visual-review");
  const menu = page.getByRole("combobox", { name: "Review screen" });
  await menu.waitFor({ timeout: 10000 });
  const names = await menu.locator("option").allTextContents();
  assert.equal(names.length, 58);
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    for (const name of names) {
      await menu.selectOption({ label: name });
      const slug = name.toLowerCase().replaceAll(" ", "-");
      await page.waitForFunction(
        (s) => document.querySelector(".review-nav")?.dataset.screen === s,
        slug,
      );
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(Array.from(document.images, (img) => img.decode()));
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
      });
      assert.equal(await page.getByText(/Gambar tidak tersedia/).count(), 0);
      assert(
        await page.evaluate(() => {
          const b = document.querySelector(".scene-body") ?? document.body;
          return b.scrollWidth <= b.clientWidth + 1;
        }),
        name + " overflow",
      );
      assert(
        await page.evaluate(() => {
          const bar = document
            .querySelector(".toolbar")
            ?.getBoundingClientRect();
          const body = document
            .querySelector(".stage-scroll")
            ?.getBoundingClientRect();
          return (
            !bar ||
            (!!body &&
              body.top >= bar.bottom - 1 &&
              body.height > 0 &&
              body.bottom <= window.innerHeight + 1)
          );
        }),
        name + " toolbar",
      );
      if (name === "Dropdown Modal") await page.locator(".camp-select").click();
      if (name === "Whispering Cave")
        await page
          .getByRole("button", {
            name: "Tidak ada yang ingin saya bagikan",
            exact: true,
          })
          .click();
      if (
        [
          "Ending Large",
          "Ending Gathering",
          "Persistent Seven",
          "Persistent Pair",
          "Persistent Trio",
        ].includes(name)
      ) {
        const labels = await page
          .locator(".camper b")
          .evaluateAll((nodes) =>
            nodes.map((n) => n.getBoundingClientRect().toJSON()),
          );
        for (const [i, a] of labels.entries())
          for (const b of labels.slice(i + 1))
            assert(
              a.right <= b.left ||
                b.right <= a.left ||
                a.bottom <= b.top ||
                b.bottom <= a.top,
              "overlapping names",
            );
      }
      await page.screenshot({
        path: out + "/" + width + "-" + slug + ".png",
        style: ".review-nav { visibility:hidden!important }",
      });
      if (name === "Dropdown Modal") await page.keyboard.press("Escape");
      if (name === "Retro Journal") {
        await page
          .getByRole("button", { name: "End Adventure", exact: true })
          .click();
        await page.screenshot({
          path: out + "/" + width + "-end-confirmation.png",
        });
        await page.keyboard.press("Escape");
      }
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
