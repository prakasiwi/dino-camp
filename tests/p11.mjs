import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const open = async (slug) => {
    await page.goto("http://127.0.0.1:5173/visual-review#" + slug);
    await page.locator('[data-screen="' + slug + '"]').waitFor();
  };
  const press = async (name) =>
    page.getByRole("button", { name, exact: true }).click();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 740 : 900 });
    await open("camp-lobby");
    await press("Settings");
    const modal = page.locator(".camp-settings[open]");
    await modal.waitFor();
    assert.ok(await modal.evaluate((el) => el.scrollWidth <= el.clientWidth));
    const sliders = modal.getByRole("slider");
    const widths = await sliders.evaluateAll((nodes) =>
      nodes.map((n) => n.getBoundingClientRect().width),
    );
    assert.equal(widths.length, 4);
    assert.equal(new Set(widths).size, 1);
    const pause = modal.getByRole("checkbox").first();
    await pause.check();
    await sliders.first().press("Home");
    assert.equal(await sliders.first().inputValue(), "0");
    await press("Reset Audio to Default");
    assert.ok(await pause.isChecked());
    assert.deepEqual(
      await sliders.evaluateAll((nodes) => nodes.map((n) => n.valueAsNumber)),
      [100, 20, 30, 50],
    );
    await pause.uncheck();
    await press("Close");
    await open("dropdown-modal");
    await page.locator(".camp-select").click();
    await page.locator(".camp-picker[open]").waitFor();
    assert.equal(await page.locator(".camp-picker .hint").count(), 0);
    await page.keyboard.press("Escape");
    await open("dino-arrival");
    assert.equal(await page.locator(".hint-wrap .hint").count(), 0);
    await press("Weather of Our Journey");
    assert.equal(await page.locator(".selection .hint").count(), 6);
    await open("volcano-valley");
    const info = page.locator(".hint-wrap .hint").first();
    await info.scrollIntoViewIfNeeded();
    const inset = await info.evaluate((el) => {
      const icon = el.querySelector("svg").getBoundingClientRect();
      const wrap = el.closest(".hint-wrap").getBoundingClientRect();
      return [icon.top - wrap.top, wrap.right - icon.right];
    });
    assert.ok(inset.every((v) => v >= 9 && v <= 14));
    await info.focus();
    await page.getByRole("tooltip").waitFor();
    await page.keyboard.press("Escape");
    for (const [slug, count] of [
      ["pair", 2],
      ["trio", 3],
      ["seven", 7],
    ]) {
      await open("persistent-" + slug);
      await page.locator(".camper .nameplate").first().waitFor();
      assert.equal(await page.locator(".camper .nameplate").count(), count);
    }
  }
} finally {
  await browser.close();
}
