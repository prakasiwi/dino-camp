// Verifies browser playback events and decoded audio. Listening is a separate manual gate.
import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const browser = await (process.env.WEBKIT ? webkit : chromium).launch({
  channel: process.env.CHROME_CHANNEL,
});
try {
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:5173/audio-review");
  const { assets } = JSON.parse(
    readFileSync("public/assets/audio/audio-manifest.json", "utf8"),
  );
  await page.locator("article button").first().waitFor();
  assert.equal(await page.locator("article button").count(), assets.length);
  for (const a of assets) {
    const section = page
      .locator("section")
      .nth(["bgm", "ambient", "sfx"].indexOf(a.category));
    await section
      .getByRole("button", { name: "Play " + a.id + ".ogg", exact: true })
      .click();
    await page
      .locator("output")
      .filter({ hasText: new RegExp(a.id + "[.]ogg · (Playing|Stopped)") })
      .waitFor({ timeout: 7000 });
    const result = await page.evaluate(async (path) => {
      const context = new AudioContext();
      try {
        const wav = await context.decodeAudioData(
          await (await fetch(path.replace(".ogg", ".wav"))).arrayBuffer(),
        );
        const ogg = await context
          .decodeAudioData(await (await fetch(path)).arrayBuffer())
          .catch(() => null);
        return { ogg: ogg?.duration, wav: wav.duration };
      } finally {
        await context.close();
      }
    }, a.path);
    assert(Math.abs(result.wav - a.duration) < 0.1);
    console.log(a.path, result);
    await page.getByRole("button", { name: "Stop All" }).click();
  }
} finally {
  await browser.close();
}
