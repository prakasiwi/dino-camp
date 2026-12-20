import { setTimeout as schedule } from "node:timers";
import { check, type Command, type Result } from "../src/schemas/game.js";
import {
  canJoin,
  presence,
  createRoom,
  roomCode,
  summary,
  settle,
  type Actor,
  type Room,
} from "./room.js";
import { execute } from "./camp.js";
import { scopedReport } from "./report.js";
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
  const join = ["join", "check", "continueCamp"].includes(c.op);
  if (join) check(!a.master && c.id === undefined);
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
    if (i) await new Promise(resolve => setTimeout(resolve, 10 + Math.random() * 80));
    const row = await db.load(code);
    check(row, "Camp tidak tersedia");
    const { body: r, revision } = row;
    check(!c.roomId || c.roomId === r.id, "Camp tidak tersedia");
    // Do not let a guessed code drive even a deadline settlement.
    const member = r.members[a.uid];
    if (c.op === "continueCamp") check(member && c.roomId === r.id, "Akses Camp ditutup");
    check(a.master ? r.ownerId === a.uid : join || Object.hasOwn(r.members, a.uid),
      "Camp tidak tersedia");
    const now = Date.now();
    if (settle(r, now)) {
      await db.commit(r, revision, false);
      continue;
    }
    if (c.op === "check") {
      if (!member) {
        canJoin(r);
        return { config: r.config };
      }
      execute(r, a, { op: "read" }, now);
      return {
        recovery: {
          roomId: r.id, code: r.code, camp: r.config.name,
          name: member.name, dino: member.dino, stage: r.stage,
          completed: r.phase === "ended",
        },
      };
    }
    if (c.op === "leave" || (c.op === "ping" && c.connection !== undefined)) {
      check(!a.master && member && c.roomId === r.id && !c.id);
      execute(r, a, {op:"read"}, now);
      if (!presence(r,member,c,now) || await db.commit(r,revision,false)) return {};
      continue;
    }
    if (c.op === "continueCamp") {
      // Revalidate the membership and current room on every revision retry.
      if (c.connection !== undefined) presence(r,member,c,now);
      else member.seen = now;
      const result = execute(r, a, { op: "read" }, now);
      if (await db.commit(r, revision, false)) return result;
      continue;
    }
    if (c.op === "export") {
      const scope = c.value ?? "Summary";
      check(c.refs === undefined || (Array.isArray(c.refs) && c.refs.every(x => typeof x === "string")));
      check(
        a.master &&
          r.ownerId === a.uid &&
          ["Summary", "Journal", "Archive"].includes(scope),
      );
      check(
        scope === "Archive"
          ? c.confirm === true
          : r.opened.length || r.phase === "ended" || (scope === "Journal" && !!r.ending),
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
    if (c.op === "join" && c.connection !== undefined) {
      presence(r,r.members[a.uid],c,now);
      result.view = execute(r,a,{op:"read"},now).view;
    }
    if (
      c.op === "read" ||
      c.op === "own" ||
      (existing && c.connection === undefined) ||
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

  }
  throw Error("Camp sibuk. Coba simpan lagi.");
}
