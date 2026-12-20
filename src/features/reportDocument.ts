import { forms, stages, weather, type Values } from "../schemas/game";
import { label, titles } from "../schemas/journal";

export type Report = Record<string, Values[]>;
export type Card = { author?: string; status?: string; fields: Values };
export type Group = { title: string; bucket?: string; cards: Card[] };
export type Section = { title: string; stage?: number; groups: Group[] };
export type DocumentModel = { title: string; scope: string; sections: Section[] };

const phases: Values = {
  lobby:"Camp Lobby", input:"In progress", arrival:"Campfire", review:"Review",
  recap:"Presentation", voting:"Voting", actions:"Action Plan", wishes:"Wishes",
  ending:"Closing", ended:"Completed",
};
const captions: Values = {
  title:"Judul", description:"Deskripsi", topics:"Topik", changes:"Perubahan",
  reviewed:"Ditinjau", priority:"Prioritas", source:"Sumber", text:"Catatan",
  type:"Aktivitas", votes:"Suara", followUp:"Tindak lanjut", notes:"Catatan",
};
const clean = (fields:Values) => Object.fromEntries(Object.entries(fields)
  .filter(([,v])=>typeof v==="string" && v.trim()));
const compare = (a:string,b:string) => a < b ? -1 : a > b ? 1 : 0;
const order = (a:Card,b:Card) => compare(a.author??"",b.author??"") ||
  compare(JSON.stringify(a.fields),JSON.stringify(b.fields)) || compare(a.status??"",b.status??"");

function response(row:Values, kind:string):Card {
  // Submitted fields have localized labels from the authorized server projection.
  const form=forms.find(f=>f.name===kind);
  const values=clean(row);
  for(const key of ["stage","type","kind","category","author","identity","publication","selected","dino","Weather"])
    delete values[key];
  const fields:Values={};
  for(const f of form?.fields??[]){
    const key=label(f.key,kind);
    if(values[key]){
      if(!f.rating) fields[key]=values[key];
      delete values[key];
    }
  }
  for(const key of Object.keys(values).sort()) fields[key]=values[key];
  return {author:row.author,status:row.publication,fields};
}

function details(row:Values):Card {
  const fields:Values={};
  for(const [key,value] of Object.entries(clean(row))) {
    if(key==="stage") continue;
    fields[captions[key] || label(key) || key]=value;
  }
  return {fields};
}

function completion(rows:Values[]) {
  return rows.map(({nickname,finished})=>{
    const ids=new Set((finished??"").split(",").map(Number));
    const names=stages.slice(1,7).filter((_,i)=>ids.has(i+1));
    return {author:nickname,fields:clean({
      "Completed Gameplay Stages":names.length+"/6",
      "Tahap selesai":names.join(", "),
    })};
  }).sort(order);
}

// Input is already authorized. No view of members, answer proofs or raw room data.
export function normalize(data:Report):DocumentModel {
  const session=data.Session?.[0];
  if(!session || !["Archive","Journal"].includes(session.scope)){
    return {title:"Dino Camp",scope:"",sections:Object.entries(data)
      .filter(([,rows])=>rows.length)
      .map(([title,rows])=>({title,groups:[{title:"",cards:rows.map(fields=>({fields}))}]}))};
  }
  const archive=session.scope==="Archive";
  const scope=archive?"Private · Facilitator Archive":"Shareable · Published Journal";
  const sections:Section[]=[];
  let responses=0,wishes=0;
  const sources=archive ? data.Sources??[] : titles.flatMap(t=>data[t]??[]).filter(r=>r.author && r.type);
  for(const [index,name] of stages.slice(1).entries()){
    const stage=index+1;
    const groups:Group[]=[];
    const add=(title:string,cards:Card[],bucket?:string)=>{
      const valid=cards.filter(c=>c.author || Object.keys(c.fields).length);
      if(valid.length) groups.push({title,cards:valid,bucket});
    };
    const rows=data[titles[index]]??[];
    const metrics=(archive?(data.Metrics??[]).filter(m=>m.stage===name):rows)
      .filter(m=>m.average && m.n)
      .sort((a,b)=>compare(a.label,b.label));
    add("Penilaian agregat",metrics.map(m=>({fields:{[m.label]:m.average+" / 5 · "+m.n+" penilaian"}})));
    for(const form of forms.filter(f=>f.tab===index)){
      const entries=sources.filter(r=>(archive?r.kind:r.type)===form.name);
      if(!entries.length) continue;
      if(stage===7) wishes+=entries.length;
      else responses+=entries.length;
      const cards=(items:Values[])=>items.map(r=>response(r,form.name)).sort(order);
      if(stage===1){
        const categories=[...new Set(entries.map(r=>r.Weather||r.category||"Cuaca terdahulu"))];
        const ordered=[...weather,...categories.filter(w=>!weather.includes(w)).sort()];
        for(const w of ordered){
          const subset=entries.filter(r=>(r.Weather||r.category||"Cuaca terdahulu")===w);
          if(subset.length) add(form.name,cards(subset),
            w+" · "+subset.length+" peserta ("+Number((subset.length*100/entries.length).toFixed(1))+"%)");
        }
      }else add(stage===7?titles[6]:form.name,cards(entries));
    }
    const notes=archive
      ? (data["Catatan Diskusi"]??[]).filter(n=>n.stage===titles[index]).map(n=>({fields:clean({[n.visibility==="Shared"?"Shared":"Private"]:n.text})}))
      : rows.filter(n=>n["Hasil Diskusi Bersama"]).map(n=>({fields:{"Shared":n["Hasil Diskusi Bersama"]}}));
    add("Catatan Diskusi",notes);
    if(archive){
      for(const [key,title] of [["Reviews","Riwayat tinjauan"],["Preparation","Catatan persiapan"]]){
        add(title,(data[key]??[]).filter(r=>Number(r.stage)===stage).map(details));
      }
    }
    if(index<6) add("Dokumentasi terdahulu",rows.filter(r=>r.type && !r.author).map(details));
    if(groups.length) sections.push({stage,title:String(stage).padStart(2,"0")+". "+name,groups});
  }
  const overview:Section={title:"Session Overview",groups:[{title:"",cards:[{fields:clean({
    Camp:session.name,Edition:session.edition,"Adventure Status":phases[session.phase]||session.phase,
    Participants:session.participants,Responses:String(responses),
    Wishes:archive || wishes || ["ending","ended"].includes(session.phase)?String(wishes):"",
  })}]}]};
  if(archive && data.Completion?.length)
    overview.groups.push({title:"Stage Completion",cards:completion(data.Completion)});
  for(const key of ["Discussion","Voting","Action Plan"]){
    const cards=(data[key]??[]).map(details).filter(c=>Object.keys(c.fields).length);
    if(cards.length) overview.groups.push({title:key,cards});
  }
  if(!sections.length) overview.groups.push({title:"",cards:[{fields:{Hasil:"Belum ada hasil untuk ditampilkan."}}]});
  return {title:"Dino Camp — "+(/^\d{4}$/.test(session.edition)?"QA Retro ":"")+session.edition,scope,sections:[overview,...sections]};
}
