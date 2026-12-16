import { it, expect } from "vitest";
import { randomBytes } from "node:crypto";
import { rehearsal } from "../../server/rehearsal";
import { dispatch } from "../../server/service";
import { execute } from "../../server/camp";
import { createRoom } from "../../server/room";
import { fixture } from "../../src/review/fixtures";
import { teamIds, team } from "../../src/config/team-members";
import { type Command, type Values } from "../../src/schemas/game";
import { changed as dataChanged } from "../../src/features/Retro";
const secret = () => randomBytes(32).toString("hex");
const config = { ...fixture("Camp Lobby").config, limit: 5 };
it("isolates one owner and three guests through early preparation, re-review, reveal, vote and archive", async () => {
  const password = secret(),
    service = rehearsal(password);
  async function connect(master = false) {
    const session = await service.login(master, master ? password : "");
    return async (op: string, c: Partial<Command> = {}) =>
      dispatch(service.db, await service.auth(session.access_token), {
        code: "QA26",
        op,
        ...c,
      });
  }
  const host = await connect(true),
    guests = await Promise.all([connect(), connect(), connect()]);
  const view = async (index = -1) =>
    (await (index < 0 ? host : guests[index])("read")).view!;
  async function act(op: string, c: Partial<Command> = {}) {
    const v = await view();
    return (
      await host(op, {
        version: v.version,
        revision: v.prep!.revision,
        confirm: true,
        ...c,
      })
    ).view!;
  }
  await host("create", { config });
  const ids = await Promise.all(
    guests.map(
      async (g, i) =>
        (
          await g("join", {
            name: "Synthetic " + i,
            dino: ["rex", "trico", "stego"][i],
          })
        ).view!.me,
    ),
  );
  expect(new Set(ids).size).toBe(3);
  await guests[1]("identity", { id: ids[0], name: "Changed", dino: "rex" });
  expect((await view(0)).members.find((x) => x.id === ids[0])!.name).toBe(
    "Synthetic 0",
  );
  await expect(guests[2]("next")).rejects.toThrow();
  const save = async (index: number, kind: string, data: Values) => {
    const draft = { kind, data, revision: 0, shared: false, token: secret() };
    await guests[index]("save", { draft });
    return draft;
  };
  await act("next");
  for (let i = 0; i < 3; i++) {
    const answer = await save(i, "Weather of Our Journey", {
      weather: "Sunny",
      enjoy: "4",
    });
    await guests[i]("complete", { target: 1, token: answer.token });
  }
  await act("next");
  const issue = await save(0, "Technical", { issue: "Original issue" });
  await save(1, "Deadline", { issue: "Another issue" });
  expect(JSON.stringify(await view())).not.toContain("Original issue");
  await act("next");
  const before = await view();
  const refs = before
    .prep!.sources.filter((e) => e.data.issue)
    .map((e) => e.id);
  expect(refs).toHaveLength(2);
  const grouped = await act("record", {
    value: "Group",
    target: 2,
    refs,
    data: { title: "Topic", notes: "Secret notes", finding: "Finding" },
  });
  expect(grouped.version).toBe(before.version);
  expect(JSON.stringify(await view(2))).not.toMatch(
    /Secret notes|Original issue|Topic/,
  );
  const id = grouped.prep!.items[0].id;
  await act("reviewed", { target: 2 });
  await act("reopen", { target: 2 });
  await guests[0]("save", {
    draft: { ...issue, revision: 1, data: { issue: "Updated issue" } },
  });
  const changed = await view();
  expect(changed.suspendedStage).toBe(before.stage);
  expect(changed.stage).toBe(2);
  expect(dataChanged(changed, 2)).toBe(true);
  expect(changed.prep!.items[0]).toMatchObject({
    stale: true,
    data: { notes: "Secret notes" },
  });
  await act("next");
  await act("record", {
    target: 2,
    value: "Improvement",
    refs,
    data: { title: "Synthetic improvement" },
  });
  await save(0, "My Team", { story: "Story A" });
  await save(1, "My Team", { story: "Story B" });
  const decline = "Tidak ada yang ingin saya bagikan";
  const choice = await save(2, decline, { decline });
  await guests[2]("complete", { token: choice.token, target: 3 });
  await act("next");
  await save(1, "Dino Appreciation", {
    message: "Thanks",
    recipients: teamIds.slice(0, 2).join(","),
  });
  await act("next");
  await save(2, "Learning Seed", { topic: "Practice" });
  await act("next");
  await save(0, "My Wish for 2027", { wish: "Wish pending" });
  await act("next");
  expect((await view(2)).entries).toEqual([]);
  expect((await view(2)).locked).toBe(true);
  expect((await view(1)).opened).toEqual([]);
  await expect(guests[0]("save", { draft: issue })).rejects.toThrow();
  await act("tab", { target: 0 });
  await act("tab", { target: 1 });
  await expect(act("publish", { id })).rejects.toThrow();
  await act("reviewed", { target: 2 });
  for (const ref of refs)
    await act("visibility", { target: 2, id: ref, shared: true });
  await act("publish", { id });
  expect(JSON.stringify(await view(2))).toContain("Updated issue");
  expect(JSON.stringify(await view(2))).not.toContain("Secret notes");
  await act("tab", { target: 2 });
  const stories = (await view()).prep!.sources.filter(
    (e) => e.kind === "My Team",
  );
  await act("visibility", {
    target: 3,
    id: stories.find((e) => e.data.story === "Story A")!.id,
    shared: true,
  });
  expect(JSON.stringify(await view(2))).not.toMatch(
    /Story B|Tidak ada yang|Wish pending/,
  );
  await act("tab", { target: 3 });
  await act("visibility", {
    target: 4,
    value: "Dino Appreciation",
    shared: true,
  });
  expect(JSON.stringify(await view(0))).toContain(team[1].name);
  await act("tab", { target: 4 });
  await act("tab", { target: 5 });
  await expect(
    guests[1]("vote", { refs: [], token: secret() }),
  ).rejects.toThrow();
  const voting = await act("voteOpen");
  const source = voting.records.find((i) => i.type === "Improvement")!.id;
  await Promise.all(
    guests.map((g) => g("vote", { refs: [source], token: secret() })),
  );
  expect((await view()).prep!.votes).toBe(3);
  expect((await view(1)).results).toBeNull();
  expect((await act("actions")).results![source]).toBe(3);
  const plan = await act("record", {
    value: "Action",
    target: 2,
    refs: [],
    data: { title: "Next practice", objective: "Pilot", source },
  });
  expect(JSON.stringify(await view(0))).not.toContain("Next practice");
  await act("publish", {
    id: plan.prep!.items.find((i) => i.type === "Action")!.id,
  });
  expect(JSON.stringify(await view(0))).toContain("Next practice");
  await act("visibility", {
    target: 6,
    value: "My Wish for 2027",
    shared: true,
  });
  await act("end");
  expect((await view(2)).phase).toBe("ending");
  await expect(
    guests[2]("export", { value: "Archive", confirm: true }),
  ).rejects.toThrow();
  const summary = await host("export", {
    value: "Summary",
    refs: ["Personal", "Discussion", "Action Plan", "Wishes"],
  });
  expect(JSON.stringify(summary)).not.toMatch(
    /Story A|Story B|Secret notes|Wish pending/,
  );
  const archive = await host("export", { value: "Archive", confirm: true });
  expect(JSON.stringify(archive)).toContain("Secret notes");
  expect(JSON.stringify(archive)).not.toContain(issue.token);
});
it("expires overlapping announcements independently without replay", () => {
  const a = { uid: "host", master: true },
    r = createRoom(a, config);
  const send = (value: string, now: number) =>
    execute(r, a, { op: "announce", value, version: r.version }, now);
  send("Early", 100);
  send("Later", 600);
  expect(
    execute(r, a, { op: "read" }, 5101).view!.notices?.map((n) => n.text),
  ).toEqual(["Later"]);
  expect(execute(r, a, { op: "read" }, 5601).view!.notices).toEqual([]);
});

