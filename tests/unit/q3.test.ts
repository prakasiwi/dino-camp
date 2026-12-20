import {afterEach, expect, it, vi} from "vitest";
import {memoryStore} from "../../server/rehearsal";
import {dispatch, type Store} from "../../server/service";
import type {Command} from "../../src/schemas/game";
import {observe} from "../../src/features/journeyState";
import {newest} from "../../src/services/sync";

afterEach(()=>vi.useRealTimers());
const connection="a".repeat(32), second="b".repeat(32);
const draft={kind:"Weather of Our Journey",shared:true,revision:0,
  token:"d".repeat(64),data:{weather:"Sunny",enjoy:"3"}};
async function setup(){
  const db=memoryStore();
  const code="T333";
  const send=(uid:string,op:string,p:Partial<Command>={},store:Store=db)=>
    dispatch(store,{uid,master:uid==="host"},{op,code,...p});
  const config={name:"Synthetic QA",description:"",edition:"2026",duration:60,limit:8,late:true,sfx:true,music:true};
  const roomId=(await send("host","create",{config})).view!.id;
  const guest=(op:string,p:Partial<Command>={})=>send("one",op,{roomId,connection,...p});
  const read=async()=> (await send("host","read")).view!;
  const act=async(op:string,p:Partial<Command>={})=>
    (await send("host",op,{version:(await read()).version,confirm:true,...p})).view!;
  const original=(await guest("join",{name:"Dino One",dino:"rex"})).view!;
  return {db,roomId,guest,read,act,original,send,code};
}
it("MP-12/14/15: two tab leases, delayed heartbeat, leave and authorized continuation",async()=>{
  const {guest,original,read,send,roomId}=await setup();
  await guest("ready",{value:"yes"});
  await guest("ping",{connection:second});
  await guest("identity",{name:"New Name",dino:"rex"});
  await guest("leave");
  expect((await read()).members[0].online).toBe(true);
  await guest("leave",{connection:second});
  await guest("ping",{connection:second});
  expect((await read()).members[0].online).toBe(false);
  await expect(send("other","leave",{connection,roomId})).rejects.toThrow();
  const v=(await guest("continueCamp",{connection:"f".repeat(32)})).view!;
  expect(v.me).toBe(original.me);
  expect(v.members).toHaveLength(1);
  expect(v.members[0].online).toBe(true);
  expect(JSON.stringify(v)).not.toContain("connections");
});
it("MP-13: heartbeat timeout is derived on read, redundant pings skip commits",async()=>{
  vi.useFakeTimers({toFake:["Date"]});
  const {guest,db,code,read}=await setup();
  const before=await db.load(code);
  await guest("ping");
  expect((await db.load(code))!.revision).toBe(before!.revision);
  vi.setSystemTime(Date.now()+30001);
  expect((await read()).members[0].online).toBe(false);
  await guest("ping");
  expect((await read()).members[0].online).toBe(true);
});
it("MP-09/10/11: delayed snapshots cannot reverse travel, reload resumes without replay",async()=>{
  const {act}=await setup();
  const old=await act("next"),next=await act("next");
  expect(newest(next,{...old,now:next.now+5000})).toBe(next);
  expect(newest(old,next)).toBe(next);
  const map=observe({stage:1,step:"active"},2,false,true);
  expect(map.step).toBe("map");
  expect(observe(map,2,false,true)).toBe(map);
  expect(observe(undefined,2,false,true).step).toBe("active");
});
it("MP-18: close wins CAS, stale save revalidates and cannot commit",async()=>{
  const {db,act,send,code}=await setup();
  await act("next");
  const delayed:Store={...db,async commit(...args){
    await act("next");
    return db.commit(...args);
  }};
  await expect(send("one","save",{draft},delayed)).rejects.toThrow();
  expect((await db.load(code))!.body.responses).toEqual({});
});
it("MP-06/23: lost acknowledgment then replacement handler reuses committed answer and timer",async()=>{
  const {db,send,act,code}=await setup();
  const start=await act("next");
  const lost:Store={...db,async commit(...args){
    expect(await db.commit(...args)).toBe(true);
    throw Error("lost reply");
  }};
  await expect(send("one","save",{draft},lost)).rejects.toThrow("lost reply");
  const fresh={...db};
  expect((await send("one","save",{draft},fresh)).revision).toBe(1);
  expect(Object.keys((await fresh.load(code))!.body.responses)).toHaveLength(1);
  expect((await send("one","read",{},fresh)).view!.until).toBe(start.until);
});
it("MP-25: failed writes never produce a success or switch stores",async()=>{
  const {db,send,act,code}=await setup();
  await act("next");
  const failure={...db,commit:async()=>{throw Error("Database tidak tersedia");}};
  await expect(send("one","save",{draft},failure)).rejects.toThrow("Database tidak tersedia");
  expect((await db.load(code))!.body.responses).toEqual({});
});
it("MP-19–22: duplicate reopen, competing Next, closure during save, suspended timer",async()=>{
  const {db,act,send,read}=await setup();
  await act("next");
  const secondStage=await act("next");
  const request={version:secondStage.version,target:1,confirm:true};
  const open=await act("reopen",request);
  expect((await act("reopen",request)).until).toBe(open.until);
  await expect(send("host","next",request)).rejects.toThrow("Camp berubah");
  await expect(act("reopen",{target:1})).rejects.toThrow();
  const racing={...db,async commit(...args:Parameters<Store["commit"]>){
    await act("next");
    return db.commit(...args);
  }};
  await expect(send("one","save",{draft},racing)).rejects.toThrow();
  const restored=await read();
  expect(restored.stage).toBe(2);
  expect(restored.until-restored.now).toBeCloseTo(secondStage.until-open.now,-3);
});
it("MP-05/18: concurrent creation and edit persist, valid save before closure survives",async()=>{
  const {send,guest,act,db,code}=await setup();
  await send("two","join",{name:"Other Dino",dino:"rex"});
  await act("next");
  await guest("save",{draft});
  const edit={...draft,revision:1,data:{...draft.data,weather:"Rainy"}};
  const another={...draft,token:"e".repeat(64)};
  await Promise.all([guest("save",{draft:edit}),send("two","save",{draft:another})]);
  await act("next");
  const records=Object.values((await db.load(code))!.body.responses);
  expect(records.map(r=>r.revision).sort()).toEqual([1,2]);
  expect((await guest("own",{token:draft.token})).own?.data.weather).toBe("Rainy");
});
it("MP-19: simultaneous next and reopen share a single winning version",async()=>{
  const {act,send,read}=await setup();
  await act("next");
  const {version}=await act("next");
  const outcomes=await Promise.allSettled([
    send("host","next",{version,confirm:true}),
    send("host","reopen",{version,target:1,confirm:true}),
  ]);
  expect(outcomes.filter(r=>r.status==="fulfilled")).toHaveLength(1);
  expect((await read()).version).toBe(version+1);
});
