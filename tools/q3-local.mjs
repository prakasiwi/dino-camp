import {memoryStore} from "../server/rehearsal";
import {dispatch} from "../server/service";
import {profile} from "./q3-profile.mjs";
import {requireSafe} from "./q2-admin.mjs";
for (const count of [7,30]){
  const store=memoryStore(),host={uid:"host",master:true};
  const command=(s,op,p)=>dispatch(store,s,{op,...p});
  const config={name:"Synthetic",description:"",edition:"2026",duration:60,limit:count,late:true,sfx:true,music:true};
  const {view:room}=await command(host,"create",{config});
  console.log("Synthetic memory store only. No Supabase requests.");
  const guests=Array.from({length:count},(_,i)=>({uid:"guest-"+i,master:false}));
  await profile({host,guests,room,command,pass:(id,ok)=>{requireSafe(ok,id);console.log("PASS",id);},
    metrics:m=>console.log("In-memory only",JSON.stringify(m))});
  const row=await store.load(room.code);
  console.log("Final aggregate JSON bytes",Buffer.byteLength(JSON.stringify(row.body)),"revision",row.revision);
}