it("moves, merges and detaches references without rewriting participant entries", () => {
  const a = { uid: "a", master: true },
    g = { uid: "g", master: false },
    r = createRoom(a, config);
  const act = (op: string, c: Partial<Command> = {}) =>
    execute(r, a, {
      op,
      target: 2,
      confirm: true,
      version: r.version,
      revision: r.prep?.revision ?? 0,
      ...c,
    }).view!;
  execute(r, g, { op: "join", name: "Example", dino: "rex" });
  act("next");
  act("next");
  const drafts = ["Alpha", "Beta", "Gamma"].map((issue) => ({
    kind: "Deadline",
    data: { issue },
    shared: true,
    revision: 0,
    token: secret(),
  }));
  drafts.forEach((draft) => execute(r, g, { op: "save", draft }));
  act("next");
  const initial = structuredClone(r.snapshot);
  const [x, y, z] = drafts.map(
    (d) => r.snapshot.find((e) => e.data.issue === d.data.issue)!.id,
  );
  const add = (title: string, refs: string[], id?: string, merge?: string) =>
    act("record", { value: "Group", data: { title }, refs, id, merge });
  const first = add("First", [x, y]).prep!.items[0].id;
  const second = add("Other", [y, z]).prep!.items[1].id;
  expect(r.prep!.items[0].refs).toEqual([x]);
  expect(() => act("remove", { id: first, revision: 0 })).toThrow();
  add("United", [x], first, second);
  expect(r.prep!.items).toHaveLength(1);
  expect(r.snapshot).toEqual(initial);
  act("reopen");
  execute(r, g, { op: "withdraw", draft: { ...drafts[1], revision: 1 } });
  execute(r, g, {
    op: "save",
    draft: { ...drafts[0], shared: false, revision: 1 },
  });
  expect(r.prep!.items[0].refs).toEqual([z]);
  expect(r.snapshot.some((e) => [x, y].includes(e.id))).toBe(false);
  act("next");
  act("remove", { id: first });
  expect(r.snapshot).toHaveLength(2);
  expect(r.prep!.items).toHaveLength(0);
});
