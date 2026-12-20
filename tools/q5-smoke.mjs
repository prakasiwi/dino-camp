// Browser smoke against a single approved deployment. No bypass token or fixture writes.
import {chromium} from "playwright";
import assert from "node:assert/strict";
import {createInterface} from "node:readline/promises";
const target=new URL(process.argv[2]);
assert(target.href===target.origin+"/" && target.protocol==="https:" && !target.port);
assert(target.hostname==="dino-camp.prakasiwi.com" || /^dino-camp[-a-z0-9]*\.vercel\.app$/.test(target.hostname));
const browser=await chromium.launch({headless:false,channel:process.env.CHROME_CHANNEL});
try {
  const page=await browser.newPage();
  let exceptions=0;
  page.on("pageerror",()=>exceptions++);
  await page.goto(target.origin);
  if(process.argv.includes("--protected")){
    const tty=createInterface({input:process.stdin,output:process.stdout});
    try{await tty.question("Use the approved Vercel access flow in Chrome, then press Enter. ");}finally{tty.close();}
  }
  for(const path of ["/","/facilitator"]){
    const address=target.origin+path;
    await page.goto(address);
    const response=await page.reload();
    assert(response.ok() && page.url()===address);
    await page.locator("#root button").first().waitFor();
    assert(await page.locator('script[src^="/assets/"]').count());
    console.log("PASS route, refresh and interactive shell",path);
  }
  const api=await page.request.post(target.origin+"/api/camp",{data:{op:"list"},maxRedirects:0});
  assert.equal(api.status(),400);
  assert.match(api.headers()["content-type"],/application\/json/);
  assert.match(api.headers()["cache-control"],/no-store/);
  assert.equal(typeof (await api.json()).error,"string");
  console.log("PASS anonymous denial and JSON cache control");
  const get=async(path,mime)=>{
    const u=new URL(path,target);
    assert(u.origin===target.origin && u.pathname.startsWith("/assets/"));
    const r=await page.request.get(u.href,{maxRedirects:0});
    assert(r.ok() && mime.test(r.headers()["content-type"]),u.pathname);
    return r;
  };
  const images=await (await get("/assets/asset-manifest.json",/json/)).json();
  await get(images.assets[0].path,/image\/png/);
  const audio=await (await get("/assets/audio/audio-manifest.json",/json/)).json();
  const track=Object.values(audio.assets).find(a=>a.category==="sfx");
  await get(track.path,/(audio|application)\/ogg/);
  await get(track.path.replace(/\.ogg$/,".wav"),/audio\/(x-)?wav/);
  const script=await page.locator('script[src^="/assets/"]').first().getAttribute("src");
  const js=await (await get(script,/javascript/)).text();
  assert(js.includes("zuzwmzqtsneakxbesipr.supabase.co"));
  assert(!/sb_secret_|x-rehearsal|localhost:|\/(report|audio|visual)-review/.test(js));
  assert.equal(exceptions,0);
  console.log("PASS sampled asset MIME, public project URL and shell exceptions");
} finally {await browser.close();}
