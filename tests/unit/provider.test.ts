import { afterEach, expect, it, vi } from "vitest";
import { database, authenticate } from "../../server/supabase";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
function provider(data: unknown) {
  vi.stubEnv("VITE_SUPABASE_URL", "https://example.invalid/");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "public-fixture");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "sb_secret_fixture");
  const send = vi.fn<(url: string, options: RequestInit) => Promise<Response>>(
    async () => Response.json(data),
  );
  vi.stubGlobal("fetch", send);
  return send;
}
it("verifies server controlled role metadata with a mocked Auth endpoint", async () => {
  const send = provider({
    id: "foo",
    email_confirmed_at: "fixture",
    user_metadata: { camp_master: true },
  });
  expect(await authenticate("guest")).toEqual({ uid: "foo", master: false });
  expect(send.mock.calls[0]).toEqual([
    "https://example.invalid/auth/v1/user",
    { headers: { apikey: "public-fixture", Authorization: "Bearer guest" } },
  ]);
  send.mockResolvedValueOnce(
    Response.json({
      id: "staff",
      email_confirmed_at: "fixture",
      app_metadata: { camp_master: true },
    }),
  );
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
it("sends modern server keys only in apikey and uses legacy JWT headers separately", async () => {
  const send = provider(true);
  expect(await database.limit("sample", 10)).toBe(true);
  expect(send.mock.calls[0][0]).toBe(
    "https://example.invalid/rest/v1/rpc/camp_limit",
  );
  expect(send.mock.calls[0][1].headers).not.toHaveProperty("Authorization");
  expect(send.mock.calls[0][1].headers).toHaveProperty(
    "apikey",
    "sb_secret_fixture",
  );
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "legacy-fixture");
  await database.limit("sample", 10);
  expect(send.mock.calls[1][1].headers).toHaveProperty(
    "Authorization",
    "Bearer legacy-fixture",
  );
});
