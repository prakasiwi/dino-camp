import { it, expect } from "vitest";
import { geometry } from "../../src/game/characters/SceneDino";
import { measurements } from "../../src/game/characters/measurements";
import {
  sampleRoute,
  trails,
  pins,
  mapWidth,
} from "../../src/features/Adventure";
import { observe, present } from "../../src/features/journeyState";
import { dinos, forms, validate } from "../../src/schemas/game";
import { legacyCopy } from "../../src/features/Journal";
import { newDraft } from "../../src/features/drafts";
import { section } from "../../src/features/Retro";
import { createRoom } from "../../server/room";
import { execute } from "../../server/camp";
import { fixture } from "../../src/review/fixtures";
import { report } from "../../server/report";
const labels = [
  [174, 75, 260, 110],
  [356, 65, 448, 101],
  [85, 129, 182, 166],
  [322, 138, 415, 177],
  [59, 231, 167, 270],
  [242, 244, 357, 284],
  [414, 217, 521, 259],
];
const boxes = [
  ...labels,
  ...pins.map(([x, y]) => [x - 7, y - 7, x + 7, y + 7]),
];
for (const id of dinos) {
  it(
    id +
      " clears numbers, labels and pins at all destinations and along every segment",
    () => {
      const box = geometry(id, id, "map"),
        [w, h, l, top, r, b] = measurements[id];
      expect(mapWidth / (540 * 0.037)).toBeCloseTo(1.9, 1);
      trails.forEach((path, n) => {
        if (n) expect(path[0]).toEqual(trails[n - 1].at(-1));
        for (let i = 0; i <= 40 * (path.length - 1); i++) {
          const { x, y, scale } = sampleRoute(n + 1, i / 40);
          const half = (mapWidth * scale * box.width * (r - l)) / w / 2;
          const foot =
            y - mapWidth * scale * (1 - box.y - (box.height * b) / h);
          const head =
            foot - ((mapWidth * scale * box.height * (b - top)) / h) * 1.1;
          if (head < 0 || foot > 304 || x - half < 0 || x + half > 540)
            throw Error("outside map");
          for (const [a, c, d, e] of boxes)
            if (x + half > a && x - half < d && head < e && foot > c)
              throw Error("collision " + [n + 1, x, y, half, head, a, c]);
        }
      });
    },
  );
  it(id + " preserves aspect ratio and ground or flight anchor", () => {
    for (const scene of ["map", "river", "lobby", "campfire"] as const) {
      for (const key of [id, id + "-sit", id + "-wave"].filter(
        (k) => measurements[k],
      )) {
        const [w, h, , , , b] = measurements[key],
          g = geometry(id, key, scene);
        expect(g.width / g.height).toBeCloseTo(w / h);
        const foot = g.y + (g.height * b) / h;
        if (id === "ptero") expect(foot).toBeLessThan(0.9);
        else expect(foot).toBeCloseTo(1);
        if (scene === "campfire") expect(g.width).toBeLessThan(1);
      }
    }
  });
}
it("resync, duplicate ticks, opening the map and reopening a stage cannot replay travel", () => {
  for (let stage = 1; stage < 7; stage++) {
    const waiting = observe(undefined, stage, true, true);
    const move = observe(waiting, stage + 1, false, true);
    expect(move.step).toBe("map");
    expect(observe(move, stage, false, true)).toBe(move);
    expect(observe(move, stage + 1, false, true)).toBe(move);
    expect(observe(undefined, stage + 1, false, true).step).toBe("active");
    expect(observe(move, stage + 1, false, false).step).toBe("active");
    let state = move;
    for (const type of ["arrived", "enter", "ready"] as const)
      state = present(state, { stage: stage + 1, type });
    expect(observe(state, stage + 1, false, true)).toBe(state);
    expect(state.step).toBe("active");
  }
  const walk = observe({ stage: 2, step: "waiting" }, 3, false, true);
  const latest = observe(walk, 4, false, true);
  expect(present(latest, { stage: 3, type: "arrived" })).toBe(latest);
  expect(observe(latest, 6, false, true).step).toBe("active");
});
it("crossing is acknowledged once, tolerates realtime first, and cancels stale completion", () => {
  const start = observe(undefined, 6, false, true);
  const pending = present(start, { stage: 6, type: "finish" });
  expect(present(pending, { stage: 6, type: "finish" })).toBe(pending);
  expect(present(pending, { stage: 6, type: "failed" })).toEqual(start);
  const moving = observe(pending, 6, true, true);
  expect(moving.step).toBe("crossing");
  expect(present(pending, { stage: 6, type: "confirmed" })).toEqual(moving);
  expect(present(moving, { stage: 6, type: "confirmed" })).toBe(moving);
  expect(observe(moving, 6, true, true)).toBe(moving);
  const travel = observe(moving, 7, false, true);
  expect(travel.step).toBe("map");
  expect(present(travel, { stage: 6, type: "crossed" })).toBe(travel);
  const reward = present(moving, { stage: 6, type: "crossed" });
  expect(reward.step).toBe("reward");
  expect(present(reward, { stage: 6, type: "rewarded" })).toEqual(
    observe(undefined, 6, true, true),
  );
});
it("isolates historical linked drafts, manual knowledge and innovation across review, recap and export", () => {
  const a = { uid: "owner", master: true },
    g = { uid: "guest", master: false },
    r = createRoom(a, fixture("Camp Lobby").config);
  const act = (op: string, target?: number) =>
    execute(r, a, { op, target, confirm: true, version: r.version }).view!;
  execute(r, g, { op: "join", name: "Demo", dino: "rex" });
  for (let i = 1; i <= 4; i++) act("next");
  const innovation = {
    ...newDraft("Project Innovation", "1".repeat(64)),
    data: { title: "Topic", explanation: "Project only" },
  };
  execute(r, g, { op: "save", draft: innovation });
  const initial = act("next");
  expect(initial.prep?.sources.map(section)).toEqual([3]);
  const seed = {
    ...newDraft("Knowledge Seed", "2".repeat(64)),
    data: {
      title: "Topic",
      description: "Intentional",
      category: "API Testing",
      readiness: "Ready to Use",
    },
  };
  expect(legacyCopy({ draft: seed, source: innovation.token })).toBe(true);
  expect(legacyCopy({ draft: seed })).toBe(false);
  validate(forms.find((f) => f.name === seed.kind)!, seed.data, []);
  execute(r, g, { op: "save", draft: seed });
  act("next");
  act("next");
  for (const item of r.snapshot)
    execute(r, a, {
      op: "visibility",
      target: section(item) + 1,
      id: item.id,
      shared: true,
      revision: r.prep?.revision ?? 0,
      version: r.version,
    });
  for (let i = 0; i <= 4; i++) act("tab", i);
  const out = report(r, ["Achievements", "Knowledge"], false);
  expect(out.Achievements.map((i) => i.type)).toEqual(["Project Innovation"]);
  expect(out.Knowledge.map((i) => i.type)).toEqual(["Knowledge Seed"]);
});

