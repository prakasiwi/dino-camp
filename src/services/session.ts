import type { Command, Result } from "../schemas/game";
const base = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(
  /\/+$/,
  "",
);
const apikey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
export const director =
  globalThis.location?.pathname.replace(/\/$/, "") === "/facilitator";
export const local =
  !base && import.meta.env.DEV && import.meta.env.CAMP_LOCAL_ENABLED === true;
export const prefix =
  "dc:" + (base ?? "rehearsal") + ":" + (director ? "master" : "guest");
type Session = { access_token: string; refresh_token: string; expires: number };
function stored(): Session | undefined {
  return JSON.parse(localStorage.getItem(prefix) || "null");
}
export function logout() {
  localStorage.removeItem(prefix);
  localStorage.removeItem(prefix + ":room");
}
export function hasSession() {
  return !!stored();
}
async function authenticate(email?: string, password?: string) {
  if (!local && (!base || !apikey))
    throw Error(
      "Supabase belum dikonfigurasi. Untuk latihan gunakan npm run rehearsal.",
    );
  const refresh = !email && stored()?.refresh_token;
  const response = await fetch(
    local
      ? "/api/camp"
      : base +
          "/auth/v1/" +
          (email
            ? "token?grant_type=password"
            : refresh
              ? "token?grant_type=refresh_token"
              : "signup"),
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(local ? { "x-rehearsal": "login" } : { apikey }),
      },
      body: JSON.stringify(
        local
          ? { master: director, password }
          : email
            ? { email, password }
            : refresh
              ? { refresh_token: refresh }
              : { data: {} },
      ),
    },
  );
  if (!response.ok)
    throw Error("Sesi gagal. Periksa akun atau konfigurasi Supabase.");
  const value = await response.json();
  if (!value.access_token) throw Error("Sesi tidak tersedia");
  const session = { ...value, expires: Date.now() + value.expires_in * 1000 };
  localStorage.setItem(
    prefix,
    JSON.stringify({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires: session.expires,
    }),
  );
  return session as Session;
}
export const login = (email: string, password: string) =>
  authenticate(email, password);
let pending: Promise<Session> | undefined;
async function session() {
  const current = stored();
  if (current && current.expires > Date.now() + 60000) return current;
  if (director && !current) throw Error("Sesi berakhir");
  return (pending ??= authenticate().finally(() => (pending = undefined)));
}
export async function call(c: Command): Promise<Result> {
  const s = await session();
  const res = await fetch("/api/camp", {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + s.access_token,
    },
    body: JSON.stringify(c),
    signal: AbortSignal.timeout(15000),
  });
  const result = await res.json();
  if (!res.ok) throw Error(result.error || "Camp tidak tersedia");
  return result;
}
// Only invalidation ticks travel on Realtime. Every read rechecks identity.
export function subscribe(id: string, refresh: () => void) {
  if (!base) return;
  const url =
    base.replace(/^http/, "ws") +
    "/realtime/v1/websocket?apikey=" +
    encodeURIComponent(apikey) +
    "&vsn=1.0.0";
  let socket: WebSocket,
    closed = false,
    retry: number,
    beat: number,
    ref = 0;
  const topic = "realtime:camp:" + id;
  function connect() {
    if (closed) return;
    socket = new WebSocket(url);
    function send(topic: string, event: string, payload: unknown) {
      if (socket.readyState === 1)
        socket.send(
          JSON.stringify({ topic, event, payload, ref: String(++ref) }),
        );
    }
    socket.onopen = () => {
      send(topic, "phx_join", {
        config: {
          broadcast: { self: false },
          presence: { key: "" },
          postgres_changes: [
            {
              event: "UPDATE",
              schema: "public",
              table: "camp_ticks",
              filter: "room_id=eq." + id,
            },
          ],
        },
        access_token: stored()?.access_token,
      });
      beat = window.setInterval(() => {
        send("phoenix", "heartbeat", {});
        send(topic, "access_token", { access_token: stored()?.access_token });
      }, 24000);
      refresh();
    };
    socket.onmessage = (e) => {
      if (JSON.parse(e.data).event === "postgres_changes") refresh();
    };
    socket.onclose = () => {
      clearInterval(beat);
      if (!closed) retry = window.setTimeout(connect, 3500);
    };
  }
  connect();
  return () => {
    closed = true;
    clearInterval(beat);
    clearTimeout(retry);
    socket.close();
  };
}
export function secret() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}
