// Start npm run rehearsal separately and supply the password via the environment.
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:5173";
const password = process.env.CAMP_REHEARSAL_PASSWORD;
assert(
  password,
  "Use the same CAMP_REHEARSAL_PASSWORD as the local rehearsal.",
);
const path = "docs/design/visual-review/journey/";
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL });
const errors = [];
try {
  await mkdir(path, { recursive: true });
  const host = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "no-preference",
  });
  const guest = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "no-preference",
  });
  const others = await Promise.all(
    [820, 1366].map((width) =>
      browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion: "no-preference",
      }),
    ),
  );
  const players = [guest, ...others];
  for (const p of [host, ...players]) {
    p.on("pageerror", (error) => errors.push(error.message));
    p.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    p.on("dialog", (d) => d.accept());
    p.setDefaultTimeout(16000);
  }
  const button = (p, name) => p.getByRole("button", { name, exact: true });
  const press = (p, name) => button(p, name).click();
  async function shot(p, name) {
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((x) => x.decode()));
    });
    assert(
      await p
        .locator(".scene-body")
        .evaluate((node) => node.scrollWidth <= node.clientWidth + 1),
    );
    await p.screenshot({ path: path + name + ".png" });
  }
  await host.goto(base + "/facilitator");
  await host.getByLabel("Email").fill("demo@example.invalid");
  await host.getByLabel("Password", { exact: true }).fill(password);
  await press(host, "Sign in");
  await press(host, "Create Camp");
  await host.getByLabel("Camp name").fill("Synthetic island");
  const code = crypto.randomUUID().slice(0, 4).toUpperCase();
  await host.getByLabel("Room code").fill(code);
  await press(host, "Create Camp");
  await button(host, "Start Adventure").waitFor();
  await guest.goto(base);
  await button(guest, "Start Adventure").press("Enter");
  await guest.getByLabel("Room code").fill(code.toLowerCase());
  await press(guest, "Continue");
  await guest.getByLabel("Nickname").fill("Demo QA");
  await press(guest, "Rex");
  await shot(guest, "selection");
  await press(guest, "Join Camp");
  await press(guest, "I'm Ready");
  await button(guest, "Ready!").waitFor();
  await shot(guest, "lobby");
  const tab = await guest.context().newPage();
  await tab.goto(base);
  await button(tab, "Ready!").waitFor();
  await press(tab, "Leave Camp");
  await button(tab, "Start Adventure").waitFor();
  await host.getByText("1/1 online", {exact:true}).waitFor();
  await tab.close();
  await press(guest, "Leave Camp");
  await host.getByText("0/1 online", {exact:true}).waitFor({timeout:6000});
  for (const action of ["Back to Landing Page", "Continue Adventure"]) {
    await press(guest, "Start Adventure");
    await guest.getByLabel("Room code").fill(code);
    await press(guest, "Continue");
    await guest.getByRole("heading", { name: "Welcome Back!" }).waitFor();
    await guest.getByText("Demo QA", { exact: true }).waitFor();
    assert.equal(await guest.getByLabel("Nickname").count(), 0);
    if (action === "Continue Adventure") await shot(guest, "welcome-back");
    await press(guest, action);
  }
  await button(guest, "Ready!").waitFor();
  await guest.reload();
  await button(guest, "Ready!").waitFor();
  for (const [i, page] of others.entries()) {
    await page.goto(base + "/?camp=" + code);
    await press(page, "Continue");
    await press(page, ["Trico", "Stego"][i]);
    await page.getByLabel("Nickname").fill("Sample " + i);
    await press(page, "Join Camp");
    await press(page, "I'm Ready");
  }
  await host.locator("li").filter({ hasText: "Ready" }).nth(2).waitFor();
  await shot(host, "workspace");
  await press(guest, "Wave");
  await press(guest, "Wave");
  // Deliver a bounded synthetic outage without affecting the other contexts.
  const cutoff = route => route.fulfill({status:200, body:"synthetic interrupted JSON"});
  await guest.route("**/api/camp", cutoff);
  await guest.getByText(/Koneksi terputus/).waitFor();
  await guest.unroute("**/api/camp", cutoff);
  await guest.evaluate(() => window.dispatchEvent(new Event("online")));
  await guest.getByText(/Koneksi terputus/).waitFor({state:"hidden"});
  await button(guest,"Ready!").waitFor();
  await host.getByLabel("Announcement").fill("Synthetic welcome");
  await press(host, "Announce");
  await guest.getByRole("button", { name: "Dismiss announcement" }).click();
  await press(host, "Start Adventure");
  const stages = [
    "Dino Arrival",
    "Volcano Valley",
    "Whispering Cave",
    "Fossil Hunt",
    "Tree of Wisdom",
    "Crossing the River",
    "The Last Campfire",
  ];
  for (const [i, stage] of stages.entries()) {
    await guest.getByRole("heading", { name: stage, exact: true }).waitFor();
    await shot(guest, "stage-" + (i + 1));
    if (i === 6) break;
    if (i === 0) {
      const clocks = await Promise.all(players.map(async p => {
        const value = await p.getByRole("timer").innerText();
        const [m,s] = value.split(":").map(Number);
        return m*60+s;
      }));
      const drift = Math.max(...clocks)-Math.min(...clocks);
      console.log("Observed timer spread (seconds)",drift);
      assert(drift<=2);
    }
    if (i === 3) {
      await press(host, "Retro Journal");
      await press(host, "Volcano Valley");
      await host
        .getByLabel("Catatan Diskusi")
        .filter({ visible: true })
        .fill("Private memo");
      await host
        .getByText(/Saved · Private/)
        .filter({ visible: true })
        .waitFor();
      await host.reload();
      assert.equal(
        await host
          .getByLabel("Catatan Diskusi")
          .filter({ visible: true })
          .inputValue(),
        "Private memo",
      );
      await press(host, "Game Control");
      await press(host, "Reopen Stage");
      await host.getByRole("dialog").locator(".camp-select").click();
      await host.getByRole("option", { name: "Volcano Valley" }).click();
      await host
        .getByRole("dialog")
        .getByRole("button", { name: "Reopen Stage" })
        .click();
      for (const page of players)
        await page
          .getByText("Stage dibuka kembali oleh Camp Master.")
          .waitFor();
      assert(await button(host, "Reopen Stage").isDisabled());
      await press(guest, "Edit Deadline");
      await guest.locator("textarea").first().fill("Revised");
      await press(guest, "Save");
      await guest.getByText("Tersimpan di My Journal.").waitFor();
      for (const page of players) await press(page, "Finish Stage");
      await press(host, "Next Stage · Kembali ke Fossil Hunt");
      await press(host, "Retro Journal");
      await host.getByText("Data berubah").waitFor();
      await press(host, "Tampilkan semua");
      await host.locator(".publication input:checked").first().waitFor();
      await shot(host, "preparation");
    }
    for (const [index, page] of players.entries()) {
      const activity = [
        "Weather of Our Journey",
        "Deadline",
        "My Team",
        "Dino Appreciation",
        "Learning Seed",
        "My Wish for 2027",
      ][i];
      await press(page, activity);
      if (i === 0) {
        await press(page, ["Sunny", "Stormy", "Rainy"][index]);
        await page.getByText("4", { exact: true }).click();
      } else {
        if (i === 3) await page.getByLabel("Semua Orang").check();
        if (i === 2 || (i === 5 && index === 1))
          await page.getByLabel("Anonymously").check();
        await page
          .locator("textarea")
          .first()
          .fill("Example " + i + " guest " + index);
      }
      await press(page, "Save");
      await page.getByText("Tersimpan di My Journal.").waitFor();
      if (i === 0) await page.reload();
      await press(page, "Finish Stage");
      if (i === 5) {
        await page.locator('[data-step="crossing"] .walker').waitFor();
        assert.equal(await page.locator(".waiting").count(), 0);
        await page.locator('[data-step="reward"]').waitFor();
      }
      await page.getByText(/Finished ·/).waitFor();
    }
    await host.getByText(/3 \/ 3 Finished/).waitFor();
    await press(host, "Next Stage");
    await Promise.all(
      players.map((page) =>
        page.locator('.travel[data-step="travel"] .traveler').waitFor(),
      ),
    );
  }
  await guest.getByText(/Tunggu Camp Master membuka/).waitFor();
  await press(host, "Retro Journal");
  await press(host, "Dino Arrival");
  await host.locator(".results summary").filter({ hasText: "Sunny" }).click();
  await host
    .locator(".bulk")
    .filter({ visible: true })
    .getByText("Tampilkan semua")
    .click();
  await host.locator(".publication input:checked").first().waitFor();
  await press(host, "Show Presentation");
  await guest.locator(".results").getByText("Sunny").first().waitFor();
  await press(host, "Volcano Valley");
  await press(host, "Show Presentation");
  await guest.getByText("Revised").first().waitFor();
  await press(guest, "Dino Arrival");
  await press(host, "Dino Arrival");
  await press(host, "Hide Presentation");
  await button(guest, "Dino Arrival").waitFor({ state: "hidden" });
  await press(host, "Show Presentation");
  await button(guest, "Dino Arrival").waitFor();
  await press(guest, "Volcano Valley");
  await press(host, "Volcano Valley");
  await press(host, "Sembunyikan semua");
  await guest.getByText("Revised").waitFor({ state: "detached" });
  await press(host, "Tampilkan semua");
  await guest.getByText("Revised").first().waitFor();
  await press(host, "Whispering Cave");
  await press(host, "Show Presentation");
  await guest.locator(".results").getByText("Whispering Cave").waitFor();
  assert.equal(await guest.getByText(/Example 2/).count(), 0);
  await host.locator(".publication input").first().check();
  await guest
    .getByText(/Example 2/)
    .first()
    .waitFor();
  for (const stage of stages.slice(3, 6)) {
    await press(host, stage);
    await press(host, "Show Presentation");
    await guest.locator(".results").getByText(stage, { exact: true }).waitFor();
  }
  await press(host, "Game Control");
  await press(host, "Reopen Stage");
  await host.getByRole("dialog").locator(".camp-select").click();
  await host.getByRole("option", { name: "Tree of Wisdom" }).click();
  await host
    .getByRole("dialog")
    .getByRole("button", { name: "Reopen Stage" })
    .click();
  await guest.getByText("Stage dibuka kembali oleh Camp Master.").waitFor();
  await press(guest, "Edit Learning Seed");
  await guest.locator("textarea").first().fill("Updated private learning");
  await press(guest, "Save");
  await guest.getByText("Tersimpan di My Journal.").waitFor();
  await press(host, "Next Stage · Kembali ke The Last Campfire");
  await press(host, "Retro Journal");
  await button(guest, "Tree of Wisdom").waitFor();
  await press(guest, "Tree of Wisdom");
  assert.equal(await guest.getByText("Updated private learning").count(), 0);
  await press(guest, "Crossing the River");
  if (!process.env.NO_WISHES) {
    await press(host, "Crossing the River");
    await press(host, "Tampilkan semua saat penutupan");
    await guest.getByText("Akan dibuka saat End Adventure.").waitFor();
    assert.equal(await guest.getByText("Belum ada hasil yang ditampilkan.").count(), 0);
    await shot(guest, "reserved-wishes");
    await host.locator(".publication input:checked").first().waitFor();
  }
  assert.equal(await guest.getByText(/Example 5/).count(), 0);
  await press(host, "End Adventure");
  await host
    .getByRole("dialog", { name: "Akhiri Petualangan?" })
    .getByRole("button", { name: "End Adventure" })
    .click();
  for (const page of [host, ...players]) {
    await page.locator(".finale").waitFor();
    assert.equal(await page.locator(".camper").count(), 3);
  }
  await others[0].reload();
  await others[0].locator(".finale").waitFor();
  await guest.locator(".fireworks").waitFor();
  await shot(guest, "ending");
  await button(guest, "Lihat Hasil Retrospective").waitFor({ timeout: 60000 });
  await guest.reload();
  await guest.locator(".finale").waitFor();
  await press(guest, "Lihat Hasil Retrospective");
  await guest.getByText("Our 2026 Journal").waitFor();
  await press(guest, "Back to Campfire");
  await guest.locator(".finale").waitFor();
  await press(host, "Lihat Hasil Retrospective");
  await press(host, "Reports & Export");
  const snapshot=host.waitForResponse(r=>r.url().includes("/api/camp") && r.request().postDataJSON()?.op==="export");
  await press(host, "Preview Published Journal");
  const reportSnapshot=(await (await snapshot).json()).report;
  const page = host.locator(".camp-report:visible");
  await page.waitFor();
  const preview = await page.textContent();
  const headings = await page.locator("h3").allTextContents();
  for (const mode of ["Markdown", "Excel"]) {
    const [file] = await Promise.all([
      host.waitForEvent("download"),
      press(host, "Export " + mode),
    ]);
    assert.equal(file.suggestedFilename(),mode==="Excel"?"Dino-Camp.xml":"Dino-Camp.md");
    const stream = await file.createReadStream();
    const parts=[];
    for await (const part of stream) parts.push(part);
    const output=Buffer.concat(parts).toString("utf8");
    if(mode==="Markdown") {
      assert.deepEqual(output.split("\n").filter(line=>line.startsWith("## ")).map(line=>line.slice(3)),headings);
      assert.equal(output,await host.evaluate(async data=>(await import("/src/features/export.ts")).markdown(data),reportSnapshot));
    }
    else {
      assert(await host.evaluate(text=>{
        const doc=new DOMParser().parseFromString(text,"application/xml");
        const cells=Array.from(doc.getElementsByTagName("Data"));
        return !doc.querySelector("parsererror") && cells.length>0 &&
          cells.every(cell=>cell.getAttribute("ss:Type")==="String") &&
          !text.includes("ss:Formula");
      },output));
    }
    assert(
      !output.includes("Private memo") &&
        (output.match(/Example 2 guest/g) ?? []).length === 1 &&
        output.includes("Deadline"),
    );
  }
  // Keep the exact print section for Chromium PDF rendering without a system dialog.
  await host.evaluate(()=>{
    window.print=()=>{
      const section=document.querySelector(".print-journal").cloneNode(true);
      section.id="synthetic-print";
      document.body.append(section);
    };
  });
  await press(host,"Export PDF");
  const print=host.locator("#synthetic-print");
  await print.waitFor({state:"attached"});
  const paper=await print.textContent();
  assert.equal(paper,preview);
  assert(paper.includes("Deadline") && !paper.includes("Private memo"));
  const pdf=await host.pdf({format:"A4"});
  assert.equal(pdf.subarray(0,5).toString(),"%PDF-");
  await print.evaluate(node=>node.remove());
  await press(host, "Preview Facilitator Archive");
  await host
    .getByText(/Private memo/)
    .first()
    .waitFor();
  await press(host, "Archive");
  await guest.getByText(/Akses Camp ditutup/).waitFor();
  await writeFile(path + "console.json", JSON.stringify(errors));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
