import { it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Room } from "../../src/app/App";
import { register } from "../../src/game/shared/scene";
import { createRoom } from "../../server/room";
import { execute } from "../../server/camp";
import { stages } from "../../src/schemas/game";
it("renders both roles across seven stages with only registered images", () => {
  vi.stubGlobal("localStorage", { getItem: () => null });
  vi.stubGlobal("location", { origin: "http://example.invalid" });
  try {
    const { assets, library } = JSON.parse(
      readFileSync("public/assets/asset-manifest.json", "utf8"),
    );
    register([...assets, ...library]);
    const host = { master: true, uid: "master" },
      guest = { master: false, uid: "guest" };
    const r = createRoom(host, {
      name: "Trip",
      edition: "2026",
      description: "",
      duration: 60,
      music: true,
      sfx: true,
      limit: 0,
      late: true,
    });
    execute(r, guest, { op: "join", dino: "brachio", name: "Traveler" });
    for (const op of [
      "read",
      ...Array(7).fill("next"),

      ...Array(6).fill("tab"),

      "end",
    ]) {
      execute(r, host, {
        op,
        target: r.opened.length,
        confirm: true,
        version: r.version,
      });
      for (const actor of [guest, host]) {
        const v = execute(r, actor, { op: "read" }).view!;
        const html = renderToStaticMarkup(
          createElement(Room, {
            v,
            run: async () => undefined,
            leave: () => {},
          }),
        );
        expect(html).toContain(stages[r.stage]);
        expect(html).not.toContain("Gambar tidak tersedia");
        if (!actor.master) expect(html).not.toContain("Next Stage");
      }
    }
  } finally {
    vi.unstubAllGlobals();
  }
});

it("renders each workspace in a recovered facilitator session without sending controls", () => {
  const host = { uid: "owner", master: true },
    r = createRoom(host, {
      name: "Camp",
      edition: "2026",
      description: "",
      duration: 60,
      music: false,
      sfx: false,
      limit: 4,
      late: true,
    });
  for (let n = 1; n <= 7; n++)
    execute(r, host, { op: "next", version: r.version });
  const v = execute(r, host, { op: "read" }).view!,
    run = vi.fn();
  vi.stubGlobal("location", { origin: "https://example.invalid" });
  try {
    for (const [i, title] of [
      "Settings &amp; invitation",

      "Show Presentation",
      "Published Journal",
    ].entries()) {
      vi.stubGlobal("sessionStorage", {
        getItem: (key: string) =>
          key.startsWith("journal-area:") ? String(i) : null,
      });
      const html = renderToStaticMarkup(
        createElement(Room, { v, run, leave: () => {} }),
      );
      expect(html).toContain(title);
      expect(html).not.toContain("Gambar tidak tersedia");
    }
    expect(run).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});
