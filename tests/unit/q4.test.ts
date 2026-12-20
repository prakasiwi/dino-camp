import {it,expect,vi} from "vitest";
import {memoryStore,rehearsal} from "../../server/rehearsal";
import {handle} from "../../api/camp";
import {invoke} from "../../tools/q4-api";
import {randomUUID} from "node:crypto";
import {dispatch} from "../../server/service";
import {tabs, type Command} from "../../src/schemas/game";
import {titles} from "../../src/schemas/journal";
import {markdown,workbook} from "../../src/features/export";
import {journalScenario,syntheticConfig} from "../../tools/q4-journal";
import {spawnSync} from "node:child_process";

async function reports() {
  const db=memoryStore();
  const send=(op:string,params:Partial<Command>={},uid="host")=>
    dispatch(db,{uid,master:uid==="host"},{code:"QQ44",op,...params});
  const act=async(op:string,p:Partial<Command>={})=>{
    const v=(await send("read")).view!;
    return send(op,{version:v.version,revision:v.prep!.revision,confirm:true,...p});
  };
  await send("create",{config:{name:"Journal",edition:"2026",description:"",late:true,duration:60,limit:4,sfx:true,music:true}});
  await send("join",{dino:"rex",name:"Named example"},"guest");
  await act("next");
  await send("save",{draft:{kind:"Weather of Our Journey",token:"a".repeat(64),revision:0,shared:true,
    data:{weather:"Rainy",enjoy:"4",reason:"verified sample"}}},"guest");
  for(let i=1;i<6;i++)await act("next");
  await send("save",{draft:{kind:"My Wish for 2027",token:"b".repeat(64),revision:0,shared:false,
    data:{wish:"ending sample"}}},"guest");
  await act("next");
  await act("visibility",{target:1,value:"Rainy",shared:true});
  await act("visibility",{target:6,value:"My Wish for 2027",shared:true});
  const report=async(value:string,refs=tabs)=>(await send("export",{value,refs,confirm:true})).report!;
  return {act,report,send,db};
}
it("EXP-01 archive lists a published source just once with its stage",async()=>{
  const {act,report}=await reports();
  await act("tab",{target:0,shared:true});
  const archive=await report("Archive");
  expect(JSON.stringify(archive).split("verified sample")).toHaveLength(2);
  expect(archive.Sources[0].stage).toBeTruthy();
});
it("EXP-06 restricted section selection cannot disclose omitted section counts",async()=>{
  const {act,report}=await reports();
  await act("tab",{target:0,shared:true});
  await act("end");
  const restricted=await report("Journal",[tabs[0]]);
  expect(restricted.Ringkasan[0]).toMatchObject({jawaban:"1",harapan:"0",tahap:titles[0]});
  expect(JSON.stringify(restricted)).not.toContain("ending sample");
});
it("END-04 authorized wish-only report is available once ending begins",async()=>{
  const {act,report}=await reports();
  await act("end");
  const journal=await report("Journal");
  expect(journal[titles[6]][0].Harapan).toBe("ending sample");
  expect(JSON.stringify(journal)).not.toContain("verified sample");
});
it("EXP-05 preserves Unicode and literal cells across multiline markup and CRLF",()=>{
  const data={Journal:[{entry:'=SUM(1,2)\r\nTést <b> & "測試"\r[unsafe](https://example.invalid)'}]};
  const md=markdown(data),xml=workbook(data);
  expect(md).not.toContain("\r");
  expect(md).toContain("Tést &lt;b&gt;");
  expect(md).not.toContain("[unsafe](");
  expect(xml).toContain('ss:Type="String">=SUM(1,2)');
  expect(xml).not.toContain("ss:Formula");
  expect(xml).toContain("&quot;測試&quot;");
});



it("Q4 synthetic service journey covers the active form registry and all report scopes",async()=>{
  vi.useFakeTimers({toFake:["Date"]});
  try {
    const db=memoryStore();
    const host={uid:"q4-0",master:true};
    const room=(await dispatch(db,host,{op:"create",config:syntheticConfig})).view!;
    await journalScenario({
      send:(actor,c)=>dispatch(db,{uid:"q4-"+actor,master:actor===0||actor===4},
        {...c,code:room.code,roomId:room.id}),
      pass:(id,ok)=>expect(ok,id).toBe(true),
      wait:async until=>{vi.setSystemTime(until+1);},
    });
  } finally {vi.useRealTimers();}
});

it("END-09/MP-23: a fresh process rehydrates the persisted room after the ending deadline",async()=>{
  const {act,db}=await reports();
  await act("tab",{target:0,shared:true});
  const event=(await act("end")).view!.ending!;
  const row=await db.load("QQ44");
  const result=spawnSync(process.execPath,["node_modules/vite-node/vite-node.mjs","--config","vitest.config.ts","tools/q4-cold.mjs"],{
    input:JSON.stringify(row),encoding:"utf8",timeout:12000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stdout).toContain("Restored "+event.id);
},15000);

it("API rehearsal runs all journal checks with real handler authorization and no-store responses",async()=>{
  const password=randomUUID();
  const local=rehearsal(password), other=rehearsal(password);
  const tokens=[(await local.login(true,password)).access_token];
  for(let i=0;i<3;i++) tokens.push((await local.login(false,"")).access_token);
  const outsider=(await other.login(true,password)).access_token;
  tokens.push(outsider);
  const auth=async(token:string)=>token===outsider
    ? {...await other.auth(token),uid:"second-host"} : local.auth(token);
  const api=(actor:number,c:Command)=>invoke((req,res)=>handle(req,res,local.db,auth),tokens[actor],c);
  const {view}=await api(0,{op:"create",config:syntheticConfig});
  const send=(actor:number,c:Command)=>api(actor,{...c,code:view!.code,roomId:view!.id});
  await expect(send(0,{op:"export",value:"Archive",confirm:false})).rejects.toThrow();
  await expect(send(0,{op:"export",value:"Archive",confirm:true,refs:"Overview" as unknown as string[]})).rejects.toThrow();
  vi.useFakeTimers({toFake:["Date"]});
  try {
    await journalScenario({send,pass:(id,ok)=>expect(ok,id).toBe(true),
      wait:async until=>{vi.setSystemTime(until+1);}});
  }finally{vi.useRealTimers();}
});
