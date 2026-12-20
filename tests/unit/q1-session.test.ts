import { afterEach, expect, it, vi } from "vitest";
import { projectUrl } from "../../src/config/supabase";

const publicKey = "sb_publishable_" + "p".repeat(30);
function setup() {
  vi.resetModules();
  vi.stubEnv("VITE_SUPABASE_URL", projectUrl);
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", publicKey);
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => storage.set(k, v),
    removeItem: (k: string) => storage.delete(k),
  });
  const send = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(
    async () =>
      Response.json({ access_token: "synthetic-session", expires_in: 3600 }),
  );
  vi.stubGlobal("fetch", send);
  return send;
}
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});
it("uses the publishable key for guest Auth and a separate user session for camp commands", async () => {
  const send = setup();
  const { call } = await import("../../src/services/session");
  await call({ op: "join", code: "DEMO", dino: "rex", name: "Test" });
  expect(send.mock.calls[0][0]).toBe(projectUrl + "/auth/v1/signup");
  expect(send.mock.calls[0][1].headers).toMatchObject({ apikey: publicKey });
  expect(send.mock.calls[0][1].headers).not.toHaveProperty("Authorization");
  expect(send.mock.calls[1][0]).toBe("/api/camp");
  expect(send.mock.calls[1][1].headers).toMatchObject({
    Authorization: "Bearer synthetic-session",
  });
  expect(send.mock.calls[1][1].headers).not.toHaveProperty("apikey");
});
it("keeps the Realtime client key separate from the join token and closes on unsubscribe", async () => {
  const send = setup();
  const { login, subscribe } = await import("../../src/services/session");
  await login("synthetic@example.invalid", "synthetic");
  expect(send.mock.calls[0][1].headers).toMatchObject({ apikey: publicKey });
  const sockets: FakeSocket[] = [];
  class FakeSocket {
    readyState = 1;
    send = vi.fn();
    close = vi.fn();
    onopen?: () => void;
    constructor(public url: string) {
      sockets.push(this);
    }
  }
  vi.stubGlobal("WebSocket", FakeSocket);
  vi.stubGlobal("window", globalThis);
  const stop = subscribe("synthetic", vi.fn());
  const [socket] = sockets;
  try {
    socket.onopen?.();
    expect(new URL(socket.url).searchParams.get("apikey")).toBe(publicKey);
    expect(JSON.parse(socket.send.mock.calls[0][0]).payload.access_token).toBe(
      "synthetic-session",
    );
  } finally {
    stop?.();
  }
  expect(socket.close).toHaveBeenCalledOnce();
});
it("does not transmit credentials to another project or open a socket", async () => {
  const send = setup();
  vi.stubEnv("VITE_SUPABASE_URL", "https://example.invalid");
  const { login, subscribe } = await import("../../src/services/session");
  await expect(login("synthetic@example.invalid", "synthetic")).rejects.toThrow(
    "Supabase",
  );
  expect(subscribe("synthetic", vi.fn())).toBeUndefined();
  expect(send).not.toHaveBeenCalled();
});

it("distinguishes temporary Auth unavailability from a rejected login", async () => {
  const send = setup();
  send.mockResolvedValueOnce(new Response(null, { status: 503 }));
  const { login } = await import("../../src/services/session");
  await expect(login("synthetic@example.invalid", "synthetic")).rejects.toThrow(
    "Database tidak tersedia",
  );
  expect(send).toHaveBeenCalledTimes(1);
});

