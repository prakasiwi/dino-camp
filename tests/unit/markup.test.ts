import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { Landing } from "../../src/game/scenes/Landing";
it("renders six named character buttons, original CTA, sound and settings without a background screenshot", () => {
  const { assets } = JSON.parse(
    readFileSync("public/assets/asset-manifest.json", "utf8"),
  );
  const html = renderToStaticMarkup(createElement(Landing, { assets }));
  expect(html.match(/<button[^>]*data-character=/g)).toHaveLength(6);
  for (const name of [
    "Start Adventure",
    "Rex",
    "Brachio",
    "Baby Dino",
    "Ptero",
    "Trico",
    "Stego",
    "Settings",
    "Sound",
    "Close",
  ])
    expect(html).toContain('aria-label="' + name + '"');
  expect(html).toContain('aria-haspopup="dialog"');
  expect(html).not.toContain("master-design.webp");
});
