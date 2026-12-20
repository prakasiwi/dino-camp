// Shared synthetic commands for memory, native browser rehearsal and hosted verification.
import { randomBytes } from "node:crypto";
import { forms, tabs, type Command, type Draft, type Result, type Values } from "../src/schemas/game";
import { groups, titles } from "../src/schemas/journal";
import { team } from "../src/config/team-members";
import { markdown, workbook } from "../src/features/export";

type Send = (actor: number, command: Command) => Promise<Result>;
type Options = {
  send: Send;
  pass: (id:string, condition:boolean)=>void;
  // Stop with the river active so a local browser participant can still join.
  prepare?: boolean;
  ticks?: (change:()=>Promise<void>)=>Promise<void>;
  wait: (until:number)=>Promise<void>;
};
export const syntheticConfig = {
  name:"Synthetic Journal",edition:"2026",description:"",late:true,duration:60,limit:7,sfx:true,music:true
};
export const sample = '=1+1\nTést & <b>測試</b> [link](https://example.invalid)';
const wish="My Wish for 2027";
const refs=[...tabs,"Discussion","Voting","Action Plan"];
const token=()=>randomBytes(32).toString("hex");
export async function journalScenario({send,pass,prepare,ticks,wait}:Options) {
  const read=async(actor=0)=>(await send(actor,{op:"read"})).view!;
  async function control(op:string, params:Partial<Command>={}){
    const v=await read();
    return (await send(0,{op,version:v.version,revision:v.prep!.revision,confirm:true,...params})).view!;
  }
  const report=async(value:string)=>(await send(0,{op:"export",value,refs,confirm:true})).report!;
  async function deny(id:string,actor:number,c:Command){
    try {await send(actor,c);}
    catch(e){
      if(e instanceof Error && ["Permintaan tidak diizinkan","Periksa isian atau akses Camp.","Camp tidak tersedia","Akses Camp ditutup"].includes(e.message)){
        pass(id,true);
        return;
      }
      throw e;
    }
    pass(id,false);
  }
  const ids:string[]=[];
  for(let i=1;i<=3;i++){
    const v=(await send(i,{op:"join",name:"Synthetic "+i,dino:"rex"})).view!;
    ids.push(v.me);
  }
  const tokens:string[]=[];
  async function save(actor:number,kind:string,data:Values){
    const draft:Draft={kind,token:token(),shared:actor===1,revision:0,data};
    tokens.push(draft.token);
    const result=await send(actor,{op:"save",draft});
    if(result.revision!==1) throw Error("Missing save acknowledgment");
    return {...draft,revision:1};
  }
  const current=forms.filter(f=>f.name!=="Workload & Support");
  const stories=current.filter(f=>f.fields.some(x=>!x.rating && x.key!=="decline"));
  let edited:Draft|undefined;
  await control("next");
  for(let stage=1;stage<=6;stage++){
    for(const form of current.filter(f=>f.stage===stage)){
      const data:Values={};
      for(const f of form.fields){
        if(f.key==="recipients") data[f.key]=team.slice(0,2).map(m=>m.id).join(",");
        else if(f.rating) data[f.key]="4";
        else if(f.required) data[f.key]=f.options?.[0] ?? "Synthetic "+form.name+" "+f.key;
      }
      const actor=form.name==="My Feelings"?2:form.fields[0].key==="decline"?3:1;
      const draft=await save(actor,form.name,data);
      if(form.name==="Requirement"){
        edited={...draft,data:{issue:sample}};
        const saved=await send(1,{op:"save",draft:edited});
        const retry=await send(1,{op:"save",draft:edited});
        pass("JR-03",saved.revision===2 && retry.revision===2);
        edited.revision=2;
        await save(1,form.name,{issue:"Second requirement"});
      }
      if(form.name==="Safety") for(const i of [2,3]) await save(i,form.name,data);
      if(stage===1) for(const i of [2,3]) await save(i,form.name,{weather:"Rainy",enjoy:"3"});
    }
    if(stage===6){
      await save(2,wish,{wish:"Reserved anonymous"});
      await save(3,wish,{wish:"Never publish this"});
      if(prepare) return;
    }
    const v=await control("next");
    const sources=v.prep!.sources;
    pass("JR-01-stage-"+stage,stories.filter(f=>f.stage===stage).every(f=>sources.some(e=>e.kind===f.name)));
    if(stage===1){
      pass("JR-05",groups(sources,0).find(([k])=>k==="Rainy")?.[1].length===2);
      pass("JR-06",v.stage===2 && sources.length===3 && !(await read(2)).entries.length);
    }
    if(stage===4) pass("JR-08",sources.some(e=>e.kind==="Project Innovation") &&
      !sources.some(e=>e.kind==="Knowledge Seed") &&
      sources.some(e=>e.kind==="Dino Appreciation" && e.data.recipients===team.slice(0,2).map(t=>t.name).join(", ")));
  }
  const source=(await read()).prep!.sources;
  pass("JR-02",source.filter(e=>e.kind==="Requirement").length===2);
  pass("JR-04",source.length===stories.length+5 && !source.some(e=>e.data.decline || e.data.enjoy || e.data.safe));
  const choose=(target:number,value:string,shared=true)=>control("visibility",{target,value,shared});
  const select=(target:number,id:string,shared=true)=>control("visibility",{target,id,shared});
  const publish=(target:number,shared=true)=>control("tab",{target,shared});
  const note=(revision:number,shared:boolean,value:string)=>
    control("note",{target:2,revision,shared,value});
  await note(0,false,"Internal memo");
  await choose(2,"Requirement");
  await publish(1);
  await publish(5);
  pass("PUB-01",(await read(2)).opened.join()==="1,5");
  pass("NOTE-01",!JSON.stringify(await read(2)).includes("Internal memo") &&
    JSON.stringify(await report("Archive")).includes("Internal memo"));
  await note(1,true,"Public memo");
  pass("NOTE-02",(await read(2)).notes?.[2].text==="Public memo");
  await note(2,false,"Internal memo");
  pass("NOTE-03",!(await read(2)).notes?.[2]);
  const first=source.find(e=>e.data.issue===sample)!;
  await select(2,first.id,false);
  pass("PUB-04",(await read(2)).entries.length===1 && !(await read(2)).entries.some(e=>e.id===first.id));
  await choose(2,"Requirement",false);
  pass("PUB-05",!(await read(2)).entries.length);
  await select(2,first.id);
  pass("PUB-03",(await read(2)).entries[0]?.data.issue===sample);
  await publish(1,false);
  pass("PUB-02",(await read(2)).opened.join()==="5" && !(await read(2)).entries.length);
  await publish(1);
  const resumed=(await send(2,{op:"continueCamp"})).view!;
  pass("PUB-06",resumed.entries.length===1 && resumed.entries[0].author==="Synthetic 1");
  await control("reopen",{target:2,value:"5"});
  await send(1,{op:"save",draft:{...edited!,data:{issue:sample+" updated"}}});
  await control("next");
  pass("JR-07",!(await read(2)).entries.length && (await read()).prep!.sources.some(e=>e.data.issue===sample+" updated"));
  await select(2,first.id);
  await select(3,source.find(e=>e.kind==="My Feelings")!.id);
  await publish(2);
  const visible=(await read(3)).entries;
  pass("PRIV-01",visible.some(e=>e.author==="Synthetic 1"));
  const anon=visible.find(e=>e.kind==="My Feelings")!;
  pass("PRIV-02",anon.author.startsWith("Dino ") && !JSON.stringify(anon).includes("Synthetic 2"));
  const wishes=source.filter(e=>e.kind===wish && e.data.wish!=="Never publish this");
  const reveal=async()=>{for(const w of wishes) await select(6,w.id);};
  if(ticks) await ticks(reveal); else await reveal();
  const before=await read(3);
  pass("END-03",!!before.wishesPending && source.filter(e=>e.kind===wish).every(e=>!JSON.stringify(before).includes(e.data.wish)));
  pass("PRIV-03-projection",![...tokens,"ownership","Internal memo","Second requirement"].some(k=>JSON.stringify(before).includes(k)));
  const request={op:"export",value:"Archive",confirm:true,refs};
  await deny("EXP-03",4,request);
  await deny("EXP-04",2,request);
  const journal=await report("Journal"),archive=await report("Archive"),summary=await report("Summary");
  pass("EXP-01",!!summary.Session && !JSON.stringify(summary).includes(sample.split("\n")[0]) &&
    archive.Sources.length===source.length && journal.Ringkasan[0].jawaban==="2");
  pass("JR-ratings",archive.Metrics.some(row=>row.n==="3" && row.average==="3.33") &&
    archive.Metrics.some(row=>row.n==="3" && row.average==="4.00") &&
    !JSON.stringify(archive.Sources).includes("/5"));
  const files=[markdown(journal),workbook(journal)];
  pass("EXP-05",files[0].includes("Tést & &lt;b&gt;測試") && files[1].includes("Tést &amp; &lt;b&gt;測試") && files.every(x=>x.includes("=1+1")));
  pass("EXP-06",files.every(x=>!["Internal memo","Second requirement","Reserved anonymous","Never publish this"].some(k=>x.includes(k))));
  pass("PRIV-04",[...files,markdown(archive),workbook(archive)].every(x=>![...tokens,...ids,"ownership"].some(k=>x.includes(k))));
  const refreshed=await report("Journal");
  pass("EXP-02-serializers",markdown(refreshed)===files[0] && workbook(refreshed)===files[1]);
  await deny("END-owner",2,{op:"end",confirm:true});
  const v=await control("end");
  pass("END-01",v.phase==="ending" && v.ending?.roster.length===3);
  pass("END-02",(await control("end")).ending?.id===v.ending!.id);
  const ending=(await read(3)).entries.filter(e=>e.kind===wish);
  pass("END-04",ending.length===2 && ending.some(e=>e.author==="Synthetic 1") &&
    ending.some(e=>e.author.startsWith("Dino ") && e.data.wish==="Reserved anonymous"));
  pass("END-05",!JSON.stringify(await report("Journal")).includes("Never publish this"));
  await wait(v.ending!.until);
  pass("END-07",(await read(1)).phase==="ended");
  const back=(await send(1,{op:"continueCamp"})).view!;
  pass("END-08",back.phase==="ended" && back.ending?.id===v.ending!.id && back.me===ids[0]);
  pass("END-10-projection",back.opened.length===3 &&
    (await report("Journal"))[titles[6]].length===2);
  await deny("END-12",0,{op:"reopen",confirm:true,version:back.version,target:2});
}
