// Synthetic rehearsal only. No public auth fallback.
import type { Store, Row } from "./service";
import type { Actor } from "./room";
import { randomUUID } from "node:crypto";
import { check } from "../src/schemas/game";
export function memoryStore(): Store {
  const rows = new Map<string, Row>(),
    limits = new Map<string, { period: number; hits: number }>();
  return {
    async load(code) {
      return structuredClone(rows.get(code));
    },
    async list(uid) {
      return Array.from(rows.values())
        .filter((x) => x.body.ownerId === uid)
        .map((x) => structuredClone(x.body));
    },
    async commit(room, revision, drop) {
      const old = rows.get(room.code);
      if ((old?.revision ?? 0) !== revision || (old && room.id !== old.body.id))
        return false;
      if (drop) rows.delete(room.code);
      else
        rows.set(room.code, {
          body: structuredClone(room),
          revision: revision + 1,
        });
      return true;
    },
    async limit(key, max) {
      const period = Math.floor(Date.now() / 60000);
      const prev = limits.get(key);
      const hits = prev?.period === period ? prev.hits + 1 : 1;
      limits.set(key, { period, hits });
      return hits <= max;
    },
  };
}
export function rehearsal(password: string) {
  const sessions = new Map<string, Actor>();
  const db = memoryStore();
  return {
    db,
    auth: async (token: string) => {
      const actor = sessions.get(token);
      check(actor, "Sesi berakhir");
      return actor;
    },
    async login(master: boolean, input: string) {
      if (master)
        check(
          (await db.limit("login", 10)) &&
            password.length >= 12 &&
            input === password,
        );
      const token = randomUUID();
      sessions.set(token, { uid: master ? "director" : randomUUID(), master });
      return { access_token: token, expires_in: 86400 };
    },
  };
}
