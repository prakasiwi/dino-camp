import { expect, it, vi } from "vitest";
import { randomBytes } from "node:crypto";
import { memoryStore } from "../../server/rehearsal";
import { dispatch } from "../../server/service";
import { fixture } from "../../src/review/fixtures";
import {
  dinos,
  weather,
  type Command,
  type Values,
} from "../../src/schemas/game";
import { pages, duration } from "../../src/schemas/ending";
import { groups } from "../../src/schemas/journal";
async function setup() {
  const db = memoryStore();
  const send = (id: number, op = "read", c: Partial<Command> = {}) =>
    dispatch(
      db,
      { master: id === -1, uid: String(id) },
      { code: "FO26", op, ...c },
    );
  const read = async (id = -1) => (await send(id)).view!;
  const act = async (op: string, c: Partial<Command> = {}) => {
    const v = await read();
    return (
      await send(-1, op, {
        version: v.version,
        revision: v.prep!.revision,
        confirm: true,
        ...c,
      })
    ).view!;
  };
  await send(-1, "create", { config: fixture("Camp Lobby").config });
  for (let i = 0; i < 7; i++)
    await send(i, "join", { name: "Player " + i, dino: dinos[i] ?? "stego" });
  const save = async (
    i: number,
    kind: string,
    data: Values,
    shared = false,
  ) => {
    const draft = {
      kind,
      data,
      shared,
      revision: 0,
      token: randomBytes(32).toString("hex"),
    };
    await send(i, "save", { draft });
    return { ...draft, revision: 1 };
  };
  const report = async () =>
    JSON.stringify(
      (
        await send(-1, "export", {
          value: "Journal",
          confirm: true,
          refs: [
            "Overview",
            "Personal",
            "Project Issues",
            "Evaluation",
            "Wishes",
          ],
        })
      ).report,
    );
  return { act, send, read, save, report, db };
}
it("keeps weather selections private until presentation and filters counts before grouping", async () => {
  const { act, read, send, save, report } = await setup();
  await act("next");
  for (const [id, value] of weather.entries())
    await save(id, "Weather of Our Journey", {
      weather: value,
      enjoy: "4",
      reason: "sky " + id,
    });
  await save(6, "Weather of Our Journey", { weather: "Rainy", enjoy: "3" });
  await expect(
    save(6, "Weather of Our Journey", { weather: "Sunny", enjoy: "2" }),
  ).rejects.toThrow();
  const closed = await act("next");
  expect(groups(closed.prep!.sources, 0)).toHaveLength(6);
  expect(closed.prep!.metrics.find((m) => m.label === "Rainy")?.n).toBe("2");
  expect(closed.selected).toEqual([]);
  await expect(
    send(0, "visibility", { target: 1, value: "Rainy", shared: true }),
  ).rejects.toThrow();
  await expect(act("tab", { target: 0 })).rejects.toThrow();
  const selected = await act("visibility", {
    target: 1,
    value: "Rainy",
    shared: true,
  });
  expect(selected.version).toBe(closed.version);
  expect(selected.until).toBe(closed.until);
  expect((await read(1)).selected).toBeUndefined();
  expect((await read(1)).entries).toEqual([]);
  for (let i = 2; i < 7; i++) await act("next");
  await act("tab", { target: 4 });
  expect((await read(2)).entries).toHaveLength(0);
  await act("tab", { target: 0 });
  const journal = await read(3);
  expect(journal.entries).toHaveLength(2);
  expect(journal.metrics.find((x) => x.label === "Rainy")?.n).toBe("2");
  expect(JSON.stringify(journal.entries)).not.toMatch(/enjoy|Player|sky 1/);
  expect(await report()).toContain("sky 2");
  await act("visibility", { target: 1, value: "Rainy", shared: false });
  expect((await read(4)).entries).toHaveLength(0);
  expect(await report()).not.toContain("sky 2");
});
it("invalidates edits, closes grants and requires individual disclosure choices", async () => {
  const { act, send, read, save, report } = await setup();
  for (let i = 0; i < 3; i++) await act("next");
  const first = await save(0, "My Team", { story: "private first" });
  await save(1, "My Team", { story: "never display" });
  const decline = "Tidak ada yang ingin saya bagikan";
  const no = await save(2, decline, { decline }, true);
  await send(2, "complete", { target: 3, token: no.token });
  const closed = await act("next");
  expect(closed.prep!.sources).toHaveLength(2);
  const id = closed.prep!.sources.find(
    (e) => e.data.story === "private first",
  )!.id;
  await expect(
    act("visibility", { target: 3, value: "My Team", shared: true }),
  ).rejects.toThrow();
  await act("visibility", { target: 3, id, shared: true });
  await act("reopen", { target: 3 });
  await send(0, "save", {
    draft: { ...first, data: { story: "changed story" } },
  });
  expect((await read()).selected).not.toContain(id);
  await act("next");
  for (let i = 4; i < 7; i++) await act("next");
  expect(await read(1)).toMatchObject({
    locked: true,
    opened: [],
    reopened: [],
    entries: [],
  });
  await expect(
    send(0, "withdraw", { draft: { ...first, revision: 2 } }),
  ).rejects.toThrow();
  await expect(send(1, "complete", { target: 7 })).rejects.toThrow();
  await act("reopen", { target: 3 });
  await act("next");
  await act("tab", { target: 2 });
  expect((await read(3)).entries).toHaveLength(0);
  await act("visibility", { target: 3, id, shared: true });
  expect((await read(4)).entries).toHaveLength(1);
  expect(await report()).toContain("changed story");
  expect(await report()).not.toMatch(/never display|Tidak ada/);
  await act("visibility", { target: 3, id, shared: false });
  expect(await report()).not.toContain("changed story");
});
it.each([true, false])(
  "settles once for seven guests without acknowledgements, wishes %s",
  async (withWishes) => {
    const { act, send, read, save, report, db } = await setup();
    for (let i = 0; i < 6; i++) await act("next");
    if (withWishes) {
      await save(0, "My Wish for 2027", { wish: "named light" }, true);
      await save(1, "My Wish for 2027", { wish: "anonymous light" });
      await save(2, "My Wish for 2027", { wish: "hidden light" });
    }
    await save(3, "Keep", { category: "QA Process", description: "ordinary" });
    const arrival = await act("next");
    for (const e of arrival.prep!.sources.filter(
      (e) => e.data.wish && !e.data.wish.startsWith("hidden"),
    ))
      await act("visibility", { target: 6, id: e.id, shared: true });
    expect(JSON.stringify(await read(3))).not.toContain("light");
    await expect(send(4, "end", { confirm: true })).rejects.toThrow();
    await expect(act("end", { confirm: false })).rejects.toThrow();
    const v = await read(),
      end = () => send(-1, "end", { confirm: true, version: v.version });
    const [a, b] = await Promise.all([end(), end()]);
    const event = a.view!.ending!;
    expect(event.id).toBe(b.view!.ending!.id);
    expect(event.roster.map((x) => x.dino)).toEqual([...dinos, "stego"]);
    expect(event.roster[6].name).toBe("Player 6");
    expect(a.view!.opened).toEqual([]);
    expect(a.view!.until).toBe(0);
    for (let i = 0; i < 7; i++) {
      const screen = await read(i);
      expect(screen.ending).toEqual(event);
      expect(screen.entries).toHaveLength(withWishes ? 2 : 0);
      expect(screen.entries.every((e) => e.kind === "My Wish for 2027")).toBe(
        true,
      );
      expect(JSON.stringify(screen.entries)).not.toMatch(
        /hidden light|Player 1/,
      );
    }
    await expect(act("tab", { target: 0 })).rejects.toThrow();
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      vi.setSystemTime(event.until - 500);
      expect((await read(0)).phase).toBe("ending");
      vi.setSystemTime(event.until + 1);
      const complete = await read(6);
      expect(complete.phase).toBe("ended");
      expect((await db.load("FO26"))!.body.phase).toBe("ended");
      expect((await end()).view!.ending!.id).toBe(event.id);
      expect(await report()).not.toMatch(/hidden light|ordinary|Player 1/);
      if (withWishes) expect(await report()).toContain("anonymous light");
      await expect(act("next")).rejects.toThrow();
      await expect(
        act("visibility", { target: 6, value: "Keep", shared: true }),
      ).rejects.toThrow();
    } finally {
      vi.useRealTimers();
    }
  },
);
it("paginates long wishes on the common time axis and bounds the empty sequence", () => {
  const e = fixture("Ending Anonymous").entries[0];
  const long = { ...e, data: { wish: "test ".repeat(399) } };
  const parts = pages([long]);
  expect(parts.map((x) => x.text).join("")).toBe(long.data.wish);
  expect(parts.every((x) => x.to - x.from >= 4600)).toBe(true);
  expect(duration([long])).toBeGreaterThan(duration([e]));
  expect(duration([])).toBe(13200);
});

