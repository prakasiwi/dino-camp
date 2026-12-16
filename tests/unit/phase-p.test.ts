import { createHash } from "node:crypto";
import { usage } from "../../src/game/audio/usage";
import { it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import {
  AudioManager,
  assets,
  mix,
  defaults,
  gain,
  restore,
  scenes,
  update,
} from "../../src/game/audio/manager";
import { descriptions } from "../../src/components/ui/Hint";
import { forms, weather } from "../../src/schemas/game";
const calls = vi.hoisted(() => ({
  play: vi.fn(),
  unload: vi.fn(),
  fade: vi.fn(),
  mute: vi.fn(),
}));
vi.mock("howler", () => ({
  Howler: { mute: calls.mute },
  Howl: class {
    play = calls.play;
    unload = calls.unload;
    fade = calls.fade;
    playing() {
      return true;
    }
    volume() {
      return 0.2;
    }
    once(name: string, cb: () => void) {
      if (name === "play") cb();
    }
  },
}));
it("includes every supplied recording byte-for-byte and a stereo PCM fallback", () => {
  const originals = JSON.parse(readFileSync("tests/audio-sha256.json", "utf8"));
  expect(Object.keys(originals)).toHaveLength(54);
  for (const [file, digest] of Object.entries(originals)) {
    const bytes = readFileSync("public/assets/audio/" + file);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(digest);
  }
  expect(assets).toHaveLength(51);
  for (const a of assets) {
    expect(usage[a.category + "/" + a.id]).toBeTruthy();
    const f = "public" + a.path;
    expect(originals[a.category + "/" + a.id + ".ogg"]).toBeTruthy();
    const wav = readFileSync(f.replace(".ogg", ".wav"));
    expect(wav.toString("ascii", 0, 4)).toBe("RIFF");
    expect(wav.readUInt16LE(22)).toBe(2);
    expect(wav.readUInt32LE(24)).toBe(32000);
    expect(Math.abs(wav.readUInt32LE(40) / 128000 - a.duration)).toBeLessThan(
      0.08,
    );
  }
});
it("covers activity identifiers and all selectable journal categories", () => {
  for (const f of forms.filter((f) => f.name !== "Workload & Support")) {
    expect(descriptions[f.name], f.name).toBeTruthy();
    for (const field of f.fields.filter((f) => !f.rating))
      for (const opt of field.options ?? [])
        expect(descriptions[opt], opt).toBeTruthy();
  }
});
it("maps every supplied loop and keeps participant weather isolated", () => {
  const ids = new Set([
    ...scenes.flatMap((s) => mix(s)),
    ...mix("map"),
    ...weather.flatMap((w) => mix("dino-arrival", w)),
  ]);
  for (const a of assets.filter((a) => a.loop))
    expect(ids.has(a.category + "/" + a.id), a.id).toBe(true);
  expect(mix("dino-arrival", "Rainy")).toContain("ambient/rain");
  expect(mix("dino-arrival", "Sunny")).not.toContain("ambient/rain");
});
it("restores valid preferences with safe defaults and temporary reduction", () => {
  expect(restore({ master: 4, ambient: NaN, sfx: "1", muted: true })).toEqual({
    ...defaults,
    muted: true,
  });
  expect(gain("bgm", { ...defaults, master: 0.5 }, false)).toBe(0.1);
  expect(gain("bgm", defaults, true)).toBe(0.05);
  expect(gain("ambient", defaults, true)).toBeCloseTo(0.1);
  expect(gain("sfx", defaults, true)).toBe(0.15);
  expect(gain("sfx", { ...defaults, muted: true }, false)).toBe(0);
  expect(gain("ambient", { ...defaults, discussionMode: false }, true)).toBe(
    0.3,
  );
});
it("simulates unlock, continuity, crossfade retirement, deduplication, mute, and cleanup", () => {
  vi.useFakeTimers();
  try {
    const a = new AudioManager();
    a.scene("lobby");
    expect(calls.play).not.toHaveBeenCalled();
    a.unlock();
    a.scene("lobby");
    expect(calls.play).toHaveBeenCalledTimes(2);
    a.scene("map");
    expect(calls.fade).toHaveBeenCalledWith(0.2, 0, 2500);
    vi.advanceTimersByTime(2600);
    expect(calls.unload).toHaveBeenCalledTimes(2);
    a.cue("wish", "event");
    vi.advanceTimersByTime(400);
    a.cue("wish", "event");
    expect(calls.play).toHaveBeenCalledTimes(5);
    update({ muted: true });
    a.cue("celebration", "muted");
    update(defaults);
    a.cue("celebration", "muted");
    expect(calls.play).toHaveBeenCalledTimes(5);
    a.stop();
    expect(calls.unload).toHaveBeenCalledTimes(5);
  } finally {
    vi.useRealTimers();
  }
});
it("retires obsolete fades without restarting a reclaimed track", () => {
  vi.useFakeTimers();
  try {
    vi.clearAllMocks();
    const a = new AudioManager();
    a.scene("ending");
    a.unlock();
    a.scene("the-last-campfire");
    a.scene("ending");
    expect(calls.play).toHaveBeenCalledTimes(3);
    a.scene("map");
    a.scene("ending");
    vi.advanceTimersByTime(2800);
    expect(calls.play).toHaveBeenCalledTimes(5);
    expect(calls.unload).toHaveBeenCalledTimes(2);
    a.stop();
    expect(calls.unload).toHaveBeenCalledTimes(5);
  } finally {
    vi.useRealTimers();
  }
});

it("ignores hover even if a stale caller requests it, retaining other interaction cues", () => {
  vi.clearAllMocks();
  const manager = new AudioManager();
  manager.unlock();
  manager.cue("hover");
  expect(calls.play).not.toHaveBeenCalled();
  for (const id of ["click", "select", "save", "achievement"]) manager.cue(id);
  expect(calls.play).toHaveBeenCalledTimes(4);
  manager.stop();
});
