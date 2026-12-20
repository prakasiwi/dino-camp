import {memoryStore} from "../server/rehearsal";
import {dispatch} from "../server/service";
import {publishSelections} from "../server/publication";
import {scopedReport} from "../server/report";
import {tabs} from "../src/schemas/game";
import {journalScenario, syntheticConfig} from "./q4-journal";

// Local only. Run every registered activity, including an edit during reopen.
export async function example(){
  const db=memoryStore();
  const host={uid:"demo-0",master:true};
  const view=(await dispatch(db,host,{op:"create",config:syntheticConfig})).view!;
  await journalScenario({
    send:(i,c)=>dispatch(db,{uid:"demo-"+i,master:i===0||i===4},{...c,code:view.code,roomId:view.id}),
    pass:(id,ok)=>{if(!ok) throw Error(id);},
    wait:async()=>{
      const row=(await db.load(view.code))!;
      row.body.ending!.until=Date.now()-1;
      await db.commit(row.body,row.revision,false);
    },
  });
  const room=(await db.load(view.code))!.body;
  room.opened=[5,1,2,0,4,3];
  room.notes![5]={text:"Bagikan contoh pengujian setiap Jumat.",revision:1,shared:true};
  room.snapshot.find(e=>e.data.issue==="Second requirement")!.data.issue=
    "Leadership & Support 🌱\n"+"Pastikan setiap skenario memiliki contoh yang dapat diuji. ".repeat(14)+"\nSelesai.";
  room.snapshot.find(e=>e.kind==="Dino Appreciation")!.data.recipients="Nara Demo, Bima Demo";
  room.snapshot.find(e=>e.weather==="Sunny")!.data.reason="Semua rilis berjalan lancar.";
  room.selected=room.snapshot.filter(e=>e.kind!=="Deadline" && e.data.wish!=="Never publish this").map(e=>e.id);
  publishSelections(room);
  return room;
}
export function projections(room:Awaited<ReturnType<typeof example>>){
  return {Archive:scopedReport(room,"Archive",tabs,true),Journal:scopedReport(room,"Journal",tabs,true)};
}