it("checks a room without creating a guest and never signs up on a recovery read",async()=>{
  const send=setup();
  const {call}=await import("../../src/services/session");
  await call({op:"check",code:"DEMO"});
  expect(send.mock.calls[0][0]).toBe("/api/camp");
  await expect(call({op:"read",code:"DEMO"})).rejects.toThrow("Sesi");
  expect(send).toHaveBeenCalledTimes(1);
});
it("preserves local journals and avoids replacing corrupt credentials",async()=>{
  const send=setup();
  const {prefix,call,hasSession}=await import("../../src/services/session");
  localStorage.setItem(prefix,"{");
  localStorage.setItem("camp-journal:room:member","saved");
  expect(hasSession()).toBe(false);
  await expect(call({op:"join",code:"DEMO"})).rejects.toThrow("Sesi");
  expect(localStorage.getItem("camp-journal:room:member")).toBe("saved");
  expect(send).not.toHaveBeenCalled();
});
it("recovers a stored session and preserves it when refresh is temporarily unavailable",async()=>{
  const send=setup();
  const {prefix,call}=await import("../../src/services/session");
  const stored=JSON.stringify({access_token:"old",refresh_token:"renew",expires:0});
  localStorage.setItem(prefix,stored);
  send.mockResolvedValueOnce(new Response(null,{status:503}));
  await expect(call({op:"read"})).rejects.toThrow("Database");
  expect(localStorage.getItem(prefix)).toBe(stored);
  await call({op:"read"});
  expect(send.mock.calls[1][0]).toContain("grant_type=refresh_token");
  expect(send.mock.calls[2][1].headers).toMatchObject({Authorization:"Bearer synthetic-session"});
});

it("REJ-01/12: leave removes only the route, reload checks the room using the same identity", async () => {
  const send=setup();
  const {prefix,forgetRoomRoute}=await import("../../src/services/session");
  const auth=JSON.stringify({access_token:"guest",expires:Date.now()+3600000});
  localStorage.setItem(prefix,auth);
  localStorage.setItem(prefix+":room","DEMO");
  localStorage.setItem("camp-journal:r:m","draft and proof");
  forgetRoomRoute();
  expect(localStorage.getItem(prefix+":room")).toBeNull();
  expect(localStorage.getItem(prefix)).toBe(auth);
  expect(localStorage.getItem("camp-journal:r:m")).toBe("draft and proof");
  vi.resetModules();
  const {call}=await import("../../src/services/session");
  await call({op:"check",code:"DEMO"});
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0][0]).toBe("/api/camp");
  expect(send.mock.calls[0][1].headers).toMatchObject({Authorization:"Bearer guest"});
});
it("REJ-11: rejected access refreshes once without anonymous signup or new membership",async()=>{
  const send=setup();
  const {prefix,call}=await import("../../src/services/session");
  localStorage.setItem(prefix,JSON.stringify({access_token:"old",refresh_token:"refresh",expires:Date.now()+3600000}));
  const rejected=()=>Response.json({error:"Sesi berakhir"},{status:400});
  send.mockResolvedValueOnce(rejected())
    .mockResolvedValueOnce(Response.json({access_token:"new",refresh_token:"renew",expires_in:3600}))
    .mockResolvedValueOnce(rejected());
  await expect(call({op:"continueCamp",roomId:"synthetic",code:"DEMO"})).rejects.toThrow("Sesi berakhir");
  expect(send.mock.calls.map(([url])=>url)).toEqual([
    "/api/camp",projectUrl+"/auth/v1/token?grant_type=refresh_token","/api/camp",
  ]);
  expect(send.mock.calls[2][1].headers).toMatchObject({Authorization:"Bearer new"});
});

it("Q3 reconnects after a channel error, ignores old sockets and stops after teardown",async()=>{
  setup();
  vi.useFakeTimers();
  const sockets:FakeSocket[]=[];
  class FakeSocket {
    readyState=1;
    send=vi.fn();
    onopen=()=>{};
    onmessage=(_event:{data:string})=>{void _event;};
    onclose=()=>{};
    close=()=>{this.readyState=3;this.onclose();};
    constructor(){sockets.push(this);}
    event(event:string){this.onmessage({data:JSON.stringify({event})});}
  }
  vi.stubGlobal("WebSocket", FakeSocket);
  vi.stubGlobal("window",globalThis);
  try {
    const {subscribe}=await import("../../src/services/session");
    const refresh=vi.fn();
    const stop=subscribe("synthetic",refresh);
    sockets[0].onopen();
    sockets[0].event("phx_error");
    vi.advanceTimersByTime(3500);
    sockets[1].onopen();
    sockets[0].event("postgres_changes");
    expect(refresh).toHaveBeenCalledTimes(2);
    sockets[1].event("postgres_changes");
    expect(refresh).toHaveBeenCalledTimes(3);
    vi.advanceTimersByTime(48000);
    expect(sockets[1].readyState).toBe(3);
    stop?.();
    vi.advanceTimersByTime(5000);
    expect(sockets).toHaveLength(2);
  }finally{vi.useRealTimers();}
});
