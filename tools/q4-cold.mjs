// Synthetic child process with no warm callbacks or database credentials required.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {memoryStore} from "../server/rehearsal";
import {dispatch} from "../server/service";
import {tabs} from "../src/schemas/game";
const {body}=JSON.parse(readFileSync(0,"utf8"));
assert.equal(body.code,"QQ44");
assert.equal(body.phase,"ending");
const db=memoryStore();
await db.commit(body,0,false);
Date.now=()=>body.ending.until+1;
const send=(op,master)=>dispatch(db,{uid:master?"host":"guest",master},
  {op,code:body.code,roomId:body.id,value:"Journal",refs:tabs,confirm:true});
const {view}=await send("continueCamp",false);
assert.equal(view.phase,"ended");
assert.equal(view.ending.id,body.ending.id);
assert.deepEqual(view.opened,[0]);
assert.deepEqual(view.mine,body.members.guest.completed);
assert.equal(view.entries.length,2);
const {report}=await send("export",true);
assert.equal(report.Ringkasan[0].jawaban,"1");
assert.equal(report.Ringkasan[0].harapan,"1");
assert.equal((await db.load(body.code)).body.phase,"ended");
console.log("Restored",view.ending.id);
