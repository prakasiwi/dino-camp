import { it, expect } from "vitest";
import { IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";
import { handle } from "../../api/camp";
import { rehearsal } from "../../server/rehearsal";
import type { Command, Result } from "../../src/schemas/game";
it("checks real HTTP handler, stale roles, duplicate guests, private state and concurrent clients without binding a port", async () => {
  const password = "synthetic-test-only";
  const { login, db, auth } = rehearsal(password);
  await expect(login(true, "invalid")).rejects.toThrow();
  const owner = (await login(true, password)).access_token;
  const members = await Promise.all(
    Array.from(
      { length: 30 },
      async () => (await login(false, "")).access_token,
    ),
  );
  async function post(token: string, c: Command) {
    const req = new IncomingMessage(new Socket());
    req.headers = {
      "content-type": "application/json",
      authorization: "Bearer " + token,
    };
    req.method = "POST";
    req.push(JSON.stringify({ code: "qa26", ...c }));
    req.push(null);
    const res = new ServerResponse(req);
    let payload = "";
    res.end = ((body: string) => {
      payload = body;
      return res;
    }) as typeof res.end;
    await handle(req, res, db, auth);
    expect(res.getHeader("Cache-Control")).toContain("no-store");
    return { status: res.statusCode, result: JSON.parse(payload) as Result };
  }
  expect((await post("bad", { op: "list" })).status).toBe(400);
  const create: Command = {
    op: "create",
    config: {
      name: "Synthetic",
      edition: "Test",
      description: "",
      limit: 30,
      late: true,
      music: true,
      sfx: true,
      duration: 60,
    },
  };
  expect((await post(members[0], create)).status).toBe(400);
  expect((await post(owner, create)).status).toBe(200);
  expect((await post(owner, create)).status).toBe(400);
  const timings: number[] = [];
  const results = await Promise.all(
    members.map(async (token, i) => {
      const start = performance.now();
      const result = await post(token, {
        op: "join",
        dino: "rex",
        name: "Sample " + i,
      });
      timings.push(performance.now() - start);
      return result;
    }),
  );
  timings.sort((a, b) => a - b);
  console.info(
    "Synthetic HTTP handler, memory store, 30 concurrent joins, p95 ms",
    timings[Math.ceil(0.95 * timings.length) - 1].toFixed(2),
  );
  expect(results.every((x) => x.status === 200)).toBe(true);
  const current = (await post(owner, { op: "read" })).result.view!;
  expect(current.members).toHaveLength(30);
  const reactions = await Promise.all(
    Array.from({ length: 4 }, () =>
      post(members[0], { op: "react", version: 0, value: "wave" }),
    ),
  );
  expect(reactions.every((x) => x.status === 200)).toBe(true);
  const peer = (await post(members[1], { op: "read" })).result.view!;
  expect(peer.members.some((m) => m.reaction === "wave")).toBe(true);
  expect(peer.version).toBe(current.version);
  expect(
    (await post(owner, { op: "next", version: current.version })).status,
  ).toBe(200);
  expect(
    (await post(owner, { op: "next", version: current.version })).status,
  ).toBe(400);
  expect(
    (
      await post(members[0], {
        op: "next",
        confirm: true,
        version: current.version + 1,
      })
    ).status,
  ).toBe(400);
  const joined = await post(members[0], { op: "read" });
  expect(joined.result.view?.stage).toBe(1);
  expect(JSON.stringify(joined)).not.toMatch(
    /ownerId|responses|ballots|issued|seen|revision/,
  );
  expect((await post(members[1], { op: "read", code: "QA27" })).status).toBe(
    400,
  );
  expect((await post(members[0], { op: "read", code: "Q%27" })).status).toBe(
    400,
  );
});
