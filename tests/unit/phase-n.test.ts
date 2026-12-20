import { it, expect } from "vitest";
import { randomBytes } from "node:crypto";
import { createRoom, digest, ownership } from "../../server/room";
import { execute } from "../../server/camp";
import { scopedReport } from "../../server/report";
import { fixture } from "../../src/review/fixtures";
import { forms, type Command, type Values } from "../../src/schemas/game";
import { groups, fields } from "../../src/schemas/journal";
function setup() {
  const host = { master: true, uid: "host" },
    r = createRoom(host, fixture("Camp Lobby").config);
  const act = (op: string, args: Partial<Command> = {}) =>
    execute(r, host, { op, version: r.version, confirm: true, ...args }).view!;
  const guest = (uid: string, op = "read", args: Partial<Command> = {}) =>
    execute(r, { master: false, uid }, { op, ...args });
  const ids = ["one", "two", "three"];
  for (const uid of ids) guest(uid, "join", { name: uid, dino: "rex" });
  const save = (uid: string, kind: string, data: Values) => {
    const draft = {
      token: randomBytes(32).toString("hex"),
      revision: 0,
      shared: false,
      kind,
      data,
    };
    guest(uid, "save", { draft });
    return draft;
  };
  act("next");
  return { act, guest, r, save, ids };
}
it("keeps notes private across reopen, CAS conflicts, explicit reveal and export scopes", () => {
  const { act, r, guest, save } = setup();
  const note = { revision: 0, target: 2, shared: false, value: "internal" };
  expect(() => act("note", note)).toThrow();
  act("next");
  save("two", "Workload", { issue: "Backlog" });
  act("next");
  const version = r.version;
  expect(act("note", note).notes?.[2].text).toBe("internal");
  expect(r.version).toBe(version);
  expect(() => act("note", note)).toThrow();
  expect(() => guest("one", "note", { ...note, revision: 1 })).toThrow();
  expect(JSON.stringify(guest("one"))).not.toContain("internal");
  expect(JSON.stringify(scopedReport(r, "Archive", [], true))).toContain(
    "internal",
  );
  act("note", { ...note, revision: 1, value: "Plan together", shared: true });
  while (r.stage < 7) act("next");

  act("visibility", {
    target: 2,
    value: "Workload",
    shared: true,
    revision: 0,
  });
  act("tab", { target: 0 });
  const summary = () =>
    JSON.stringify(scopedReport(r, "Summary", ["Project Issues"], false));
  expect(summary()).not.toContain("Plan together");
  expect(JSON.stringify(guest("one"))).not.toMatch(/Plan together|Backlog/);
  act("tab", { target: 1 });
  expect(guest("one").view!.entries[0].data.issue).toBe("Backlog");
  expect(guest("one").view!.notes?.[2].text).toBe("Plan together");
  expect(summary()).toContain("Plan together");
  act("note", { ...note, revision: 2, value: "Plan together" });
  expect(summary()).not.toContain("Plan together");
  expect(guest("one").view!.notes?.[2]).toBeUndefined();
  expect(act("note", { ...note, revision: 3, value: "" }).notes?.[2].text).toBe(
    "",
  );
});
it("counts one rating per participant and metric, preserving separate legacy ratings", () => {
  const { act, save, r, ids, guest } = setup();
  act("next");
  const legacy = "Workload & Support";
  expect(() => save("one", legacy, { workload: "5" })).toThrow();
  r.members.one.issued.push(legacy);
  const legacyRating = randomBytes(32).toString("hex");
  r.responses[digest(legacyRating)] = {
    ownership: ownership(r, r.members.one, legacyRating),
    kind: legacy,
    data: { workload: "1", help: "5" },
    revision: 1,
    shared: false,
    author: "Alias",
    dino: "rex",
    deleted: false,
  };
  for (const id of ids.slice(1)) {
    save(id, "Workload", { issue: "First", workload: "2" });
    save(id, "Workload", { issue: "Second", workload: "4" });
    save(id, "Support", { issue: "Help", help: "2" });
  }
  const p = act("next").prep!;
  expect(p.metrics).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ label: "workload", average: "3.00", n: "3" }),
      expect.objectContaining({ label: "help", average: "3.00", n: "3" }),
    ]),
  );
  expect(JSON.stringify(p.sources)).not.toMatch(/"help"|"workload"/);
  expect(
    groups([...p.sources, ...p.sources], 1).find(
      ([name]) => name === "Workload",
    )![1],
  ).toHaveLength(4);
  expect(groups(p.sources, 4)).toHaveLength(0);
  act("reopen", { target: 2 });
  guest("one", "save", {
    legacyRating,
    draft: {
      kind: "Workload",
      data: { issue: "New story", workload: "4" },
      token: randomBytes(32).toString("hex"),
      revision: 0,
      shared: false,
    },
  });
  act("next");
  expect(r.metrics.find((x) => x.label === "workload")).toMatchObject({
    n: "3",
    average: "4.00",
  });
  expect(r.metrics.find((x) => x.label === "help")).toMatchObject({
    n: "3",
    average: "3.00",
  });
  expect(r.responses[digest(legacyRating)].data.workload).toBe("1");
});
it("keeps saved weather, aliases and private metric labels without exposing scores", () => {
  const { act, save, ids, r } = setup();
  for (const id of ids)
    save(id, "Weather of Our Journey", {
      weather: "Stormy",
      reason: "Synthetic",
      enjoy: "3",
    });
  expect(() =>
    save(ids[0], "Weather of Our Journey", { weather: "Sunny", enjoy: "5" }),
  ).toThrow();
  const p = act("next").prep!;
  expect(p.metrics).toContainEqual({ tab: "0", label: "Stormy", n: "3" });
  expect(
    p.sources.every(
      (e) => e.weather === "Stormy" && !e.data.enjoy && !ids.includes(e.author),
    ),
  ).toBe(true);
  expect(p.sources.map((e) => e.dino).sort()).toEqual(
    Object.values(r.responses)
      .map((e) => e.dino)
      .sort(),
  );
  expect(
    fields("Workload", { issue: "Example", workload: "4", private_id: "a" }),
  ).toEqual([
    ["Kendala", "Example"],
    ["Workload Rating", "4/5"],
  ]);
  expect(
    forms
      .find((x) => x.name === "Project Innovation")!
      .fields.map((f) => f.key),
  ).not.toContain("url");
});

it("preserves legacy candidate voting when explicitly invoked", () => {
  const { act, r, save } = setup();
  act("next");
  save("one", "Technical", { issue: "Demo" });
  while (r.stage < 7) act("next");

  for (let target = 0; target < 6; target++) act("tab", { target });
  expect(() => act("actions")).toThrow();
  const p = act("record", {
    target: 2,
    value: "Improvement",
    refs: [r.snapshot[0].id],
    revision: 0,
    data: { title: "Synthetic candidate" },
  });
  expect(act("voteOpen", { revision: p.prep!.revision }).phase).toBe("voting");
});
