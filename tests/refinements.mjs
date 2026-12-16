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
  await open("camp-master-login");
  const password = page.locator('[name="password"]');
  await password.fill("synthetic");
  await press("Show password");
  assert.equal(await password.getAttribute("type"), "text");
  await press("Hide password");
  assert.equal(await password.inputValue(), "synthetic");
  for (const size of ["short", "long"]) {
    await open("announcement-" + size);
    await page.locator(".camp-notice").waitFor();
    if (size === "short") await press("Dismiss announcement");
    await page
      .locator(".camp-notice")
      .waitFor({ state: "hidden", timeout: 6000 });
  }
  await open("dropdown-modal");
  await page.locator(".camp-select").click();
  const close = page.getByRole("button", { name: "Close", exact: true });
  const bounds = await close.boundingBox(),
    svg = await close.locator("svg").boundingBox();
  assert.equal(bounds.width, bounds.height);
  for (const [axis, size] of [
    ["x", "width"],
    ["y", "height"],
  ])
    assert(
      Math.abs(bounds[axis] + bounds[size] / 2 - svg[axis] - svg[size] / 2) < 1,
    );
  await page.keyboard.press("Escape");
  await page.locator(".camp-picker").waitFor({ state: "hidden" });
  assert(
    await page
      .locator(".camp-select")
      .evaluate((e) => e === document.activeElement),
  );
  await open("rainy-saved");
  assert.equal(await page.locator(".forecast").count(), 1);
  await open("long-overview");
  await buttonAtBottom();
  async function buttonAtBottom() {
    const button = page.getByRole("button", { name: "Finish Stage" });
    await button.scrollIntoViewIfNeeded();
    const b = await button.boundingBox(),
      card = await page.locator(".response-card").last().boundingBox();
    assert(b.y > card.y + card.height && b.y + b.height <= 844);
  }
  await open("retro-journal");
  await press("End Adventure");
  await page.getByRole("dialog", { name: "Akhiri Petualangan?" }).waitFor();
  await press("Kembali");
  await open("camp-lobby");
  for (const reaction of ["Wave", "Wave", "Jump", "Laugh", "Happy"]) {
    await press(reaction);
    await page.waitForFunction(
      () =>
        document.querySelectorAll(".party .scene-dino")[2]?.dataset.move ===
        "cheer",
    );
    await page.waitForFunction(
      () =>
        document.querySelectorAll(".party .scene-dino")[2]?.dataset.move ===
        "walk",
    );
  }
  await open("whispering-cave");
  await press("Info My Team");
  await page.getByRole("tooltip").waitFor();
  assert.equal(await page.locator(".chapter textarea").count(), 0);
  await page.keyboard.press("Escape");
  await page.getByRole("tooltip").waitFor({ state: "hidden" });
  await press("My Team");
  assert(await page.getByRole("radio", { name: /Riri/ }).isChecked());
  await press("Back");
  assert.equal(await page.getByText(/My Team · Draft/).count(), 0);
  await press("Info My Team");
  await page.getByRole("tooltip").waitFor();
  assert.equal(await page.locator(".chapter textarea").count(), 0);
  await page.keyboard.press("Escape");
  await page.getByRole("tooltip").waitFor({ state: "hidden" });
  await press("My Team");
  await page.locator("textarea").fill("Sample");
  await page.getByLabel("Anonymously").check();
  await press("Back");
  assert(await page.getByRole("button", { name: "Finish Stage" }).isDisabled());
  await press("Edit My Team");
  assert(await page.getByLabel("Anonymously").isChecked());
  await page.locator("textarea").fill("");
  await press("Back");
  assert.equal(await page.getByText(/My Team · Draft/).count(), 0);
  await press("Tidak ada yang ingin saya bagikan");
  assert.equal(await page.getByText("Bagikan sebagai?").count(), 0);
  await press("Konfirmasi");
  await press("Finish Stage");
  await page.getByText(/Finished ·/).waitFor();
  await press("Map");
  await page.locator(".island").waitFor();
  await press("My Journal");
  await page
    .getByRole("heading", { name: "My Journal", exact: true })
    .waitFor();
  await press("Back to Camp");
  await page.getByText(/Finished ·/).waitFor();
  await open("crossing-the-river");
  await press("My Wish for 2027");
  await page.locator("textarea").fill("Synthetic");
  await press("Save");
  await press("Finish Stage");
  await page.waitForFunction(() => {
    const d = document.querySelector(".walker").getBoundingClientRect();
    const b = document.querySelector(".crossing").getBoundingClientRect();
    return (
      (d.x + d.width / 2 - b.x) / b.width > 0.875 &&
      Math.abs((d.bottom - b.y) / b.height - 0.57) < 0.025
    );
  });
  await open("volcano-valley");
  await press("Deadline");
  await page.locator("textarea").first().fill("Synthetic");
  await press("Back");
  await press("Edit Deadline");
  await press("Save");
  await press("Finish Stage");
  await page.getByText(/Finished ·/).waitFor();
} finally {
  await browser.close();
}
