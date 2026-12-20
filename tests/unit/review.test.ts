import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { Screen } from "../../src/review/VisualReview";
import { screens, slug, sandbox, fixture } from "../../src/review/fixtures";
import { register } from "../../src/game/shared/scene";
import { shelf } from "../../src/features/Journal";

it("renders all visual review screens without browser storage or backend access", () => {
  const { assets, library } = JSON.parse(
    readFileSync("public/assets/asset-manifest.json", "utf8"),
  );
  register([...assets, ...library]);
  const deny = vi.fn(() => {
    throw Error("unexpected external dependency");
  });
  vi.stubGlobal("location", { origin: "http://example.invalid" });
  vi.stubGlobal("fetch", deny);
  vi.stubGlobal("WebSocket", deny);
  vi.stubGlobal("localStorage", {
    getItem: deny,
    setItem: deny,
    removeItem: deny,
  });
  try {
    expect(new Set(screens.map(slug)).size).toBe(58);
    const html = Object.fromEntries(
      screens.map((name) => {
        const content = renderToStaticMarkup(
          createElement(Screen, { name, assets, go: deny }),
        );
        expect(content, name).toContain("<main");
        expect(content, name).not.toContain("Gambar tidak tersedia");
        return [name, content];
      }),
    );
    expect(html["Welcome Back"]).toContain("Continue Adventure");
    expect(html["Reserved Wishes"]).toContain("Akan dibuka saat End Adventure.");
    expect(html["Mixed River"]).toContain("Pair testing bersama tim.");
    expect(Object.values(html).join("")).not.toMatch(
      /Clear local data|Info Weather of Our Journey/i,
    );
    for (const [name, n] of [
      ["Persistent Pair", 2],
      ["Persistent Trio", 3],
      ["Persistent Seven", 7],
    ] as const) {
      expect(html[name].match(/class="nameplate"/g)).toHaveLength(n);
      expect(html[name]).toContain('class="fire-layer"');
      expect(html[name]).not.toContain("/props/fire.png");
    }
    expect(html["Whispering Cave"]).toContain("Info My Team");
    expect(html["Camp Lobby"]).toContain("Reset Audio to Default");
    expect(html["Camp Lobby"].match(/type="range"/g)).toHaveLength(4);
    for (const [key, label] of Object.entries({
      "Landing Page": "Start Adventure",
      "Join Camp": "Room code",
      "Choose Your Dino": "Nickname",
      "Camp Lobby": "Ready",
      "Adventure Map": "Our Adventure Map",
      "My Journal": "Pair testing",
      "Ending Named": "Semoga kita terus belajar bersama.",
      "Ending Anonymous": "Lebih banyak kesempatan",
      "Ending Empty": "Our Little Journey",
      "Closing Screen": "Thank You for the Adventure!",
      "Camp Master Login": "Password",
      "Camp Management": "Your Camps",
      "Camp Control Room": "Next Stage",
      "Camp Archive": "Allow recap access",
      "Campfire Journal": "Our 2026 Journal",
      "The Last Campfire": "Tunggu Camp Master",
      "Rainy Saved": "Rainy",
      "Long Overview": "Workload Rating",
    }))
      expect(html[key], key).toContain(label);
    expect(html["Rainy Saved"].match(/class="forecast /g)).toHaveLength(1);
    expect(html["Long Overview"].lastIndexOf("Finish Stage")).toBeGreaterThan(
      html["Long Overview"].lastIndexOf("Pengujian 18"),
    );
    expect(html["Ending Large"].match(/class="camper"/g)).toHaveLength(16);
    expect(html["The Last Campfire"]).not.toMatch(
      /Final Review|Ready|Privacy Information/,
    );
    expect(html["Journal Dino Arrival"]).not.toContain('class="forecast ');
    expect(html["Camp Master Login"]).toContain('type="password"');
    expect(html["Camp Master Login"]).toContain('aria-label="Show password"');
    expect(html["Camp Master Login"]).not.toContain("gunakan data sintetis");
    expect(html["Retro Journal"]).toContain("Catatan Diskusi");
    expect(html["Retro Journal"]).not.toMatch(
      /Mark Reviewed|Create Group|Next Preview|Discussion Priority/,
    );
    expect(html["Journal Volcano Valley"]).toContain("Kendala");
    expect(html["Journal Volcano Valley"]).toContain("Hasil Diskusi Bersama");
    expect(
      html["Journal Volcano Valley"].match(/Waktu regresi terlalu singkat/g),
    ).toHaveLength(1);
    expect(html["Volcano Valley"]).not.toContain("Workload &amp; Support");
    expect(html["My Journal Weather"]).toContain('aria-label="Stormy"');
    for (const name of screens.filter((n) => n.startsWith("Weather ")))
      expect(html[name]).toContain('aria-label="' + name.slice(8) + '"');
    expect(deny).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});
it("isolates review drafts per fixture", () => {
  const a = sandbox(),
    b = sandbox(),
    key = shelf(fixture("My Journal"));
  a.storage.removeItem(key);
  expect(a.storage.getItem(key)).toBeNull();
  expect(b.storage.getItem(key)).toContain("Pair testing");
});
