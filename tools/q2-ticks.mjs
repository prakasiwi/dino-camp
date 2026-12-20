// Both sessions must see a positive control. Silence alone is insufficient.
import {origin,requireSafe} from "./q2-admin.mjs";
export async function testTicks(key, pairs, change) {
  const sockets=[];
  let firstTick;
  const subs=pairs.map(([session,room])=>{
    const ws=new WebSocket(origin.replace("https:","wss:")+"/realtime/v1/websocket?apikey="+encodeURIComponent(key)+"&vsn=1.0.0");
    sockets.push(ws);
    const events=[];
    const ready=new Promise((resolve,reject)=>{
      ws.onopen=()=>ws.send(JSON.stringify({
        topic:"realtime:q2:"+room, event:"phx_join", ref:"1",
        payload:{access_token:session.access_token,config:{broadcast:{self:false},presence:{key:""},
          postgres_changes:[{event:"UPDATE",schema:"public",table:"camp_ticks"}]}}
      }));
      ws.onerror=ws.onclose=()=>reject(Error("Socket unavailable"));
      ws.onmessage=({data})=>{
        try{
          const {event,payload}=JSON.parse(data);
          if(event==="system" && payload.extension==="postgres_changes" && payload.status==="ok") resolve();
          if(event==="postgres_changes") {
            firstTick ??= performance.now();
            events.push(payload.data);
          }
        } catch {reject(Error("Invalid event"));}
      };
    });
    return {ws,ready,events,room};
  });
  let timer;
  try{
    await Promise.race([Promise.all(subs.map(s=>s.ready)),new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(Error("Subscription timeout")),12000);
    })]);
    const start=performance.now();
    await change();
    await new Promise(resolve=>setTimeout(resolve,4000));
    for(const {ws,events,room} of subs){
      requireSafe(ws.readyState===1 && events.length>0 && events.every(e=>
        e.table==="camp_ticks" && e.record.room_id===room &&
        Object.keys(e.record).sort().join()==="room_id,version" &&
        Object.keys(e.old_record??{}).every(k=>["room_id","version"].includes(k))
      ),"Realtime isolation or delivery failed");
    }
    return Math.round(firstTick-start);
  }finally{
    clearTimeout(timer);
    for(const ws of sockets) ws.close();
  }
}
