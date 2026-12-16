import { check } from "../src/schemas/game";
import type { Store, Row } from "./service";
const base = () => process.env.VITE_SUPABASE_URL?.replace(/\/+$/, "");

export async function authenticate(token: string) {
  check(
    base() &&
      process.env.VITE_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    "Database tidak tersedia",
  );
  const res = await fetch(base() + "/auth/v1/user", {
    headers: {
      apikey: process.env.VITE_SUPABASE_ANON_KEY!,
      Authorization: "Bearer " + token,
    },
  });
  check(res.ok, "Sesi berakhir");
  const user = await res.json();
  check(user.id);
  return {
    uid: String(user.id),
    master:
      !user.is_anonymous &&
      !!user.email_confirmed_at &&
      user.app_metadata?.camp_master === true,
  };
}
async function rest(path: string, method = "GET", body?: unknown) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  check(base() && key, "Database tidak tersedia");
  const res = await fetch(base() + "/rest/v1/" + path, {
    method,
    headers: {
      apikey: key,
      ...(key.startsWith("sb_secret_")
        ? {}
        : { Authorization: "Bearer " + key }),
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
    return (await rest("camp_rooms?code=eq." + code))[0];
  },
  async list(uid) {
    return (
      await rest("camp_rooms?owner_id=eq." + encodeURIComponent(uid))
    ).map((x: Row) => x.body);
  },
  async commit(room, revision, drop) {
    const path = revision
      ? "camp_rooms?id=eq." + room.id + "&revision=eq." + revision
      : "camp_rooms";
    const result = await rest(
      path,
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
