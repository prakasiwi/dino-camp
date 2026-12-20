import { afterEach, expect, it, vi } from "vitest";
import { dispatch } from "../../server/service";
import { createRoom, digest } from "../../server/room";
import { execute } from "../../server/camp";
import { database, authenticate } from "../../server/supabase";
import { memoryStore } from "../../server/rehearsal";
import { fixture } from "../../src/review/fixtures";
import { projectUrl } from "../../src/config/supabase";
import type { Command } from "../../src/schemas/game";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("rechecks the protected role even with valid Auth metadata and the same token", async () => {
  vi.stubEnv("VITE_SUPABASE_URL", projectUrl);
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_" + "p".repeat(30));
  vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_" + "q".repeat(30));
  let active = true;
  vi.stubGlobal("fetch", async (url:string, init:RequestInit) => {
    expect(init.headers).toMatchObject({ Authorization:"Bearer synthetic" });
    expect(JSON.stringify(init)).not.toContain("sb_secret_");
    return Response.json(url.endsWith("/user") ? {
      id:"host", is_anonymous:false, email_confirmed_at:"confirmed",
      app_metadata:{camp_master:true},
    } : active);
  });
  expect(await authenticate("synthetic")).toEqual({uid:"host",master:true});
  active = false;
  await expect(authenticate("synthetic")).rejects.toThrow("Sesi berakhir");
});

async function setup(){
  const db=memoryStore();
  const as=(uid:string,op:string,extra:Partial<Command>={})=>dispatch(db,
    {uid,master:uid.startsWith("host")},{code:"SYN1",op,...extra});
  for(const [uid,code] of [["hostA","SYN1"],["hostB","SYN2"]])
    await as(uid,"create",{code,config:fixture("Camp Lobby").config});
  return as;
}
it("isolates owners and rejects cross-room controls and archives",async()=>{
  const as=await setup();
  for(const [uid,code] of [["hostA","SYN1"],["hostB","SYN2"]]) {
    expect((await as(uid,"list")).rooms?.map(r=>r.code)).toEqual([code]);
  }
  const {view}=await as("hostA","read");
  for(const op of ["read","next","archive","delete","export","note","end","visibility"])
    await expect(as("hostB",op,{version:view!.version,confirm:true,value:"Archive"})).rejects.toThrow();
  expect((await as("hostA","read")).view!.version).toBe(view!.version);
});
it("requires membership in addition to a copied answer capability",async()=>{
  const as=await setup();
  for(const uid of ["guestA","guestB"]) await as(uid,"join",{name:uid,dino:"rex"});
  await as("hostA","next",{version:(await as("hostA","read")).view!.version,confirm:true});
  const draft={kind:"Weather of Our Journey",shared:false,revision:0,token:"b".repeat(64),
    data:{weather:"Rainy",enjoy:"4",reason:"private canary"}};
  await as("guestA","save",{draft});
  for(const op of ["own","complete","save","withdraw"])
    await expect(as("guestB",op,{target:1,token:draft.token,draft:{...draft,revision:1}})).rejects.toThrow();
  expect((await as("guestA","own",{token:draft.token})).own?.data).toEqual(draft.data);
  for(const uid of ["hostA","guestB"]){
    const view=JSON.stringify(await as(uid,"read"));
    for(const key of ["ownership",draft.token,"private canary"]) expect(view).not.toContain(key);
  }
});

it("rejects unbound and copied proofs via the connected store without committing", async () => {
  const host = { uid: "master", master: true };
  const first = { uid: "first", master: false };
  const second = { uid: "second", master: false };
  const room = createRoom(host, fixture("Camp Lobby").config, "TST2");
  for (const member of [first, second])
    execute(room, member, { op: "join", name: member.uid, dino: "rex" });
  execute(room, host, { op: "next", version: room.version, confirm: true });
  const token = "c".repeat(64);
  const draft = {
    kind: "Weather of Our Journey", shared: false, revision: 0, token,
    data: { weather: "Sunny", enjoy: "4" },
  };
  execute(room, first, { op: "save", draft });
  vi.stubEnv("VITE_SUPABASE_URL", projectUrl);
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_" + "p".repeat(30));
  vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_" + "q".repeat(30));
  const writes: string[] = [];
  vi.stubGlobal("fetch", async (url: string, options: RequestInit) => {
    if (url.endsWith("rpc/camp_limit")) return Response.json(true);
    if (options.method !== "GET") writes.push(options.method!);
    return Response.json([{ body: room, revision: 1 }]);
  });
  const run = (uid: string, op: string) => dispatch(database, { uid, master: false }, {
    op, code: room.code, target: 1, token, draft: { ...draft, revision: 1 },
  });
  expect((await run(first.uid, "own")).own?.data).toEqual(draft.data);
  const answer = room.responses[digest(token)];
  for (const proof of [answer.ownership, undefined, ""]) {
    answer.ownership = proof;
    for (const uid of proof ? [second.uid] : [first.uid, second.uid])
      for (const op of ["own", "save", "withdraw", "complete"])
        await expect(run(uid, op)).rejects.toThrow("Permintaan tidak diizinkan");
  }
  expect(writes).toEqual([]);
});
