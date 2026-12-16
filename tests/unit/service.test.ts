import { vi } from "vitest";
import { expect, it } from "vitest";
import { randomBytes } from "node:crypto";
import { dispatch } from "../../server/service";
import { memoryStore } from "../../server/rehearsal";
import type { Command, Draft } from "../../src/schemas/game";
const key = () => randomBytes(32).toString("hex");
async function session() {
  const store = memoryStore();
  const run = (op: string, c: Partial<Command> = {}, uid = "host") =>
    dispatch(
      store,
      { uid, master: uid === "host" },
      { code: "Q1AZ", op, ...c },
    );
  const guest = (op: string, c: Partial<Command> = {}) => run(op, c, "kid");
  const control = async (op: string, c: Partial<Command> = {}) =>
    run(op, {
      revision: (await run("read")).view!.prep!.revision,
      version: (await run("read")).view!.version,
      confirm: true,
      ...c,
    });
  await run("create", {
    config: {
      name: "Demo",
      description: "",
      edition: "2026",
      duration: 60,
      limit: 3,
      music: true,
      sfx: true,
      late: true,
    },
  });
  await guest("join", { name: "Canary", dino: "rex" });
  return { run, guest, control };
}
const entry = (kind: string, data: Draft["data"]): Draft => ({
  kind,
  data,
  token: key(),
  revision: 0,
  shared: false,
});
it("restores a membership, rejects forged edits, keeps retries idempotent and serializes concurrent updates", async () => {
  const { control, guest, run } = await session();
  await control("next");
  const draft = entry("Weather of Our Journey", {
    weather: "Rainy",
    enjoy: "4",
  });
  await expect(
    guest("save", { draft: { ...draft, data: { weather: "Rainy" } } }),
  ).rejects.toThrow();
  const outcomes = await Promise.allSettled([
    guest("save", { draft }),
    guest("save", { draft: { ...draft, token: key() } }),
  ]);
  expect(outcomes.filter((x) => x.status === "fulfilled")).toHaveLength(1);
  expect((await guest("save", { draft })).revision).toBe(1);
  await expect(
    guest("save", { draft: { ...draft, revision: 1, token: key() } }),
  ).rejects.toThrow();
  await expect(run("read", {}, "foreign")).rejects.toThrow();
  await guest("withdraw", { draft: { ...draft, revision: 1 } });
  expect((await guest("read")).view!.members).toHaveLength(1);
});
it("runs all stages with private contributions, reveals, aggregate voting, access and safe export", async () => {
  const { control, guest, run } = await session();
  const story = entry("My Team", { story: "SENSITIVE" });
  for (let stage = 1; stage <= 7; stage++) {
    await control("next");
    if (stage === 2)
      await guest("save", { draft: entry("Deadline", { issue: "Issue" }) });
    if (stage === 3) await guest("save", { draft: story });
    if (stage === 6)
      await guest("save", {
        draft: entry("My Wish for 2027", { wish: "HIDDEN" }),
      });
    if (stage === 1) {
      const first = entry("Weather of Our Journey", {
        weather: "Sunny",
        enjoy: "3",
      });
      await guest("save", { draft: first });
      await guest("complete", { target: 1, token: first.token });
    } else if (stage < 7)
      await expect(guest("complete", { target: stage })).rejects.toThrow();
  }
  expect((await guest("read")).view?.locked).toBe(true);
  await expect(guest("withdraw", { draft: story })).rejects.toThrow();
  expect(JSON.stringify(await guest("read"))).not.toContain("SENSITIVE");
  expect((await guest("read")).view!.opened).toEqual([]);
  await control("tab", { target: 0 });
  await control("tab", { target: 1 });
  await control("tab", { target: 2 });
  expect(JSON.stringify(await guest("read"))).not.toContain("SENSITIVE");
  const storyId = (await control("read")).view!.prep!.sources.find(
    (x) => x.kind === "My Team",
  )!.id;
  const e = (
    await control("visibility", { target: 3, id: storyId, shared: true })
  ).view!.entries.find((e) => e.kind === "My Team")!;
  expect(e.author).not.toBe("Canary");
  await control("record", {
    target: 3,
    refs: [e.id],
    value: "Note",
    data: { title: "Follow up", notes: "SENSITIVE" },
  });
  await expect(
    control("record", {
      target: 3,
      refs: [e.id],
      value: "Improvement",
      data: { title: "No" },
    }),
  ).rejects.toThrow();
  const issue = (await control("tab", { target: 1 })).view!.prep!.sources.find(
    (x) => x.kind === "Deadline",
  )!;
  await control("record", {
    target: 2,
    refs: [],
    value: "Note",
    data: { title: "General", notes: "Copy SENSITIVE" },
  });
  await expect(
    control("record", {
      target: 2,
      refs: [issue.id],
      value: "Improvement",
      data: { title: "SENSITIVE" },
    }),
  ).rejects.toThrow();
  for (let i = 0; i < 4; i++)
    await control("record", {
      target: 2,
      refs: [issue.id],
      value: "Improvement",
      data: { title: "Improve " + i },
    });
  await control("reviewed", { target: 2 });
  for (const target of [3, 4, 5]) await control("tab", { target });
  const refs = (await control("voteOpen"))
    .view!.records.filter((x) => x.type === "Improvement")
    .map((x) => x.id);
  const token = key();
  await expect(guest("vote", { token, refs })).rejects.toThrow();
  await expect(
    guest("vote", { token, refs: [refs[0], refs[0]] }),
  ).rejects.toThrow();
  await guest("vote", { token, refs: [] });
  await guest("vote", { token, refs: refs.slice(0, 3) });
  await expect(guest("vote", { token: key(), refs: [] })).rejects.toThrow();
  expect((await run("read")).view!.results).toBeNull();
  expect((await control("actions")).view!.results![refs[0]]).toBe(1);
  await control("record", {
    target: 2,
    value: "Action",
    refs: [],
    data: {
      source: refs[0],
      title: "Practice",
      objective: "Learn",
      status: "Planned",
    },
  });
  expect(
    JSON.stringify(await run("export", { refs: ["Discussion", "Personal"] })),
  ).not.toContain("SENSITIVE");
  await control("visibility", {
    target: 6,
    value: "My Wish for 2027",
    shared: true,
  });
  expect(JSON.stringify(await guest("read"))).not.toContain("HIDDEN");
  const ending = (await control("end")).view!.ending!;
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    vi.setSystemTime(ending.until + 1);
    expect((await guest("read")).view!.phase).toBe("ended");
  } finally {
    vi.useRealTimers();
  }
  expect(JSON.stringify(await guest("read"))).toContain("HIDDEN");
  await control("archive");
  await expect(guest("read")).rejects.toThrow();
  await control("access");
  await guest("read");
  await control("delete");
  await expect(run("read")).rejects.toThrow();
});
it("keeps drafts private across refresh and other rooms, removes a shared identity, and serializes lock versus save", async () => {
  const { guest, control, run } = await session();
  await control("next");
  await control("next");
  const d = entry("Technical", { issue: "safe text" });
  await guest("save", { draft: { ...d, shared: true } });
  expect((await guest("own", { token: d.token })).own?.shared).toBe(true);
  await run("join", { dino: "rex", name: "Other" }, "other");
  await expect(run("own", { token: key() }, "other")).rejects.toThrow();
  await expect(run("own", { token: d.token })).rejects.toThrow();
  await run("create", {
    code: "AZ19",
    config: {
      name: "Other",
      description: "",
      edition: "Test",
      limit: 10,
      late: true,
      duration: 30,
      music: true,
      sfx: true,
    },
  });
  await guest("join", { code: "AZ19", name: "Canary", dino: "rex" });
  await expect(
    guest("own", { code: "AZ19", token: d.token }),
  ).rejects.toThrow();
  await guest("save", { draft: { ...d, revision: 1 } });
  for (let i = 0; i < 4; i++) await control("next");
  await control("reopen", { target: 2 });
  const [saved] = await Promise.allSettled([
    guest("save", { draft: entry("Technical", { issue: "racing" }) }),
    control("next"),
  ]);
  await control("next");
  await control("tab", { target: 0 });
  await control("tab", { target: 1 });
  await control("visibility", { target: 2, value: "Technical", shared: true });
  const recap = (await guest("read")).view!;
  expect(recap.entries.every((e) => !e.shared && e.author !== "Canary")).toBe(
    true,
  );
  expect(recap.entries.some((e) => e.data.issue === "racing")).toBe(
    saved.status === "fulfilled",
  );
  expect(JSON.stringify(recap.entries)).not.toContain(d.token);
  await expect(guest("own", { token: d.token })).rejects.toThrow();
  await control("reopen", { target: 2 });
  await expect(control("reopen", { target: 2 })).rejects.toThrow();
});
it("suppresses small rating groups, releases only aggregates and reveals appreciation one at a time", async () => {
  const { run, control, guest } = await session();
  for (const uid of ["two", "three"])
    await run("join", { name: "Player", dino: "rex" }, uid);
  await control("next");
  for (const uid of ["kid", "two", "three"])
    await run(
      "save",
      {
        draft: entry("Weather of Our Journey", {
          weather: "Sunny",
          enjoy: "3",
          reason: "happy",
        }),
      },
      uid,
    );
  await control("next");
  await run(
    "save",
    { draft: entry("Support", { issue: "Support test", help: "5" }) },
    "kid",
  );
  await control("next");
  await control("next");
  for (const message of ["one", "two"])
    await run(
      "save",
      { draft: entry("Dino Appreciation", { recipients: "all", message }) },
      "kid",
    );
  await control("next");
  await control("next");
  await control("next");
  expect((await guest("read")).view?.locked).toBe(true);
  const start = (await control("tab", { target: 0 })).view!;
  expect(start.metrics.find((m) => m.label === "enjoy")?.n).toBe("3");
  expect(start.entries.every((e) => !e.data.enjoy && !e.data.weather)).toBe(
    true,
  );
  expect(
    (await control("tab", { target: 1 })).view!.metrics.some(
      (m) => m.label === "help",
    ),
  ).toBe(false);
  await control("tab", { target: 2 });
  await control("tab", { target: 3 });
  for (let i = 1; i <= 2; i++)
    expect(
      (
        await control("visibility", {
          target: 4,
          id: (await run("read")).view!.prep!.sources.filter(
            (e) => e.kind === "Dino Appreciation",
          )[i - 1].id,
          shared: true,
        })
      ).view!.entries.filter((e) => e.kind === "Dino Appreciation"),
    ).toHaveLength(i);
  await expect(control("reveal")).rejects.toThrow();
});
it("enforces closed join, paused saves, stage one requirements and reopening without losing responses", async () => {
  const { guest, control, run } = await session();
  await control("joinAccess");
  await expect(run("check", {}, "outside")).rejects.toThrow();
  await expect(
    run("join", { name: "Sample", dino: "ptero" }, "outside"),
  ).rejects.toThrow();
  await control("joinAccess");
  await control("next");
  await expect(guest("complete", { target: 1 })).rejects.toThrow();
  await control("pause");
  const d = entry("Weather of Our Journey", { weather: "Sunny", enjoy: "4" });
  await guest("save", { draft: d });
  await guest("complete", { target: 1, token: d.token });
  await expect(control("next")).rejects.toThrow();
  await control("resume");
  await control("next");
  await control("reopen", { target: 1 });
  expect((await guest("own", { token: d.token })).own?.data.weather).toBe(
    "Sunny",
  );
  await expect(guest("read", { roomId: "another-room" })).rejects.toThrow();
});
