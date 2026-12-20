import { createElement } from "react";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup as render } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { memoryStore } from "../../server/rehearsal";
import { dispatch } from "../../server/service";
import { fixture } from "../../src/review/fixtures";
import { Recap } from "../../src/features/Recap";
import { Retro } from "../../src/features/Retro";
import { WelcomeBack } from "../../src/features/Rooms";
import { observe } from "../../src/features/journeyState";
import { register } from "../../src/game/shared/scene";
import { tabs, type Command, type Values, type View } from "../../src/schemas/game";

const { assets, library } = JSON.parse(readFileSync("public/assets/asset-manifest.json","utf8"));
register([...assets,...library]);
afterEach(() => vi.useRealTimers());
const noop = async () => undefined;
const markup = (v: View) => render(createElement(Recap,{v,run:noop}));
const wish = "My Wish for 2027";
const empty = "Belum ada hasil yang ditampilkan.";
const pending = "Harapan kita menanti di penghujung petualangan.";
const same = {name:"Pulo Gadung", dino:"rex"};

async function setup() {
  const db = memoryStore();
  const send = (uid:string, op:string, extra:Partial<Command>={}) =>
    dispatch(db,{uid, master:uid==="host"},{op,code:"R222",...extra});
  const config = {...fixture("Camp Lobby").config,name:"Synthetic River"};
  const roomId = (await send("host","create",{config})).view!.id;
  const read = async (uid="host") => (await send(uid,"read")).view!;
  const act = async (op:string, extra:Partial<Command>={}) => {
    const v = await read();
    return (await send("host",op,{version:v.version,revision:v.prep!.revision,confirm:true,...extra})).view!;
  };
  const join = async (uid="alpha",name=same.name) => (await send(uid,"join",{...same,name})).view!;
  const resume = async (uid="alpha") => (await send(uid,"continueCamp",{roomId})).view!;
  const save = async (uid:string,kind:string,data:Values,shared=false) => {
    const draft={token:randomBytes(32).toString("hex"),kind,data,shared,revision:0};
    await send(uid,"save",{draft});
    return {...draft,revision:1};
  };
  return {send,config,read,act,join,resume,save,roomId};
}
async function river() {
  const ctx=await setup();
  const {act,join,save,send,read}=ctx;
  for(const uid of ["alpha","beta","viewer","withdrawn"]) await join(uid,uid+" player");
  for(let i=0;i<6;i++) await act("next");
  for(const kind of ["Keep","Leave","Start"])
    await save("alpha",kind,{category:"QA Process",description:"story "+kind},true);
  await save("alpha",wish,{wish:"named secret"},true);
  await save("beta",wish,{wish:"alias secret"});
  const draft=await save("withdrawn",wish,{wish:"removed secret"});
  await send("withdrawn","withdraw",{draft});
  await act("next");
  const select=(value:string,shared=true)=>act("visibility",{target:6,value,shared});
  const show=(shared=true)=>act("tab",{target:5,shared});
  const screen=async()=>markup(await read("viewer"));
  return {...ctx,select,show,screen};
}
it("PRE-01/06/07: a first or last wish toggles only the placeholder and invalidates live views",async()=>{
  const {show,select,screen,read}=await river();
  const shown=await show();
  expect(await screen()).toContain(empty);
  await select(wish);
  const html=await screen();
  expect(html).toContain(pending);
  expect(html).toContain("Akan dibuka saat End Adventure.");
  expect(html).not.toContain(empty);
  const selected=await read("viewer");
  expect(selected.version).toBeGreaterThan(shown.version);
  expect(selected.entries).toEqual([]);
  const controls=render(createElement(Retro,{v:await read(),run:noop}));
  expect(controls).toContain("Tampilkan saat penutupan");
  expect(controls).toContain("Tampilkan semua saat penutupan");
  expect(controls).toContain("Tampilkan kepada peserta");
  await select(wish,false);
  expect((await read("viewer")).version).toBeGreaterThan(selected.version);
  expect(await screen()).toContain(empty);
  expect(await screen()).not.toContain(pending);
});
it.each(["Keep","Leave","Start"])("PRE-02–05: %s renders alone and alongside reserved wishes",async kind=>{
  const {show,select,screen}=await river();
  await select(kind);
  await show();
  expect(await screen()).toContain("story "+kind);
  expect(await screen()).not.toContain(pending);
  await select(wish);
  expect(await screen()).toContain("story "+kind);
  expect(await screen()).toContain(pending);
});
it("PRE-08/09: participant and published export omit reserved content, aliases and response IDs",async()=>{
  const {show,select,send,read}=await river();
  const owner=await select(wish);
  await show();
  const report=await send("host","export",{value:"Journal",refs:[...tabs],confirm:true});
  const viewer=await read("viewer");
  const payload=JSON.stringify([report,viewer]);
  expect(payload).not.toMatch(/secret|ownership|Dino [a-f0-9]{6}|My Wish for 2027/);
  for(const item of owner.prep!.sources) expect(payload).not.toContain(item.id);
  expect(viewer.wishesPending).toBe(true);
  const trigger=readFileSync("supabase/migrations/202612140002_transient_reactions.sql","utf8");
  expect(trigger).toContain("insert into public.camp_ticks values(new.id,(new.body->>'version')::bigint)");
});
it("PRE-10–12: end reveals selected named and anonymous wishes only",async()=>{
  const {show,select,act,read}=await river();
  await show();
  const picked=await select(wish);
  const named=picked.prep!.sources.find(e=>e.data.wish==="named secret")!;
  await act("end");
  const v=await read("viewer");
  expect(v.wishesPending).toBeUndefined();
  expect(v.entries).toHaveLength(2);
  expect(v.entries.find(e=>e.id===named.id)?.author).toBe("alpha player");
  expect(v.entries.find(e=>e.data.wish==="alias secret")?.author).toMatch(/^Dino /);
  expect(JSON.stringify(v.entries)).not.toMatch(/beta player|removed secret|ownership/);
  vi.useFakeTimers({toFake:["Date"]});
  vi.setSystemTime(v.ending!.until + 1);
  const journal=markup(await read("viewer"));
  expect(journal).toContain("A Sky Full of Wishes");
  expect(journal).not.toContain(empty);
  expect(journal).not.toContain(pending);
});
it("PRE-12: deselected wishes stay out of the ending",async()=>{
  const {select,show,act,read}=await river();
  await show();
  await select(wish);
  await select(wish,false);
  await act("end");
  expect((await read("viewer")).entries).toEqual([]);
});
it("PRE-13–15: independent stages and notes survive hide and show",async()=>{
  const {act,show,select,screen,read}=await river();
  await act("tab",{target:0});
  await select(wish);
  expect((await read("viewer")).wishesPending).toBeUndefined();
  await show();
  await act("note",{target:6,shared:false,value:"private note",revision:0});
  expect(await screen()).not.toContain("private note");
  await act("note",{target:6,shared:true,value:"shared note",revision:1});
  expect(await screen()).toContain("shared note");
  await show(false);
  const hidden=await read("viewer");
  expect(hidden.opened).toEqual([0]);
  expect(hidden.notes?.[6]).toBeUndefined();
  expect(hidden.wishesPending).toBeUndefined();
  await show();
  expect((await read("viewer")).opened).toEqual([0,5]);
  expect(await screen()).toContain(pending);
  expect(await screen()).toContain("shared note");
});
it("REJ-01–05/19: offline membership, minimal welcome details and restored ready status",async()=>{
  vi.useFakeTimers({toFake:["Date"]});
  const {join,read,send,resume}=await setup();
  const v=await join();
  await send("alpha","ready",{value:"yes"});
  vi.setSystemTime(Date.now()+40000);
  expect((await read()).members[0].online).toBe(false);
  const result=await send("alpha","check");
  expect(result.recovery).toEqual({roomId:v.id,code:v.code,camp:v.config.name,...same,stage:0,completed:false});
  const html=render(createElement(WelcomeBack,{member:result.recovery!,run:noop,back:()=>{}}));
  for(const text of ["Welcome Back!",same.name,v.config.name,v.code,"Camp Lobby","Continue Adventure","Back to Landing Page"])
    expect(html).toContain(text);
  expect(html).not.toMatch(/alpha|Choose Your Dino|Nickname/);
  expect(html).not.toContain(v.me);
  expect((await read()).members[0].online).toBe(false);
  await join("alpha","New nickname");
  for(let n=0;n<3;n++){
    const restored=await resume();
    expect(restored.me).toBe(v.me);
    expect(restored.members).toHaveLength(1);
    expect(restored.members[0]).toMatchObject({...same,ready:true,online:true});
  }
});
it("REJ-06/07: concurrent joins and repeated continue requests share one member",async()=>{
  const {join,resume,read}=await setup();
  const views=[...await Promise.all([join(),join(),join()]),...await Promise.all([resume(),resume()])];
  expect(new Set(views.map(v=>v.me)).size).toBe(1);
  expect((await read()).members).toHaveLength(1);
});
it("REJ-08–10/20: identity and room binding cannot be replaced by name or member ID",async()=>{
  const {join,send,config,resume,roomId}=await setup();
  const original=await join();
  const other=(await send("host","create",{code:"T222",config})).view!;
  expect((await send("alpha","check",{code:other.code})).recovery).toBeUndefined();
  await expect(send("alpha","continueCamp",{code:other.code,roomId})).rejects.toThrow();
  await expect(resume("beta")).rejects.toThrow();
  expect((await send("beta","check",{name:same.name})).recovery).toBeUndefined();
  const second=await join("beta");
  expect(second.me).not.toBe(original.me);
  await expect(send("beta","continueCamp",{roomId,id:original.me})).rejects.toThrow();
  const different=await send("alpha","join",{...same,code:other.code});
  expect(different.view!.me).not.toBe(original.me);
  expect((await resume()).me).toBe(original.me);
});
it("REJ-13–16: saved answers, waiting status, stage changes and global reopen follow server state",async()=>{
  const {join,act,send,resume}=await setup();
  await join();
  await act("next");
  const draft=await send("alpha","save",{draft:{
    kind:"Weather of Our Journey",token:"d".repeat(64),revision:0,shared:true,data:{weather:"Sunny",enjoy:"4"},
  }});
  expect(draft.revision).toBe(1);
  await send("alpha","complete",{token:"d".repeat(64),target:1});
  const waiting=await resume();
  expect(waiting.mine).toContain(1);
  expect(observe(undefined,waiting.stage,true,true).step).toBe("waiting");
  expect((await send("alpha","own",{token:"d".repeat(64)})).own?.data.weather).toBe("Sunny");
  expect((await send("alpha","check")).recovery?.stage).toBe(1);
  await act("next");
  expect((await resume()).stage).toBe(2);
  await act("reopen",{target:1});
  const reopened=await resume();
  expect(reopened.reopened).toEqual([1]);
  expect(reopened.earned).toContain(1);
  await send("alpha","complete",{token:"d".repeat(64),target:1});
  await act("next");
  expect((await resume()).mine).toContain(1);
});
it("REJ-17/18: Campfire, live journal, ending and completed access respect the latest room state",async()=>{
  const {show,resume,act,send}=await river();
  expect((await resume()).phase).toBe("arrival");
  await show();
  expect((await resume()).opened).toEqual([5]);
  const ended=await act("end");
  expect((await resume()).ending?.id).toBe(ended.ending!.id);
  vi.useFakeTimers({toFake:["Date"]});
  vi.setSystemTime(ended.ending!.until+10);
  expect((await resume()).phase).toBe("ended");
  const member=(await send("alpha","check")).recovery!;
  expect(render(createElement(WelcomeBack,{member:member,run:noop,back:()=>{}}))).toContain("Petualangan sudah selesai");
  await act("access");
  await expect(resume()).rejects.toThrow();
  await expect(send("alpha","check")).rejects.toThrow();
});
