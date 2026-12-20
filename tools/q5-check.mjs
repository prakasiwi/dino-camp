// Local release checks. No remote requests or real session needed.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {mkdtempSync,readFileSync,readdirSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {pathToFileURL} from "node:url";

const json = path => JSON.parse(readFileSync(path,"utf8"));
const config=json("vercel.json");
assert.deepEqual(config.rewrites,[{source:"/facilitator",destination:"/index.html"}]);
assert.deepEqual(config.regions,["sin1"]);
assert.deepEqual(readdirSync("api").filter(x=>!x.startsWith(".")),["camp.ts"]);
const out=mkdtempSync(join("node_modules",".camp-esm-"));
execFileSync("node_modules/.bin/tsc",["--strict","--module","NodeNext","--moduleResolution","NodeNext",
  "--target","es2022","--skipLibCheck","--outDir",out,"api/camp.ts"],{stdio:"inherit"});
writeFileSync(join(out,"package.json"),'{"type":"module"}');
const {default:api}=await import(pathToFileURL(join(out,"api/camp.js")));
for(const method of ["GET","POST"]){
  const headers=new Map();
  let response;
  const res={setHeader:(k,v)=>headers.set(k,v),end:body=>{response=JSON.parse(body);}};
  await api({method,headers:{"content-type":"application/json","x-rehearsal":"login"},body:{op:"list"}},res);
  assert.equal(res.statusCode,400);
  assert.equal(headers.get("Cache-Control"),"private, no-store");
  assert.equal(headers.get("Content-Type"),"application/json");
  assert.deepEqual(response,{error:"Periksa isian atau akses Camp."});
}
console.log("PASS native Node ESM, Vercel route configuration, unauthenticated requests and no-store JSON");
const visual=json("dist/assets/asset-manifest.json");
const audio=json("dist/assets/audio/audio-manifest.json");
const expected=new Set([...visual.assets,...visual.library].map(a=>a.path));
assert.equal(expected.size,406);
for(const {path} of Object.values(audio.assets)){
  expected.add(path);
  expected.add(path.replace(/\.ogg$/,".wav"));
}
assert.equal(expected.size,508);
const paths=new Set(readdirSync("dist",{recursive:true}).map(p=>"/"+p));
for(const p of expected){
  assert(paths.has(p),p);
  assert(readFileSync("dist"+p).equals(readFileSync("public"+p)),p);
}
assert.equal([...paths].filter(p=>p.endsWith(".woff2")).length,2);
for(const p of paths){
  if(!/\.(js|css|html)$/.test(p))continue;
  const s=readFileSync("dist"+p,"utf8");
  assert(!/\/Users\/|localhost:|sb_secret_|x-rehearsal|\/(audio|visual|report)-review|CAMP_REHEARSAL_PASSWORD|SUPABASE_SECRET_KEY/.test(s),p);
}
console.log("PASS 508 manifest assets with exact case and bytes, font count, production exclusions");
