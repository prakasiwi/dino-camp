import { it, expect } from "vitest";
import { createRoom } from "../../server/room";
import { execute } from "../../server/camp";
import type { Command } from "../../src/schemas/game";
const owner = { uid: "master", master: true },
  guest = { uid: "guest", master: false };
const config = {
  name: "Test",
  edition: "2026",
  description: "",
  late: true,
  duration: 60,
  limit: 0,
  music: true,
  sfx: true,
};
export function setup() {
  const r = createRoom(owner, config, "aa12");
  const act = (op: string, c: Partial<Command> = {}) =>
    execute(r, owner, { op, version: r.version, ...c });
  const send = (op: string, c: Partial<Command> = {}) =>
    execute(r, guest, { op, ...c });
  send("join", { dino: "rex", name: "Blue" });
  return { r, act, send };
}
it("isolates owners, guests and public presence; permits duplicate dinos and late join", () => {
  const { r, act, send } = setup();
  expect(() =>
    execute(r, { ...owner, uid: "other" }, { op: "read" }),
  ).toThrow();
  expect(() => send("next")).toThrow();
  act("next");
  expect(() => send("identity", { name: "Red", dino: "rex" })).toThrow();
  const view = execute(
    r,
    { uid: "late", master: false },
    { op: "join", dino: "rex", name: "Late" },
  ).view!;
  expect(view.members).toHaveLength(2);
  expect(view.stage).toBe(1);
  expect(JSON.stringify(view)).not.toContain("issued");
  expect(() => act("next")).toThrow();
  act("pause");
  act("extend", { target: 2 });
  act("resume");
  expect(execute(r, owner, { op: "read" }, r.until + 999).view?.stage).toBe(1);
});
