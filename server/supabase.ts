import { check } from "../src/schemas/game.js";
import type { Store, Row } from "./service.js";
import { databaseConfig } from "./config.js";

async function request(url: string, init: RequestInit) {
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(10000) });
  } catch {
    throw Error("Database tidak tersedia. Periksa koneksi Supabase.");
  }
}

async function identity(token: string) {
  const { base, publishable } = databaseConfig();
  check(token && !token.startsWith("sb_"), "Sesi berakhir");
  const res = await request(base + "/auth/v1/user", {
    redirect: "error",
    headers: {
      apikey: publishable,
      Authorization: "Bearer " + token,
    },
  });
  check(res.status < 500 && res.status !== 429, "Database tidak tersedia");
  check(res.ok, "Sesi berakhir");
  const user = await res.json();
  check(user.id);
  return user;
}

// Anonymous Auth and the protected database role are the only admission paths.
export async function authenticate(token: string) {
  const user = await identity(token);
  const uid = String(user.id);
  if (user.is_anonymous === true) return { uid, master: false };
  check(user.email_confirmed_at, "Sesi berakhir");
  const { base, publishable } = databaseConfig();
  const role = await request(base + "/rest/v1/rpc/camp_is_master", {
    method: "POST",
    redirect: "error",
    headers: { apikey: publishable, Authorization: "Bearer " + token,
      "Content-Type": "application/json" },
    body: "{}",
  });
  check(role.ok, "Database tidak tersedia");
  check((await role.json()) === true, "Sesi berakhir");
  return { uid, master: true };
}
async function rest(path: string, method = "GET", body?: unknown) {
  const { base, secret } = databaseConfig();
  const res = await request(base + "/rest/v1/" + path, {
    method,
    redirect: "error",
    headers: {
      apikey: secret,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify(body),
  });
  if (res.status === 409) return [];
  check(res.ok, "Database tidak tersedia");
  return res.json();
}
export const database: Store = {
  async load(code) {
    return (await rest("camp_rooms?select=body,revision&code=eq." + code))[0];
  },
  async list(uid) {
    return (
      await rest("camp_rooms?select=body&owner_id=eq." + encodeURIComponent(uid))
    ).map((x: Row) => x.body);
  },
  async commit(room, revision, drop) {
    const path = revision
      ? "camp_rooms?id=eq." + room.id + "&revision=eq." + revision
      : "camp_rooms";
    const result = await rest(
      path + (revision ? "&" : "?") + "select=id",
      drop ? "DELETE" : revision ? "PATCH" : "POST",
      drop
        ? undefined
        : {
            body: room,
            id: room.id,
            owner_id: room.ownerId,
            code: room.code,
            revision: revision + 1,
          },
    );
    return result.length === 1;
  },
  async limit(k, maximum) {
    return (await rest("rpc/camp_limit", "POST", { k, maximum })) === true;
  },
};
