import { validPublicConfig } from "../config/supabase";
import type { Command, Result } from "../schemas/game";
const base = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(
  /\/+$/,
  "",
);
const apikey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
export const director =
  globalThis.location?.pathname.replace(/\/$/, "") === "/facilitator";
export const local =
  !base && import.meta.env.DEV && import.meta.env.CAMP_LOCAL_ENABLED === true;
export const prefix =
  "dc:" + (base ?? "rehearsal") + ":" + (director ? "master" : "guest");
type Session = { access_token: string; refresh_token: string; expires: number };
function stored(): Session | undefined {
  try {
    const s = JSON.parse(localStorage.getItem(prefix) || "null");
    if (typeof s?.access_token === "string" && s.access_token && Number.isFinite(s.expires)
        && (s.refresh_token === undefined || typeof s.refresh_token === "string")) return s;
  } catch {
    // Do not replace damaged credentials with a new identity during recovery.
  }
  return undefined;
}
export function forgetRoomRoute() {
  localStorage.removeItem(prefix + ":room");
}
export function logout() {
  localStorage.removeItem(prefix);
  forgetRoomRoute();
}
export function hasSession() {
  return !!stored();
}
async function authenticate(email?: string, password?: string) {
  if (!local && !validPublicConfig(base, apikey))
    throw Error(
      "Konfigurasi Supabase di browser tidak valid. Periksa .env.local, jalankan ulang npm run dev dan buka URL Local dari Vite.",
    );
  const previous = localStorage.getItem(prefix);
  const refresh = !email && stored()?.refresh_token;
  if (!email && previous !== null && !refresh) throw Error("Sesi berakhir");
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
      signal: AbortSignal.timeout(15000),
      method: "POST",
      redirect: "error",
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
  if (response.status === 429 || response.status >= 500)
    throw Error("Database tidak tersedia. Coba lagi nanti.");
  if (!response.ok)
    throw Error("Sesi gagal. Periksa akun atau konfigurasi Supabase.");
  const value = await response.json();
  if (!value.access_token) throw Error("Sesi tidak tersedia");
  const session = { ...value, expires: Date.now() + value.expires_in * 1000 };
  if (director && email) {
    const role = await fetch("/api/camp", {
      signal: AbortSignal.timeout(15000), method: "POST", redirect: "error", cache: "no-store",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
      body: JSON.stringify({ op: "list" }),
    });
    if (role.status >= 500 || role.status === 429) throw Error("Database tidak tersedia");
    if (!role.ok || !Array.isArray((await role.json()).rooms)) throw Error("Sesi gagal. Periksa akun atau konfigurasi Supabase.");
  }
  if (!email && localStorage.getItem(prefix) !== previous) throw Error("Sesi berubah. Muat ulang.");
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
async function session(join: boolean, rejected?: string) {
  const current = stored();
  if (current && current.access_token !== rejected && current.expires > Date.now() + 60000) return current;
  if (!current && (director || !join)) throw Error("Sesi berakhir");
  const renew = async () => {
    const latest = stored();
    if (latest && latest.access_token !== rejected && latest.expires > Date.now() + 60000) return latest;
    if (current && !latest) throw Error("Sesi berakhir");
    return authenticate();
  };
  async function lockedRenew(): Promise<Session> {
    if (globalThis.navigator?.locks) return await navigator.locks.request(prefix, renew);
    return renew();
  }
  return (pending ??= lockedRenew().finally(() => (pending = undefined)));
}
export async function call(c: Command): Promise<Result> {
  const preview = !local && !director && c.op === "check" && !stored();
  const s = preview ? undefined : await session(c.op === "join" || (local && c.op === "check"));
  return send(c, s, true);
}

async function send(c: Command, s: Session | undefined, retry: boolean): Promise<Result> {
  const started = performance.now();
  const res = await fetch("/api/camp", {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(s ? { Authorization: "Bearer " + s.access_token } : {}),
    },
    redirect: "error",
    keepalive: c.op === "leave",
    body: JSON.stringify(c),
    signal: AbortSignal.timeout(15000),
  });
  const result = await res.json();
  if (!res.ok && result.error === "Sesi berakhir" && retry && !director && !local && s?.refresh_token) {
    const renewed = await session(false, s.access_token);
    return send(c, renewed, false);
  }
  if (!res.ok) throw Error(result.error || "Camp tidak tersedia");
  // Approximate transit time for a snapshot read, excluding session refresh.
  if (c.op === "read" && result.view)
    result.view.now += Math.round(Math.min(1000, (performance.now()-started)/2));
  return result;
}
// Only invalidation ticks travel on Realtime. Every read rechecks identity.
export function subscribe(id: string, refresh: () => void) {
  if (!base || !validPublicConfig(base, apikey)) return;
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
    const current = socket;
    let heartbeatRef: string | undefined;
    let lastToken = stored()?.access_token;
    function send(topic: string, event: string, payload: unknown) {
      if (socket.readyState === 1)
        socket.send(
          JSON.stringify({ topic, event, payload, ref: String(++ref) }),
        );
    }
    socket.onopen = () => {
      if (closed || current !== socket) return;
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
        access_token: lastToken,
      });
      beat = window.setInterval(() => {
        if (heartbeatRef) return current.close();
        send("phoenix", "heartbeat", {});
        heartbeatRef = String(ref);
        const token = stored()?.access_token;
        if (token && token !== lastToken) {
          send(topic, "access_token", { access_token: token });
          lastToken = token;
        }
      }, 24000);
      refresh();
    };
    socket.onmessage = (e) => {
      if (closed || current !== socket) return;
      const {event,payload,ref: reply} = JSON.parse(e.data);
      if (event === "phx_reply" && reply === heartbeatRef) heartbeatRef = undefined;
      if (event === "postgres_changes") refresh();
      if (event === "phx_error" || event === "phx_close" ||
          (event === "system" && payload?.status === "error") ||
          (event === "phx_reply" && payload?.status === "error")) socket.close();
    };
    socket.onclose = () => {
      if (current !== socket) return;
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
