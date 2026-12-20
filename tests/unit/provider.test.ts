import { afterEach, expect, it, vi } from "vitest";
import { projectUrl } from "../../src/config/supabase";
import { checkPublicEnv, databaseConfig } from "../../server/config";
import { database, authenticate } from "../../server/supabase";
const publishable = "sb_publishable_" + "x".repeat(30);
const secret = "sb_secret_" + "y".repeat(30);
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
function provider(data: unknown) {
  vi.stubEnv("VITE_SUPABASE_URL", projectUrl + "/");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", publishable);
  vi.stubEnv("SUPABASE_SECRET_KEY", secret);
  const send = vi.fn<(url: string, options: RequestInit) => Promise<Response>>(
    async () => Response.json(data),
  );
  vi.stubGlobal("fetch", send);
  return send;
}
it("verifies protected role and rejects editable metadata with a mocked Auth endpoint", async () => {
  const send = provider({
    id: "foo",
    email_confirmed_at: "fixture",
    user_metadata: { camp_master: true },
  });
  await expect(authenticate("guest")).rejects.toThrow("Sesi berakhir");
  expect(send.mock.calls[0]).toEqual([
    projectUrl + "/auth/v1/user",
    {
      signal: expect.any(AbortSignal),
      redirect: "error",
      headers: { apikey: publishable, Authorization: "Bearer guest" },
    },
  ]);
  send.mockResolvedValueOnce(
    Response.json({
      id: "staff",
      email_confirmed_at: "fixture",
      app_metadata: { camp_master: true },
    }),
  );
  send.mockResolvedValueOnce(Response.json(true));
  expect((await authenticate("staff")).master).toBe(true);
  send.mockResolvedValueOnce(
    Response.json({
      id: "guest",
      is_anonymous: true,
      email_confirmed_at: "fixture",
      app_metadata: { camp_master: true },
    }),
  );
  expect((await authenticate("anonymous")).master).toBe(false);
});
it("sends modern server keys only in apikey and rejects legacy JWT credentials", async () => {
  const send = provider(true);
  expect(await database.limit("sample", 10)).toBe(true);
  expect(send.mock.calls[0][0]).toBe(projectUrl + "/rest/v1/rpc/camp_limit");
  expect(send.mock.calls[0][1].headers).not.toHaveProperty("Authorization");
  expect(send.mock.calls[0][1].headers).toHaveProperty("apikey", secret);
  vi.stubEnv("SUPABASE_SECRET_KEY", "legacy-fixture");
  await expect(database.limit("sample", 10)).rejects.toThrow("Database");
  expect(send).toHaveBeenCalledTimes(1);
});
it("keeps the privileged key out of bearer and rejects API keys as sessions", async () => {
  const send = provider([]);
  await database.load("DEMO");
  expect(send.mock.calls[0][1].headers).toMatchObject({ apikey: secret });
  expect(send.mock.calls[0][1].headers).not.toHaveProperty("Authorization");
  for (const key of [publishable, secret])
    await expect(authenticate(key)).rejects.toThrow("Sesi");
  expect(send).toHaveBeenCalledTimes(1);
});
it("fails closed for incomplete, swapped or misdirected configuration", () => {
  const env = {
    VITE_SUPABASE_URL: projectUrl,
    VITE_SUPABASE_PUBLISHABLE_KEY: publishable,
    SUPABASE_SECRET_KEY: secret,
  };
  for (const name of Object.keys(env))
    expect(() => databaseConfig({ ...env, [name]: "" })).toThrow("Database");
  for (const url of [
    "http://localhost",
    projectUrl + ".invalid",
    projectUrl + "/auth",
  ])
    expect(() => databaseConfig({ ...env, VITE_SUPABASE_URL: url })).toThrow(
      "Database",
    );
  expect(() =>
    databaseConfig({ ...env, VITE_SUPABASE_PUBLISHABLE_KEY: secret }),
  ).toThrow("Database");
  expect(() => checkPublicEnv(env)).not.toThrow();
  expect(() =>
    checkPublicEnv({ ...env, VITE_OTHER: "prefix" + secret }),
  ).toThrow("Privileged");
});
it("does not fall back to memory on provider rejection", async () => {
  const send = provider([]);
  send.mockResolvedValueOnce(new Response(null, { status: 403 }));
  await expect(database.load("DEMO")).rejects.toThrow("Database");
  expect(send).toHaveBeenCalledTimes(1);
});

it("preserves sessions on transient provider failure without echoing upstream details", async () => {
  const send = provider([]);
  send.mockRejectedValueOnce(new Error("private upstream detail"));
  await expect(authenticate("synthetic-session")).rejects.toThrow(
    /^Database tidak tersedia\. Periksa koneksi Supabase\.$/,
  );
  send.mockResolvedValueOnce(new Response(null, { status: 503 }));
  await expect(authenticate("synthetic-session")).rejects.toThrow(
    "Database tidak tersedia",
  );
});

it("Q3 REST CAS requests only an ID receipt and rejects an empty commit result",async()=>{
  const send=provider([]);
  const {createRoom}=await import("../../server/room");
  const room=createRoom({uid:"synthetic",master:true},{
    name:"Synthetic",description:"",edition:"2026",duration:60,limit:7,late:true,sfx:true,music:true
  });
  expect(await database.commit(room,12,false)).toBe(false);
  const [url,options]=send.mock.calls[0];
  const query=new URL(url).searchParams;
  expect(query.get("revision")).toBe("eq.12");
  expect(query.get("id")).toBe("eq."+room.id);
  expect(query.get("select")).toBe("id");
  expect(options.method).toBe("PATCH");
  expect(JSON.parse(String(options.body)).revision).toBe(13);
  send.mockResolvedValueOnce(Response.json([{id:room.id}]));
  expect(await database.commit(room,12,false)).toBe(true);
});