it("drives three separate river acknowledgements and interrupts all three with the same Campfire stage", () => {
  const host = { uid: "host", master: true },
    r = createRoom(host, fixture("Camp Lobby").config);
  const guests = ["rex", "ptero", "stego"].map((dino, i) => {
    const actor = { uid: "synthetic" + i, master: false };
    execute(r, actor, { op: "join", dino, name: "Guest " + i });
    return actor;
  });
  const advance = () =>
    execute(r, host, { op: "next", confirm: true, version: r.version });
  for (let i = 0; i < 6; i++) advance();
  const pending = present(observe(undefined, 6, false, true), {
    stage: 6,
    type: "finish",
  });
  const states = guests.map((actor, i) => {
    expect(() => execute(r, actor, { op: "complete", target: 6 })).toThrow();
    const draft = {
      ...newDraft("My Wish for 2027", String(i + 1).repeat(64)),
      data: { wish: "Synthetic wish" },
    };
    execute(r, actor, { op: "save", draft });
    const view = execute(r, actor, {
      op: "complete",
      target: 6,
      token: draft.token,
    }).view!;
    expect(view.done).toBe(i + 1);
    return observe(pending, view.stage, view.mine.includes(6), true);
  });
  expect(states.every((s) => s.step === "crossing")).toBe(true);
  advance();
  guests.forEach((g, i) => {
    const view = execute(r, g, { op: "read" }).view!;
    expect(view.mine).toContain(6);
    expect(observe(states[i], view.stage, false, true)).toEqual({
      stage: 7,
      step: "map",
    });
  });
});

it("anchors finale nameplates to pose alpha bounds and limits optical area spread", () => {
  for (const pose of ["sit", "happy"]) {
    const areas = dinos.map((id) => {
      const key = [id + "-" + pose, "expression-" + id + "-" + pose, id].find(
        (k) => measurements[k],
      )!;
      const [w, h, l, t, r, b, area] = measurements[key],
        g = geometry(id, key, "finale");
      expect(g.crown).toBeCloseTo(t / h);
      expect(g.x + g.width * g.center).toBeCloseTo(0.5);
      expect(g.center).toBeCloseTo((l + r) / (2 * w));
      expect(g.width / g.height).toBeCloseTo(w / h);
      expect(g.y + (g.height * b) / h).toBeCloseTo(
        id === "ptero" ? 1 - 0.21 * 0.86 : 1,
      );
      return (area * g.width * g.height) / (w * h);
    });
    expect(Math.max(...areas) / Math.min(...areas)).toBeLessThan(1.25);
  }
});