it.each([
  [2, 1],
  [4, 2],
  [5, 3],
  [6, 4],
  [7, 5],
  [7, 6],
])("Phase P returns to stage %i after reopening %i", async (stage, target) => {
  const { act, read, send } = await setup();
  for (let i = 0; i < stage; i++) await act("next");
  if (stage === 7) await act("tab", { target: target - 1 });
  const paused = await act("pause");
  const again = await act("reopen", { target, value: "9" });
  expect(again.stage).toBe(target);
  expect(again.until - again.now).toBe(540000);
  expect(again.opened).not.toContain(target - 1);
  expect((await read(2)).suspendedStage).toBe(stage);
  await expect(act("reopen", { target: 1 })).rejects.toThrow();
  await expect(act("end")).rejects.toThrow();
  await expect(send(0, "reopen", { target })).rejects.toThrow();
  await act("extend", { target: 1 });
  await act("pause");
  await act("resume");
  const back = await act("next");
  expect(back).toMatchObject({
    stage,
    paused: true,
    remaining: paused.remaining,
    opened: paused.opened,
  });
  expect(back.locked).toBe(stage === 7);
});
it("Phase P scopes selections and notes to independently published stages through Campfire edits", async () => {
  const { act, send, save, read, report } = await setup();
  await act("next");
  await save(0, "Weather of Our Journey", {
    weather: "Rainy",
    reason: "public weather",
    enjoy: "3",
  });
  await act("next");
  const story = await save(1, "Deadline", { issue: "example deadline" });
  await act("next");
  await act("visibility", { target: 1, value: "Rainy", shared: true });
  await act("visibility", { target: 2, value: "Deadline", shared: true });
  await act("note", {
    target: 2,
    shared: true,
    value: "testing note",
    revision: 0,
  });
  for (let i = 3; i < 7; i++) await act("next");
  for (const target of [0, 1]) await act("tab", { target, shared: true });
  expect((await read(4)).opened).toEqual([0, 1]);
  expect((await read(4)).entries).toHaveLength(2);
  await act("tab", { target: 1, shared: false });
  expect(JSON.stringify(await read(4))).not.toMatch(
    /example deadline|testing note/,
  );
  expect(await report()).not.toMatch(/example deadline|testing note/);
  await act("tab", { target: 1, shared: true });
  expect(await report()).toContain("example deadline");
  await act("reopen", { target: 2 });
  expect((await read(4)).opened).toEqual([0]);
  expect(await report()).not.toMatch(/example deadline|testing note/);
  await send(1, "save", {
    draft: { ...story, data: { issue: "edited private" } },
  });
  await act("next");
  expect((await read(4)).opened).toEqual([0, 1]);
  expect(await report()).toContain("testing note");
  expect(await report()).not.toContain("edited private");
  await act("tab", { target: 0, shared: false });
  await act("end");
  expect(await report()).not.toContain("public weather");
  await expect(act("reopen", { target: 1 })).rejects.toThrow();
});
it("Phase P preserves suspended progress, late join and the running clock", async () => {
  const { act, save, send, read } = await setup();
  await act("next");
  await act("next");
  const old = await save(0, "Deadline", { issue: "older" });
  await act("next");
  await act("next");
  const goal = await save(0, "Skill Growth", { skill: "practice" });
  await send(0, "complete", { target: 4, token: goal.token });
  await send(1, "begin", { target: 4 });
  const before = await read();
  await act("reopen", { target: 2 });
  await send(8, "join", { name: "Late", dino: "rex" });
  await send(0, "complete", { target: 2, token: old.token });
  const result = await act("next");
  expect(result.stage).toBe(4);
  expect(result.done).toBe(1);
  expect(result.members.filter((m) => m.progress === "On Going")).toHaveLength(
    1,
  );
  expect((await read(8)).stage).toBe(4);
  expect(result.until - result.now).toBeLessThanOrEqual(
    before.until - before.now,
  );
  expect(result.until - result.now).toBeGreaterThan(
    before.until - before.now - 1000,
  );
  await expect(send(0, "withdraw", { draft: old })).rejects.toThrow();
});
it("keeps new and materially changed wishes out of the frozen ending, even when Crossing was previously shown", async () => {
  const { act, send, save, read, report } = await setup();
  for (let i = 0; i < 6; i++) await act("next");
  const wish = await save(0, "My Wish for 2027", { wish: "initial" });
  await save(1, "My Wish for 2027", { wish: "preserved" });
  await act("next");
  await act("visibility", {
    target: 6,
    value: "My Wish for 2027",
    shared: true,
  });
  const shown = await act("tab", { target: 5 });
  const command = { version: shown.version, target: 6, confirm: true };
  await send(-1, "reopen", command);
  const duplicate = await send(-1, "reopen", command);
  expect(duplicate.view?.version).toBe(shown.version + 1);
  await send(0, "save", { draft: { ...wish, data: { wish: "revised" } } });
  await save(2, "My Wish for 2027", { wish: "additional" });
  await act("next");
  expect((await read(4)).entries).toHaveLength(0);
  await act("tab", { target: 5, shared: false });
  await act("end");
  expect((await read(4)).entries.map((e) => e.data.wish)).toEqual([
    "preserved",
  ]);
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime((await read()).ending!.until + 1);
    expect((await read(4)).phase).toBe("ended");
    const published = await report();
    expect(published).toContain("preserved");
    expect(published).not.toMatch(/revised|initial|additional/);
    await expect(act("reopen", { target: 6 })).rejects.toThrow();
  } finally {
    vi.useRealTimers();
  }
});
