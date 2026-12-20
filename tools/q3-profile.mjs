import {randomBytes} from "node:crypto";
import {requireSafe} from "./q2-admin.mjs";

const secret = () => randomBytes(32).toString("hex");
const tasks = [
  ["Weather of Our Journey",{weather:"Sunny",enjoy:"4"}],
  ["Requirement",{issue:"Synthetic requirement"}],
  ["My Feelings",{story:"Synthetic story"}],
  ["Personal Achievement",{achievement:"Synthetic achievement"}],
  ["Learning Seed",{topic:"Synthetic learning"}],
  ["My Wish for 2027",{wish:"Synthetic wish"}],
];

// Shared service-level journey. Drain each wave before cleanup, including failed waves.
export async function profile({host,guests,room,command,pass,metrics}) {
  const times=[];
  let errors=0, expected=2;
  const send=async(s,op,p={})=>{
    const start=performance.now();
    try {return await command(s,op,{code:room.code,roomId:room.id,...p});}
    catch(e){errors++;throw e;}
    finally{times.push(performance.now()-start);}
  };
  const read=async(s=host)=>(await send(s,"read")).view;
  const act=async(op,p={})=>{
    const {version}=await read();
    return (await send(host,op,{version,confirm:true,...p})).view;
  };
  const wave=async fn=>{
    const results=await Promise.allSettled(guests.map(fn));
    const failure=results.find(r=>r.status==="rejected");
    if(failure) throw failure.reason;
    return results.map(r=>r.value);
  };
  const keys=guests.map(()=>secret().slice(0,32));
  const joins=await wave((s,i)=>send(s,"join",{name:"Dino "+i,dino:"rex",connection:keys[i]}));
  const n=guests.length,a=guests[0];
  let connection=keys[0];
  pass("MP-01",new Set(joins.map(x=>x.view.me)).size===n);
  const back=async()=> (await send(a,"continueCamp",{connection})).view;
  pass("MP-02",(await back()).me===joins[0].view.me && (await back()).members.length===n);
  await wave(s=>send(s,"ready",{value:"yes"}));
  pass("MP-03",(await read()).members.filter(m=>m.ready).length===n);
  const jump=await send(a,"react",{value:"jump"});
  await send(a,"react",{value:"wave"});
  pass("MP-04",jump.view.members.some(m=>m.id===joins[0].view.me && m.reaction==="jump") && (await read()).members.length===n);
  const online=async()=> (await read()).members.find(m=>m.id===joins[0].view.me).online;
  const second=secret().slice(0,32);
  await send(a,"ping",{connection:second});
  await send(a,"leave",{connection});
  pass("MP-14",await online());
  await send(a,"leave",{connection:second});
  await send(a,"ping",{connection:second});
  pass("MP-12",!await online());
  connection=secret().slice(0,32);
  const resumed=await back();
  pass("MP-15",resumed.me===joins[0].view.me && resumed.members.length===n && await online());
  const first=await act("next");
  const states=await wave(s=>read(s));
  pass("MP-08",states.every(v=>v.stage===1 && v.version===first.version));
  const drift=Math.max(...states.map(v=>v.until))-Math.min(...states.map(v=>v.until));
  pass("MP-16",drift===0 && first.until>first.now);
  for(const [i,[kind,data]] of tasks.entries()){
    const drafts=guests.map(()=>({kind,data,token:secret(),revision:0,shared:true}));
    const saves=await wave((s,j)=>send(s,"save",{draft:drafts[j]}));
    pass("MP-05-stage-"+(i+1),saves.every(r=>r.revision===1));
    if(!i) pass("MP-06",(await send(a,"save",{draft:drafts[0]})).revision===1);
    await wave((s,j)=>send(s,"complete",{target:i+1,token:drafts[j].token}));
    pass("MP-07-stage-"+(i+1),(await read()).done===n);
    await act("next");
    if(!i){
      const paused=await act("pause");
      const opened=await act("reopen",{target:1,value:"5"});
      pass("MP-19",opened.stage===1 && (await read(a)).stage===1);
      let refused=false;
      try {await act("reopen",{target:1});}
      catch(e){refused=e.message==="Permintaan tidak diizinkan";}
      pass("MP-20",refused);
      const edit={...drafts[0],revision:1,data:{weather:"Rainy",enjoy:"3"}};
      const [save,close]=await Promise.allSettled([
        send(a,"save",{draft:edit}),
        send(host,"next",{confirm:true,version:opened.version}),
      ]);
      if(close.status==="rejected") throw close.reason;
      if(save.status==="rejected"){
        requireSafe(save.reason.message==="Permintaan tidak diizinkan","Unexpected save failure");
        expected++;
      }
      const restored=close.value.view;
      const saved=(await send(a,"own",{token:edit.token})).own;
      pass("MP-18",saved.revision===(save.status==="fulfilled"?2:1) &&
        saved.data.weather===(save.status==="fulfilled"?"Rainy":"Sunny"));
      pass("MP-21",restored.stage===2 && !restored.suspendedStage);
      pass("MP-22",restored.paused && restored.remaining===paused.remaining);
      await act("resume");
      pass("MP-17",(await back()).stage===2);
    }
  }
  const {version}=await read();
  const changes=await Promise.allSettled([0,1].map(target=>send(host,"tab",{target,version,shared:true})));
  const rejected=changes.filter(x=>x.status==="rejected");
  requireSafe(rejected.length===1 && rejected[0].reason.message.startsWith("Camp berubah"),"Expected revision conflict");
  await act("tab",{target:changes.findIndex(x=>x.status==="rejected"),shared:true});
  pass("MP-26",(await read(a)).opened.length===2);
  const end=await act("end");
  pass("MP-27",!!end.ending && end.ending.id===(await act("end")).ending.id);
  times.sort((a,b)=>a-b);
  const result={participants:n,commands:times.length,p50ms:+times[Math.floor(times.length*.5)].toFixed(2),
    p95ms:+times[Math.floor(times.length*.95)].toFixed(2),deadlineSpreadMs:drift,expectedRefusals:expected,unexpectedErrors:errors-expected};
  metrics(result);
  requireSafe(errors===expected,"Unexpected command failure");
}
