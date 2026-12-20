// Only the loopback rehearsal backend supports the synthetic login header.
import {journalScenario,syntheticConfig} from "./q4-journal";
const password=process.env.CAMP_REHEARSAL_PASSWORD;
if(!password || password.length<12) throw Error("Set the same synthetic rehearsal password in both terminals.");
const post=async(body,headers)=>{
  const res=await fetch("http://127.0.0.1:5173/api/camp",{
    method:"POST",redirect:"error",signal:AbortSignal.timeout(15000),
    headers:{"Content-Type":"application/json",...headers},body:JSON.stringify(body)
  });
  if(!res.ok) throw Error("Local fixture request rejected. Check npm run rehearsal.");
  return res.json();
};
const sessions=[];
for(let i=0;i<4;i++){
  const session=await post({master:i===0,password:i===0?password:undefined},{"x-rehearsal":"login"});
  if(!session.access_token) throw Error("Expected a local rehearsal session.");
  sessions.push({Authorization:"Bearer "+session.access_token});
}
const {view}=await post({op:"create",config:syntheticConfig},sessions[0]);
await journalScenario({
  send:(actor,c)=>post({...c,roomId:view.id,code:view.code},sessions[actor]),
  pass(id,ok){if(!ok)throw Error(id);},prepare:true,wait:async()=>{}
});
console.log("Local rehearsal only. Join before the facilitator advances from Crossing the River.");
console.log("http://127.0.0.1:5173/?camp="+view.code);
