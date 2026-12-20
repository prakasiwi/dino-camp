import {expect,it,vi} from "vitest";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {readFileSync} from "node:fs";
import {example,projections} from "../../tools/q41-fixture";
import {memoryStore} from "../../server/rehearsal";
import {dispatch} from "../../server/service";
import {register} from "../../src/game/shared/scene";
import {ReportPreview} from "../../src/features/ReportPreview";
import {normalize,type Report} from "../../src/features/reportDocument";
import {markdown,workbook,download} from "../../src/features/export";
import {stages} from "../../src/schemas/game";

const manifest=JSON.parse(readFileSync("public/assets/asset-manifest.json","utf8"));
register([...manifest.assets,...manifest.library]);
const room=await example();
const {Archive:a,Journal:j}=projections(room);
const md=markdown(j), archive=markdown(a);
const preview=(data:Report)=>renderToStaticMarkup(createElement(ReportPreview,{data}));
const groups=(data:Report,n:number)=>normalize(data).sections[n].groups;
const titles=(data:Report)=>normalize(data).sections.map(s=>s.title);
const copy=()=>structuredClone(room);

it("REP-01 mixed snapshots follow the stage registry",()=>{
  const r=copy(); r.snapshot.reverse();
  expect(markdown(projections(r).Journal)).toBe(md);
  expect(titles(a).slice(1)).toEqual(stages.slice(1).map((s,i)=>"0"+(i+1)+". "+s));
});
it("REP-02 one stage per section",()=>expect(archive.match(/^## 02\. Volcano Valley$/gm)).toHaveLength(1));
it("REP-03 river and tree order",()=>{
  expect(groups(j,6).map(g=>g.title)).toEqual(["Keep","Leave","Start"]);
  expect(groups(j,5).slice(0,3).map(g=>g.title)).toEqual(["Knowledge Seed","Learning Seed","Growth Seed"]);
});
it("REP-04 reopened requirement stays before cave",()=>{
  expect(md.indexOf("updated")).toBeGreaterThan(md.indexOf("02. Volcano"));
  expect(md.indexOf("updated")).toBeLessThan(md.indexOf("03. Whispering"));
});
it("REP-05 shared hierarchy",()=>{
  expect(titles(a)).toEqual(titles(j));
  expect(groups(a,6)).toEqual(groups(j,6).map(g=>({...g,cards:g.cards.map(c=>({...c,status:"Published"}))})));
});
it("REP-06 complete fields",()=>{
  for(const row of a.Sources) for(const [key,value] of Object.entries(row))
    if(!["stage","kind","identity","Weather"].includes(key)) expect(JSON.stringify(normalize(a))).toContain(JSON.stringify(value));
});
it("REP-07 each archive source once",()=>{
  const cards=normalize(a).sections.slice(1).flatMap(s=>s.groups.flatMap(g=>g.cards));
  expect(cards.filter(c=>c.author)).toHaveLength(room.snapshot.length);
});
it("REP-08 distinct requirement cards",()=>expect(groups(j,2).find(g=>g.title==="Requirement")?.cards).toHaveLength(2));
it("REP-09 hidden sources excluded",()=>{
  for(const text of [md,workbook(j),preview(j)]) expect(text).not.toMatch(/Never publish this|Synthetic Deadline issue/);
});
it("REP-10 archive includes hidden and visible",()=>{
  expect(archive).toContain("Never publish this"); expect(archive).toContain("Reserved anonymous");
});
it("REP-11 anonymous alias only",()=>{
  const alias=room.snapshot.find(e=>e.kind==="My Feelings")!;
  expect(alias.author).toMatch(/^Dino /);
  for(const text of [archive,md,workbook(j),preview(a)]){
    expect(text).toContain(alias.author); expect(text).not.toContain(alias.id);
    expect(text).not.toMatch(/demo-2|ownership|sourceId/);
  }
});
it("REP-12 private stage note",()=>{
  expect(archive).toContain("Internal memo");expect(md).not.toContain("Internal memo");
});
it("REP-13 shared note under Tree",()=>expect(JSON.stringify(groups(j,5))).toContain("Jumat"));
it("REP-14 scoped distribution and averages",()=>{
  expect(JSON.stringify(groups(j,1))).toContain("Rainy · 2 peserta (66.7%)");
  expect(JSON.stringify(groups(j,3))).toContain("4.00 / 5");
});
it("REP-15 no individual ratings",()=>expect(JSON.stringify(a.Sources)).not.toMatch(/Rating|\/5/));
it("REP-16 empty sections omitted",()=>{
  const empty=markdown({Session:j.Session});
  expect(empty).not.toMatch(/Reviews|Sources|Preparation|Metrics|Diskusi|NaN|Ringkasan/);
  expect(empty).toContain("Belum ada hasil");
});
it("REP-17 ampersands encoded once",()=>{
  expect(md).toContain("Leadership & Support");
  expect(preview(j)).toContain("Leadership &amp; Support");
  expect(workbook(j)).not.toContain("&amp;amp;");
});
it("REP-18 Unicode and line breaks",()=>{
  for(const text of [preview(a),workbook(j),md]) expect(text).toMatch(/🌱.*\nPastikan/);
});
it("REP-19 long text preserved",()=>{
  for(const text of [md,preview(j),workbook(j)]) expect(text.match(/Pastikan setiap/g)).toHaveLength(14);
});
it("REP-20 previews, Markdown and workbook agree with saved examples",()=>{
  for(const [scope,data] of Object.entries({Archive:a,Journal:j})){
    expect(preview(data)).not.toContain("Gambar tidak tersedia");
    for(const text of [preview(data),markdown(data),workbook(data)]){
      let pos=-1;
      for(const title of titles(data)){expect(text.indexOf(title)).toBeGreaterThan(pos);pos=text.indexOf(title);}
    }
    const samples=JSON.parse(readFileSync("src/review/report-samples.json","utf8"));
    const name=scope==="Archive"?"Facilitator-Archive":"Published-Journal";
    expect(markdown(samples[scope])).toBe(readFileSync("docs/integration/phase-q4/samples/"+name+".md","utf8"));
  }
});
it("REP-21 print uses entire preview subtree and removes temporary copy",()=>{
  const clone={classList:{add:vi.fn()},querySelectorAll:()=>[],remove:vi.fn()};
  const node={cloneNode:vi.fn(()=>clone)};
  const append=vi.fn(),print=vi.fn();
  vi.stubGlobal("document",{body:{append}});vi.stubGlobal("window",{print});
  try{
    download("PDF",a,node as unknown as HTMLElement);
    expect(node.cloneNode).toHaveBeenCalledWith(true);
    expect(append).toHaveBeenCalledWith(clone);expect(print).toHaveBeenCalledOnce();expect(clone.remove).toHaveBeenCalledOnce();
  }finally{vi.unstubAllGlobals();}
});
it("REP-22 pre-ending disclosure blocked",()=>{
  const r=copy();delete r.ending;r.phase="arrival";
  expect(markdown(projections(r).Journal)).not.toContain("Reserved anonymous");
});
it("REP-23 single closing placement",()=>{
  for(const text of [md,archive]){
    expect(text.match(/Reserved anonymous/g)).toHaveLength(1);
    expect(text).toMatch(/07\. The Last Campfire[\s\S]*A Sky Full of Wishes[\s\S]*Reserved anonymous/);
  }
});
it("REP-24 appreciation recipients and message",()=>{
  expect(md).toContain("Nara Demo, Bima Demo");expect(md).toContain("Synthetic Dino Appreciation message");
});
it("REP-25 completed room without selected array",()=>{
  const r=copy();delete r.selected;
  expect(markdown(projections(r).Archive)).toEqual(archive);
});
it("REP-26 input unchanged",()=>{
  const before=structuredClone(a);preview(a);workbook(a);markdown(a);expect(a).toEqual(before);
});
it("REP-27 selection is distinct from disclosure",()=>{
  const r=copy();r.opened=[1];
  expect(new Set(projections(r).Archive.Sources.map(x=>x.publication))).toEqual(new Set(["Published","Selected","Hidden"]));
});
it("REP-28 both participant and foreign owner denied",async()=>{
  const db=memoryStore();await db.commit(copy(),0,false);
  for(const actor of [{uid:"demo-1",master:false},{uid:"demo-4",master:true}])
    await expect(dispatch(db,actor,{code:room.code,roomId:room.id,op:"export",value:"Archive",confirm:true})).rejects.toThrow();
});
it("REP-29 authorized counts",()=>{
  for(const data of [a,j]){
    const info=groups(data,0)[0].cards[0].fields;
    const rows=room.snapshot.filter(e=>data===a||room.revealed.includes(e.id));
    const wishes=rows.filter(e=>e.kind==="My Wish for 2027").length;
    expect(info).toMatchObject({Responses:String(rows.length-wishes),Wishes:String(wishes)});
  }
});
it("REP-30 inert text, XML string cells and Markdown list escapes",()=>{
  const x=structuredClone(a);x.Sources[0].Deskripsi="<script>alert(1)</script>\n1. list\n---\n# title";
  for(const text of [preview(x),workbook(x),markdown(x)]) expect(text).not.toMatch(/<script>|ss:Formula/);
  expect(markdown(x)).toContain("1\\. list");
  expect(workbook(x)).toContain('ss:Type="String">=1+1');
});
