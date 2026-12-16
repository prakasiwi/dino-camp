import { setTimeout as schedule } from "node:timers";
import { check, type Command, type Result } from "../src/schemas/game";
import {
  canJoin,
  createRoom,
  roomCode,
  summary,
  settle,
  type Actor,
  type Room,
} from "./room";
import { execute } from "./camp";
import { scopedReport } from "./report";
export type Row = { body: Room; revision: number };
export interface Store {
  load(code: string): Promise<Row | undefined>;
  list(uid: string): Promise<Room[]>;
  commit(room: Room, revision: number, drop: boolean): Promise<boolean>;
  limit(key: string, max: number): Promise<boolean>;
}
// A warm process can persist completion even if all browsers disconnect.
// The stored deadline is authoritative when a function instance is suspended.
async function finalize(db: Store, code: string, eventId: string) {
  for (let retry = 0; retry < 5; retry++) {
    const row = await db.load(code);
    if (
      !row ||
      row.body.ending?.id !== eventId ||
      !settle(row.body, Date.now())
    )
      return;
    if (await db.commit(row.body, row.revision, false)) return;
  }
}
export async function dispatch(
  db: Store,
  a: Actor,
  c: Command,
): Promise<Result> {
  check(a.uid && c && typeof c.op === "string");
  const join = ["join", "check"].includes(c.op);
  check(
    await db.limit(
      a.uid + (join ? ":join" : c.op === "react" ? ":reaction" : ":api"),
      join ? 20 : c.op === "react" ? 180 : 300,
    ),
    "Terlalu banyak percobaan. Tunggu satu menit.",
  );
  if (c.op === "list") {
    check(a.master);
    return {
      rooms: (await db.list(a.uid))
        .filter((r) => r.ownerId === a.uid)
        .map((r) => {
          settle(r, Date.now());
          return summary(r);
        }),
    };
  }
  if (c.op === "create") {
    check(a.master && c.config);
    for (let i = 0; i < 5; i++) {
      const r = createRoom(a, c.config, c.code);
      if (await db.commit(r, 0, false)) return execute(r, a, { op: "read" });
      check(!c.code, "Kode sudah digunakan");
    }
    throw Error("Coba lagi");
  }
  const code = roomCode(c.code);
  for (let i = 0; i < 12; i++) {
    const row = await db.load(code);
    check(row, "Camp tidak tersedia");
    const { body: r, revision } = row;
    check(!c.roomId || c.roomId === r.id, "Camp tidak tersedia");
    const now = Date.now();
    if (settle(r, now)) {
      await db.commit(r, revision, false);
      continue;
    }
    if (c.op === "check") {
      check(!a.master);
      if (!r.members[a.uid]) canJoin(r);
      else execute(r, a, { op: "read" });
      return { config: r.config };
    }
    if (c.op === "export") {
      const scope = c.value ?? "Summary";
      check(
        a.master &&
          r.ownerId === a.uid &&
          ["Summary", "Journal", "Archive"].includes(scope),
      );
      check(
        scope === "Archive"
          ? c.confirm === true
          : r.opened.length || r.phase === "ended",
      );
      return {
        report: scopedReport(r, scope, c.refs ?? [], c.confirm === true),
      };
    }
    if (c.op === "delete") {
      check(
        a.master &&
          r.ownerId === a.uid &&
          c.confirm === true &&
          c.version === r.version,
      );
      if (await db.commit(r, revision, true)) return {};
      continue;
    }
    const existing = c.op === "join" && r.members[a.uid];
    const starting = c.op === "end" && !r.ending;
    const result = execute(r, a, c, now);
    if (
      c.op === "read" ||
      c.op === "own" ||
      existing ||
      (await db.commit(r, revision, false))
    ) {
      if (starting && r.ending) {
        const { id, until } = r.ending;
        schedule(
          () => {
            void finalize(db, code, id).catch(() => {
              /* Next authorized read retries settlement. */
            });
          },
          Math.max(1, until - Date.now() + 50),
        ).unref();
      }
      return result;
    }
    await new Promise((resolve) =>
      setTimeout(resolve, 10 + Math.random() * 80),
    );
  }
  throw Error("Camp sibuk. Coba simpan lagi.");
}
