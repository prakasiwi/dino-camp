// Run alongside npm run dev. No authenticated browser state or production records.
import {chromium} from "playwright";
import {mkdtemp,readFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import assert from "node:assert/strict";
const out=await mkdtemp(join(tmpdir(),"camp-report-"));
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL});
try {
  for(const [scope,name] of [["archive","Facilitator-Archive"],["journal","Published-Journal"]]){
    const page=await browser.newPage();
    await page.goto("http://localhost:5173/report-review?scope="+scope);
    const report=page.locator(".camp-report");
    await report.waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const original=await report.textContent();
    assert.equal(original.includes("Internal memo"),scope==="archive");
    assert.equal(original.includes("Never publish this"),scope==="archive");
    assert(!original.includes("Gambar tidak tersedia"));
    assert.equal(await report.locator("h3").count(),8);
    for(const width of [390,1280]){
      await page.setViewportSize({width,height:900});
      assert(await report.evaluate(node=>node.scrollWidth<=node.clientWidth));
    }
    for(const format of ["Markdown","Excel"]){
      const [file]=await Promise.all([page.waitForEvent("download"),
        page.getByRole("button",{name:"Export "+format}).click()]);
      const path=join(out,name+(format==="Excel"?".xml":".md"));
      await file.saveAs(path);
      const contents=await readFile(path,"utf8");
      if(format==="Markdown")
        assert.equal(contents,await readFile("docs/integration/phase-q4/samples/"+name+".md","utf8"));
      else assert(await page.evaluate(text=>{
        const doc=new DOMParser().parseFromString(text,"application/xml");
        return !doc.querySelector("parsererror") && doc.querySelectorAll("Worksheet").length===8 &&
          !text.includes("ss:Formula");
      },contents));
    }
    await page.evaluate(()=>{
      window.print=()=>document.body.append(document.querySelector(".print-journal").cloneNode(true));
    });
    await page.getByRole("button",{name:"Export PDF"}).click();
    const paper=page.locator(".print-journal");
    await paper.waitFor({state:"attached"});
    assert.equal(await paper.textContent(),original);
    await page.pdf({path:join(out,name+".pdf"),format:"A4"});
    await paper.evaluate(node=>node.remove());
    await page.locator("main").evaluate(node=>{node.style.height="auto";node.style.overflow="visible";});
    await report.screenshot({path:join(out,name+".png")});
    await page.close();
    console.log("PASS",name,out);
  }
} finally {await browser.close();}
