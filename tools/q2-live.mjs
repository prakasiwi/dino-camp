// Invoked by q2-security.sh after explicit confirmation. Only synthetic IDs enter the ledger.
import {randomUUID,randomBytes} from "node:crypto";
import {writeFileSync,mkdirSync,renameSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {client,ref,requireSafe,SafeError} from "./q2-admin.mjs";
import {profile} from "./q3-profile.mjs";
import {testTicks} from "./q2-ticks.mjs";
import {authenticate,database} from "../server/supabase";
import {tabs} from "../src/schemas/game";
import {dispatch} from "../server/service";

if(process.env.DINO_SYNTHETIC_TARGET!==ref) throw Error("Use tools/q2-security.sh");
const journal=process.env.DINO_GATE==="journal";
const multiplayer=process.env.DINO_GATE==="multiplayer";
const api=client(), req=api.request;
const run=randomUUID(), dir=".q2-evidence/"+run;
mkdirSync(dir,{recursive:true,mode:0o700});
const log={run,ref,users:[],rooms:[],checks:[],bucket:"q2-"+run,clean:false};
const file=dir+"/result.json";
console.log("Private run manifest",file);
function save(){
  writeFileSync(file+".tmp",JSON.stringify(log,null,2),{mode:0o600});
  renameSync(file+".tmp",file);
}
function pass(id,condition=true){
  requireSafe(condition,id);
  log.checks.push(id);
  save();
  console.log("PASS",id);
}
function track(id){
  requireSafe(/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id),"Unexpected fixture ID");
  log.users.push(id); save();
}
const password=()=>randomBytes(24).toString("hex")+"aA1!";
const email=name=>"dc-"+run+"-"+name+"@example.com";
const sign=(email,password,statuses=[200])=>req("/auth/v1/token?grant_type=password","POST",{email,password},"",statuses);
const rpc="/rest/v1/rpc/camp_limit";
const raw="/rest/v1/camp_rooms";
async function guest(){
  const session=await req("/auth/v1/signup","POST",{data:{synthetic_run:run}},"");
  requireSafe(session.user.is_anonymous===true && session.access_token,"Anonymous Auth required");
  track(session.user.id);
  return session;
}
async function denials(name,session){
  const token=session?.access_token??"";
  requireSafe(!session||token,"No test token");
  for(const projection of ["body","body->responses,body->notes,body->members"]){
    const result=await req(raw+"?select="+projection+"&limit=0","GET",undefined,token,[401,403]);
    requireSafe(result.code==="42501","Expected permission denial");
  }
  const result=await req(rpc,"POST",{k:log.bucket,maximum:1},token,[401,403,404]);
  pass("Q1-"+name,["42501","PGRST202"].includes(result.code));
}
async function foundation(){
  const pw=password();
  requireSafe(!await api.find(email("user")),"Synthetic email collision");
  const user=await req(api.users,"POST",{email:email("user"),password:pw,email_confirm:true});
  track(user.id);
  const ordinary=await sign(user.email,pw);
  requireSafe(ordinary.user.id===user.id && ordinary.user.is_anonymous===false,"Ordinary identity");
  const a=await guest();
  await denials("visitor");
  await denials("ordinary",ordinary);
  await denials("guest",a);
  const invalid=await req(rpc,"POST",{k:null,maximum:0},undefined,[400]);
  pass("Q1-invalid",invalid.code==="22023");
  const limit=()=>req(rpc,"POST",{k:log.bucket,maximum:1});
  pass("Q1-valid",await limit()===true);
  // A minute boundary can legitimately reset the second request.
  pass("Q1-limit",await limit()===false || await limit()===false);
  return {a,ordinary};
}
const actor=s=>authenticate(s.access_token);
async function command(s,op,params={}){
  return dispatch(database,await actor(s),{op,...params});
}
async function denied(name,fn){
  try {await fn();}
  catch(e){
    if(!/^(Permintaan tidak diizinkan|Sesi berakhir|Akses Camp ditutup|Periksa isian|Akses ditolak|Camp tidak tersedia|Lengkapi isian|Camp berubah|Data tidak valid)/.test(e.message)) throw e;
    pass(name);return;
  }
  throw new SafeError("Unexpected authorization "+name);
}
async function master(label){
  const address=email(label), pw=password();
  requireSafe(!await api.find(address),"Synthetic email already exists");
  pass("SEED-"+label,await api.provision(address,pw,track)==="Created");
  pass("DUP-"+label,await api.provision(address,password())==="Already active");
  const s=await sign(address,pw);
  s.previousPassword=pw;
  pass("AUTH-"+label,log.users.includes(s.user.id) && (await actor(s)).master);
  return s;
}
async function create(s){
  const config={name:log.bucket,description:"",edition:"2026",duration:60,limit:multiplayer?7:5,late:true,sfx:true,music:true};
  requireSafe(log.users.includes(s.user.id),"Not a synthetic owner");
  const {view}=await command(s,"create",{config});
  log.rooms.push({id:view.id,owner:s.user.id});save();
  return view;
}
async function full({a,ordinary}){
  const b=await guest(), c=await guest();
  let refused=false;
  try { await api.provision(ordinary.user.email,password(),track); }
  catch(e){refused=e instanceof SafeError && e.message.startsWith("Ordinary account");}
  pass("SEED-no-elevation",refused);
  const A=await master("a"), B=await master("b");
  await sign(A.user.email,password(),[400,422]);
  pass("AUTH-invalid");
  await denied("AUTH-ordinary",()=>command(ordinary,"list"));
  await denied("AUTH-create",()=>create(ordinary));
  await denied("AUTH-guest",()=>command(a,"list"));
  await denied("AUTH-malformed",()=>authenticate("invalid"));
  for(const s of [a,ordinary,A]){
    await req(api.roles+"?user_id=eq."+s.user.id,"PATCH",{active:false},s.access_token,[401,403]);
    await req(api.roles+"?select=*&limit=0","GET",undefined,s.access_token,[401,403]);
  }
  pass("ROLE-direct");
  const x=await create(A), y=await create(B);
  const cmd=(s,op,params={})=>command(s,op,{code:x.code,roomId:x.id,...params});
  const control=async(op,params={})=>{
    const {view}=await cmd(A,"read");
    return cmd(A,op,{version:view.version,revision:view.prep.revision,confirm:true,...params});
  };
  pass("OWNER-list",(await command(A,"list")).rooms.length===1 && (await command(B,"list")).rooms.length===1);
  for(const op of ["read","next","export","note"]) await denied("OWNER-"+op,()=>cmd(B,op,{value:"Archive",confirm:true,version:x.version}));
  const join=(s,name)=>cmd(s,"join",{name,dino:"rex"});
  const one=await join(a,"Alpha"), two=await join(b,"Beta");
  pass("MEMBER-retry",(await join(a,"Retry")).view.me===one.view.me);
  await command(c,"join",{code:y.code,name:"Gamma",dino:"rex"});
  await denied("ROOM-cross",()=>cmd(c,"read"));
  await denied("REJOIN-cross",()=>cmd(c,"continueCamp"));
  await denied("REJOIN-impersonation",()=>cmd(a,"continueCamp",{id:two.view.me}));
  const welcome=await cmd(a,"check");
  pass("REJOIN-preview",welcome.recovery?.name==="Alpha" && !welcome.view && !JSON.stringify(welcome).includes(a.user.id));
  const returns=await Promise.all([cmd(a,"continueCamp"),cmd(a,"continueCamp")]);
  pass("REJOIN-concurrent",returns.every(r=>r.view.me===one.view.me && r.view.members.length===2));
  await cmd(a,"identity",{id:two.view.me,name:"Alpha2",dino:"rex"});
  pass("MEMBER-binding",(await cmd(b,"read")).view.members.some(m=>m.id===two.view.me && m.name==="Beta"));
  for(const op of ["next","reopen","end","visibility","publish"]) await denied("ROLE-"+op,()=>cmd(a,op,{confirm:true,target:1}));
  const recovered=await req("/auth/v1/token?grant_type=refresh_token","POST",{refresh_token:a.refresh_token},"");
  requireSafe(recovered.user.id===a.user.id && recovered.access_token,"Refresh identity");
  Object.assign(a,recovered);
  pass("SESSION-refresh",(await cmd(a,"read")).view.me===one.view.me);
  await control("next");
  const draft={kind:"Weather of Our Journey",revision:0,shared:false,token:randomBytes(32).toString("hex"),data:{weather:"Rainy",enjoy:"4",reason:"answer-"+run}};
  await cmd(a,"save",{draft});
  await cmd(b,"save",{draft:{...draft,shared:true,token:randomBytes(32).toString("hex"),data:{weather:"Sunny",enjoy:"3"}}});
  const edit={...draft,revision:1,data:{...draft.data,weather:"Sunny"}};
  await denied("PROOF-read",()=>cmd(b,"own",{token:draft.token}));
  await denied("PROOF-edit",()=>cmd(b,"save",{draft:edit}));
  await denied("PROOF-finish",()=>cmd(b,"complete",{token:draft.token,target:1}));
  await control("next");
  await denied("STAGE-closed",()=>cmd(a,"save",{draft:edit}));
  await cmd(A,"note",{target:1,shared:false,value:"note-"+run,revision:0});
  const owner=(await cmd(A,"read")).view;
  const entry=owner.prep.sources.find(e=>e.data.reason==="answer-"+run);
  pass("PRIV-alias",entry?.author.startsWith("Dino ") && !entry.data.enjoy && owner.prep.sources.some(e=>e.author==="Beta"));
  const hidden=(await cmd(b,"read")).view;
  pass("PRIV-hidden",!JSON.stringify(hidden).includes("answer-"+run) && !JSON.stringify(hidden).includes("note-"+run) && !hidden.prep);
  const archive=await cmd(A,"export",{value:"Archive",confirm:true});
  pass("PRIV-export",![draft.token,a.user.id,'"ownership"', '"enjoy"'].some(k=>JSON.stringify([archive,owner]).includes(k)));
  await control("reopen",{target:1,value:"5"});
  pass("STAGE-reopen",(await cmd(a,"save",{draft:edit})).revision===2);
  await control("next");
  const ticks=async s=>req("/rest/v1/camp_ticks?select=*&room_id=eq."+x.id,"GET",undefined,s.access_token);
  const rows=await ticks(a);
  pass("TICK-RLS",rows.length===1 && Object.keys(rows[0]).sort().join()==="room_id,version" && !(await ticks(c)).length && !(await ticks(B)).length);
  await testTicks(api.publishable,[[a,x.id],[c,y.id]],async()=>{
    await control("announce",{value:"Synthetic tick"});
    const {view}=await command(B,"read",{code:y.code});
    await command(B,"announce",{code:y.code,version:view.version,value:"Synthetic tick"});
  });
  pass("TICK-delivery");
  const refreshed=await cmd(a,"read");
  pass("SESSION-state",refreshed.view.stage===2 && refreshed.view.me===one.view.me);
  const owned=await cmd(a,"own",{token:draft.token});
  pass("PROOF-restored",owned.own.data.weather==="Sunny");
  for(let stage=2;stage<6;stage++) await control("next");
  const wishText="wish-"+run;
  await cmd(a,"save",{draft:{kind:"My Wish for 2027",data:{wish:wishText},
    token:randomBytes(32).toString("hex"),shared:false,revision:0}});
  await control("next");
  await control("tab",{target:0,shared:true});
  const journal=async()=>JSON.stringify(await cmd(A,"export",{value:"Journal",refs:[...tabs]}));
  const before=await journal();
  pass("PUBLIC-hidden",!before.includes("answer-"+run) && !before.includes("note-"+run));
  await control("visibility",{target:1,id:entry.id,shared:true});
  const after=await journal();
  pass("PUBLIC-selected",after.includes("answer-"+run) && after.includes(entry.author) &&
    ![a.user.id,draft.token,"note-"+run,"Beta"].some(key=>after.includes(key)));
  await control("tab",{target:0,shared:false});
  pass("PUBLIC-rehidden",!(await cmd(b,"read")).view.entries.length);
  await control("tab",{target:5,shared:true});
  await testTicks(api.publishable,[[a,x.id],[c,y.id]],async()=>{
    await control("visibility",{target:6,value:"My Wish for 2027",shared:true});
    const {view}=await command(B,"read",{code:y.code});
    await command(B,"announce",{code:y.code,version:view.version,value:"Synthetic river tick"});
  });
  pass("RIVER-tick");
  const returned=(await cmd(b,"continueCamp")).view;
  pass("RIVER-private",returned.me===two.view.me && returned.stage===7 &&
    returned.wishesPending===true && !JSON.stringify(returned).includes(wishText) &&
    !(await journal()).includes(wishText));
  await control("visibility",{target:6,value:"My Wish for 2027",shared:false});
  pass("RIVER-hidden",!(await cmd(b,"read")).view.wishesPending);
  await api.change(A.user.id,true,false);
  await denied("AUTH-disabled",()=>cmd(A,"read"));
  await api.change(A.user.id,false,true);
  await denied("AUTH-stale",()=>cmd(A,"read"));
  const pw=password();
  await api.reset(B.user,pw,true);
  await sign(B.user.email,B.previousPassword,[400,422]);
  await denied("AUTH-reset",()=>command(B,"list"));
  pass("AUTH-new-password",(await command(await sign(B.user.email,pw),"list")).rooms.length===1);
}
// Compare only room identifiers in memory. Never save another room's aggregate.
const existingIds=async()=>new Set((await req(raw+"?select=id&order=id")).map(r=>r.id));
let baseline;
async function multiplayerRun(){
  baseline=await existingIds();
  const host=await master("mp"), guests=[];
  for(let i=0;i<7;i++) guests.push(await guest());
  const pairs=[];
  for(const s of guests.slice(0,2)){
    const other=await create(host);
    await command(s,"join",{code:other.code,name:"Isolation",dino:"rex"});
    pairs.push([s,other.id,other.code]);
  }
  const controls=[];
  for(const [,,code] of pairs) controls.push((await command(host,"read",{code})).view);
  log.metrics={};
  log.metrics.commandToFirstTickMs=await testTicks(api.publishable,pairs,async()=>{
    for(const {code,version} of controls)
      await command(host,"announce",{code,version,value:"Synthetic tick"});
  });
  pass("MP-24",log.metrics.commandToFirstTickMs>=0);
  console.log("Command to first authorized tick (ms)",log.metrics.commandToFirstTickMs);
  const room=await create(host);
  await profile({host,guests,room,command,pass,metrics:m=>{
    Object.assign(log.metrics,m); save(); console.log("Service via Supabase",JSON.stringify(m));
  }});
  const persisted=await req(raw+"?select=id,revision,body->stage&id=eq."+room.id+"&owner_id=eq."+host.user.id);
  pass("MP-durable-stage",persisted.length===1 && persisted[0].revision>1 && persisted[0].stage===7);
}
async function journalRun(){
  const {journalScenario}=await import("./q4-journal");
  const {default:camp}=await import("../api/camp");
  const {invoke}=await import("./q4-api");
  baseline=await existingIds();
  const host=await master("journal"), other=await master("control");
  const sessions=[host,await guest(),await guest(),await guest(),other];
  const room=await create(host), control=await create(other);
  // Exercise the actual API handler with local transport and hosted Auth/REST.
  async function send(actor,c){
    const result=await invoke(camp,sessions[actor].access_token,{...c,roomId:room.id,code:room.code});
    requireSafe(!sessions.some(s=>JSON.stringify(result).includes(s.user.id)),"Auth ID in API response");
    return result;
  }
  await journalScenario({send,pass,
    ticks:async change=>{
      await testTicks(api.publishable,[[sessions[2],room.id],[other,control.id]],async()=>{
        await change();
        await command(other,"announce",{code:control.code,version:control.version,value:"Synthetic control"});
      });
      pass("PRIV-03-ticks");
    },
    wait:async until=>{
      requireSafe(until-Date.now()<60000,"Unexpected ending duration");
      await new Promise(resolve=>setTimeout(resolve,Math.max(0,until-Date.now()+300)));
    }
  });
  const saved=await req(raw+"?select=id,body->phase&id=eq."+room.id+"&owner_id=eq."+host.user.id);
  pass("END-persisted",saved.length===1 && saved[0].phase==="ended");
}
async function cleanup(){
  // Only IDs returned by this run's create endpoints, never IDs discovered by listing.
  const ids=log.users;
  const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
  const quoted=v=>"'"+v+"'";
  const queries=["begin;"];
  for(const {id,owner} of log.rooms){
    requireSafe(uuid.test(id) && ids.includes(owner),"Unknown room");
    queries.push("delete from public.camp_rooms where id='"+id+"' and owner_id='"+owner+"' and body#>>'{config,name}'='"+log.bucket+"';");
  }
  const buckets=[log.bucket,...ids.flatMap(id=>[":join",":api",":reaction"].map(s=>id+s))];
  queries.push("delete from public.camp_limits where bucket in ("+buckets.map(quoted).join()+");");
  if(ids.length && (journal || multiplayer || process.env.DINO_GATE==="live"))
    queries.push("delete from public.camp_masters where user_id in ("+ids.map(quoted).join()+");");
  queries.push("do $$ begin if exists (select from public.camp_limits where bucket in ("+buckets.map(quoted).join()+")) then raise exception 'Incomplete cleanup'; end if; end $$;","commit;");
  const path=dir+"/cleanup.sql";
  writeFileSync(path,queries.join("\n"),{mode:0o600});
  execFileSync("supabase",["db","query","--remote="+ref,"--file",path],{stdio:"inherit"});
  for(const {id} of log.rooms)
    requireSafe((await req(raw+"?select=id&id=eq."+id)).length===0,"Room cleanup pending");
  for(const id of [...ids].reverse()){
    await req(api.users+"/"+id,"DELETE");
    await req(api.users+"/"+id,"GET",undefined,undefined,[404]);
  }
  if(baseline){
    const after=await existingIds();
    pass("MP-28",[...baseline].every(id=>after.has(id)));
  }
  log.clean=true;
  pass("CLEANUP");
}
save();
try {
  if(journal) await journalRun();
  else if(multiplayer) await multiplayerRun();
  else {
    const sessions=await foundation();
    if(process.env.DINO_GATE==="live") await full(sessions);
  }
  log.completed=true;
} catch(e) {
  log.failure=e instanceof SafeError?e.message:"Unexpected service or assertion failure";
  console.error("FAIL",log.failure);
  process.exitCode=1;
} finally {
  save();
  try {await cleanup();}
  catch {console.error("Cleanup incomplete. Inspect private manifest",file); process.exitCode=1;}
}
