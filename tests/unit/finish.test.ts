import { it, expect } from "vitest";
import { dispatch } from "../../server/service";
import { memoryStore } from "../../server/rehearsal";
import { fixture } from "../../src/review/fixtures";
import { newDraft } from "../../src/features/drafts";
import type { Command } from "../../src/schemas/game";
it("persists progress, isolated grants and revoked stage writes through the command service", async () => {
  const db = memoryStore();
  const call = (op: string, data: Partial<Command> = {}, uid = "moderator") =>
    dispatch(
      db,
      { uid, master: uid === "moderator" },
      { code: "XQ26", op, ...data },
    );
  const control = async (op: string, data: Partial<Command> = {}) =>
    call(op, {
      version: (await call("read")).view!.version,
      confirm: true,
      ...data,
    });
  const guest = (op: string, data: Partial<Command> = {}) =>
    call(op, data, "a");
  await call("create", { config: fixture("Camp Lobby").config });
  for (const uid of ["a", "b"])
    await call("join", { name: "Guest " + uid, dino: "rex" }, uid);
  await control("next");
  await control("next");
  await guest("begin", { target: 2 });
  const d = {
    ...newDraft("Technical", "8".repeat(64)),
    shared: false,
    data: { issue: "Local test" },
  };
  await guest("save", { draft: d });
  await guest("complete", { target: 2, token: d.token });
  const admin = (await call("read")).view!;
  expect(admin.done).toBe(1);
  expect(admin.members.map((m) => m.progress)).toEqual([
    "Finished",
    "Not Started",
  ]);
  expect(
    (await call("read", {}, "b")).view?.members.some((m) => "progress" in m),
  ).toBe(false);
  await expect(call("next", { version: admin.version })).rejects.toThrow();
  const before = (await control("next")).view!;
  expect((await guest("read")).view?.stage).toBe(3);
  await control("reopen", { target: 2 });
  const after = (await guest("read")).view!;
  expect(after).toMatchObject({
    stage: 2,
    suspendedStage: before.stage,
    paused: false,
  });
  await guest("save", {
    draft: { ...d, revision: 1, data: { issue: "Revised" } },
  });
  expect((await control("next")).view?.stage).toBe(before.stage);
  await expect(
    guest("withdraw", { draft: { ...d, revision: 2 } }),
  ).rejects.toThrow();
  await expect(
    guest("save", { draft: { ...d, revision: 2, shared: true } }),
  ).rejects.toThrow();
  expect((await guest("own", { token: d.token })).own?.data.issue).toBe(
    "Revised",
  );
});
