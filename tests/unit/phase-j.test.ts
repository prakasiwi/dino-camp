import { it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { readFileSync } from "node:fs";
import {
  newDraft,
  changed,
  discard,
  canEdit,
  meaningfulEntries,
} from "../../src/features/drafts";
import { reactionPose, scheduleIdle } from "../../src/features/LobbyDino";
import { fixture } from "../../src/review/fixtures";
import { Screen } from "../../src/review/VisualReview";
import { AssetRegistry, register } from "../../src/game/shared/scene";
import { volcanoIcons } from "../../src/features/Journal";
import { trails, pins } from "../../src/features/Adventure";
import { crossing } from "../../src/features/River";
import { stages, weather, type Command } from "../../src/schemas/game";
import { createRoom, readRoom } from "../../server/room";
import { execute } from "../../server/camp";

const { assets, library } = JSON.parse(
  readFileSync("public/assets/asset-manifest.json", "utf8"),
);
register([...assets, ...library]);
function render(name: string) {
  return renderToStaticMarkup(
    createElement(Screen, { assets, name, go: () => {} }),
  );
}
function setup() {
  const host = { uid: "host", master: true },
    person = { uid: "guest", master: false };
  const r = createRoom(host, fixture("Camp Lobby").config);
  const run = (op: string, c: Partial<Command> = {}) =>
    execute(r, person, { op, ...c });
  const act = (op: string, c: Partial<Command> = {}) =>
    execute(r, host, { op, version: r.version, ...c });
  run("join", { name: "Sample", dino: "rex" });
  const guest = () => readRoom(r, person, Date.now());
  const owner = () => readRoom(r, host, Date.now());
  const next = () => act("next", { confirm: true });
  return { host, person, run, r, act, guest, owner, next };
}
it("01–02 replays repeated reactions once each and restores idle independently of rerenders", () => {
  const { r, person } = setup();
  let finished = 0;
  for (const value of ["wave", "wave", "jump", "laugh", "happy"]) {
    const time = finished + 1000;
    const m = execute(r, person, { op: "react", value }, time).view!.members[0];
    expect(reactionPose(m, finished)).toBe(value);
    finished = m.reactionId!;
    expect(reactionPose({ ...m }, finished)).toBe("");
    expect(readRoom(r, person, time + 2000).members[0].reaction).toBe("");
  }
  const html = render("Camp Lobby");
  expect(html).toContain("Ready to explore");
  expect(html).toContain("Getting ready");
});
it("03 leaves seven baked label zones free along interpolated map paths", () => {
  // Bounding boxes include the number and title in the original reference grid.
  const labels = [
    [174, 75, 260, 110],
    [356, 65, 448, 101],
    [85, 129, 182, 166],
    [322, 138, 412, 177],
    [59, 231, 167, 270],
    [242, 244, 357, 284],
    [414, 217, 521, 259],
  ];
  expect(pins).toHaveLength(7);
  for (const [x, y] of pins)
    for (const [l, t, r, b] of labels)
      expect(
        x + 7 < l || x - 7 > r || y + 7 < t || y - 7 > b,
        "pin " + [x, y],
      ).toBe(true);
  for (const path of trails)
    for (let i = 1; i < path.length; i++)
      for (let step = 0; step <= 40; step++) {
        const [x, y] = path[i].map(
          (v, j) => path[i - 1][j] + ((v - path[i - 1][j]) * step) / 40,
        );
        for (const [a, b] of pins)
          if (Math.abs(x - a) <= 17 && y >= b - 7 && y <= b + 30)
            throw Error("path " + [x, y] + " pin " + [a, b]);
        for (const [l, t, r, b] of labels)
          if (!(x + 10 < l || x - 10 > r || y < t || y - 23 > b))
            throw Error("path " + [x, y] + " label " + [l, t]);
      }
});
it("04,06 clean open, blank input, revert, discard and original anonymous visibility", () => {
  const draft = newDraft("Deadline", "a");
  expect(draft.shared).toBe(true);
  expect(meaningfulEntries([{ draft }])).toEqual([]);
  expect(changed({}, draft)).toBeUndefined();
  expect(
    changed({}, { ...draft, shared: false, data: { issue: "   " } }),
  ).toBeUndefined();
  const saved = {
    ...draft,
    shared: false,
    revision: 1,
    data: { issue: "Test" },
  };
  expect(changed({ saved }, saved)).toEqual({ saved });
  const edit = changed({ saved }, { ...saved, data: { issue: "Changed" } })!;
  expect(edit.draft?.shared).toBe(false);
  expect(discard(edit)?.saved).toEqual(saved);
  expect(changed(edit, saved)?.draft).toBeUndefined();
  const local = changed({}, saved)!;
  expect(local.draft?.token).toBe("a");
  expect(changed({ draft }, { ...draft, data: { issue: "" } })).toBeUndefined();
});
it("05,07–10,12 and 16 expose consistent stage navigation, privacy, centered activity and no Skip", () => {
  for (const stage of stages.slice(1, 7)) {
    const html = render(stage);
    for (const text of ["Map", "My Journal", "Finish Stage", "stage-scroll"])
      expect(html, stage).toContain(text);
    expect(html).not.toMatch(/>Skip<|<select|Privacy Information/);
    expect(html.indexOf('class="finish"')).toBeGreaterThan(
      html.indexOf('class="topics"'),
    );
    expect(html.slice(html.indexOf('class="finish"'))).toMatch(/disabled/);
  }
  expect(render("Adventure Map")).toContain("Back to Camp");
  expect(render("My Journal")).toContain("Pair testing");
  expect(render("The Last Campfire")).not.toContain("Finish Stage");
  expect(weather).toHaveLength(6);
  expect(render("Dino Arrival").match(/>Weather of Our Journey/g)).toHaveLength(
    1,
  );
});
it("11 uses ten distinct registered local icons without quarantined edges", () => {
  expect(new Set(Object.values(volcanoIcons)).size).toBe(10);
  for (const id of Object.values(volcanoIcons))
    expect(AssetRegistry.has(id), id).toBe(true);
});
it("12–13 Finish acknowledges each stage, independent of disclosure and without advancing", () => {
  const { guest, run, owner, next, act } = setup();
  const d = {
    ...newDraft("Weather of Our Journey", "1".repeat(64)),
    data: { weather: "Sunny", enjoy: "3" },
  };
  for (let n = 1; n <= 6; n++) {
    next();
    expect(owner().members[0].progress).toBe("Not Started");
    run("begin", { target: n });
    expect(owner().members[0].progress).toBe("On Going");
    expect(guest().members[0]).not.toHaveProperty("progress");
    const answers: { kind: string; data: Record<string, string> }[] = [
      d,
      { kind: "Technical", data: { issue: "example" } },
      {
        kind: "Tidak ada yang ingin saya bagikan",
        data: { decline: "Tidak ada yang ingin saya bagikan" },
      },
      { kind: "Skill Growth", data: { skill: "example" } },
      { kind: "Learning Seed", data: { topic: "example" } },
      { kind: "My Wish for 2027", data: { wish: "example" } },
    ];
    const draft = { ...d, ...answers[n - 1], token: String(n).repeat(64) };
    expect(() => run("complete", { target: n })).toThrow();
    run("save", { draft });
    expect(() => run("complete", { target: n, value: "skip" })).toThrow();
    run("complete", { target: n, token: draft.token });
    expect(owner().members[0].progress).toBe("Finished");
    expect(owner().done).toBe(1);
    expect(guest().stage).toBe(n);
    expect(canEdit(guest(), n)).toBe(false);
    expect(JSON.stringify(owner().members)).not.toMatch(
      /issued|story|answer|token|visibility|data|shared/,
    );
  }
  act("next");
  expect(guest().stage).toBe(7);
});
it("14 denies closed mutations, allows global editing during reopen and restores the suspended stage", () => {
  const { guest, run, owner, next, act } = setup();
  next();
  next();
  const d = {
    ...newDraft("Technical", "2".repeat(64)),
    shared: false,
    data: { issue: "First" },
  };
  run("save", { draft: d });
  run("complete", { target: 2, token: d.token });
  const edit = { ...d, revision: 1, shared: true };
  expect(() => run("save", { draft: edit })).toThrow();
  next();
  const { until, stage } = guest();
  for (const op of ["save", "withdraw"])
    expect(() => run(op, { draft: edit })).toThrow();
  expect(() =>
    run("save", { draft: { ...d, token: "3".repeat(64) } }),
  ).toThrow();
  expect(() => run("reopen", { target: 2, confirm: true })).toThrow();
  expect(() => act("reopen", { target: 3, confirm: true })).toThrow();
  act("reopen", { target: 2, confirm: true });
  expect(guest()).toMatchObject({
    suspendedStage: stage,
    stage: 2,
    reopened: [2],
  });
  expect(canEdit(guest(), 2)).toBe(true);
  expect(run("save", { draft: edit }).revision).toBe(2);
  next();
  expect(() => run("withdraw", { draft: { ...edit, revision: 2 } })).toThrow();
  expect(guest()).toMatchObject({ stage, reopened: [] });
  expect(guest().until).toBeGreaterThanOrEqual(until);
  while (owner().stage < 6) next();
  act("reopen", { target: 2, confirm: true });
  next();
  next();
  expect(guest().locked).toBe(true);
  expect(() => run("save", { draft: { ...edit, revision: 2 } })).toThrow();
  act("reopen", { target: 2, confirm: true });
  next();
  expect(guest().reopened).toEqual([]);
  expect(() => run("save", { draft: { ...edit, revision: 2 } })).toThrow();
});
it("15 anchors feet from bank to bank and keeps foreground independent", () => {
  expect(crossing.map((p) => p[1])).toEqual([
    230, 244, 254, 257, 256, 249, 239, 224,
  ]);
  expect(crossing.every(([x], i) => !i || x > crossing[i - 1][0])).toBe(true);
  const markup = render("Crossing the River");
  expect(markup).toContain("near-post");
  expect(markup).not.toContain("props/bridge");
});
it("16 documents separate scroll area and timed reaction cleanup", () => {
  const css = readFileSync("src/app/adventure.css", "utf8");
  expect(css).toMatch(/\.stage-scroll\s*\{[^}]*overflow:\s*auto/);
  vi.useFakeTimers();
  try {
    const end = vi.fn();
    const cancel = scheduleIdle(1, end);
    vi.advanceTimersByTime(400);
    cancel();
    scheduleIdle(2, end);
    vi.advanceTimersByTime(819);
    expect(end).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(end).toHaveBeenCalledWith(2);
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    vi.useRealTimers();
  }
});
it("does not convert an existing anonymous entry after re-opening or expose the visibility to progress readers", () => {
  const { guest, run, owner, next, act } = setup();
  next();
  next();
  next();
  const anon = {
    ...newDraft("My Team", "9".repeat(64)),
    shared: false,
    data: { story: "Confidential" },
  };
  run("begin", { target: 3 });
  const before = owner();
  run("save", { draft: anon });
  expect(owner().members).toEqual(before.members);
  expect(owner().version).toBe(before.version);
  next();
  act("reopen", { target: 3, confirm: true });
  expect(guest().stage).toBe(3);
  const saved = run("own", { token: anon.token }).own!;
  expect(saved.shared).toBe(false);
  const edited = changed(
    { saved: { ...anon, revision: saved.revision } },
    { ...anon, revision: saved.revision, data: { story: "Edited" } },
  )!.draft!;
  run("save", { draft: edited });
  expect(run("own", { token: anon.token }).own?.shared).toBe(false);
  next();
  expect(owner().prep?.sources[0]).toMatchObject({
    shared: false,
    data: { story: "Edited" },
  });
  expect(JSON.stringify(guest())).not.toContain("Edited");
});
it("Finish Stage cannot bypass weather validation via legacy skip, and reconnection keeps current stage", () => {
  const { run, next, owner, act } = setup();
  next();
  expect(() => run("complete", { target: 1, value: "skip" })).toThrow();
  expect(() => act("next")).toThrow();
  next();
  expect(run("read").view?.stage).toBe(2);
  expect(() => run("complete", { target: 1 })).toThrow();
  expect(owner().done).toEqual(0);
  expect(run("read").view?.mine).toEqual([]);
});
it("L tolerates bursts without changing room version", () => {
  const { run, r } = setup(),
    version = r.version;
  run("react", { value: "wave", version: 0 });
  run("react", { value: "wave", version: 0 });
  expect(r.version).toBe(version);
});
