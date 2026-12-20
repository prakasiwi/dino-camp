import {expect,it} from "vitest";
import {validateTarget,validatePassword,emailAddress,existingStatus} from "../../tools/q2-admin.mjs";
const pw="Synthetic!Only1234", email="unit@example.invalid";
it("rejects invalid addresses",()=>{
  expect(()=>emailAddress("missing.domain")).toThrow();
  expect(emailAddress(" Unit@example.invalid ")).toBe(email);
});
it("refuses weak input and mismatched passwords",()=>{
  expect(()=>validatePassword("weak","weak",email)).toThrow();
  expect(()=>validatePassword(pw,"mismatch",email)).toThrow("Confirmation");
  expect(()=>validatePassword(pw,pw,email)).not.toThrow();
});
it("rejects project mismatch before network access",()=>{
  expect(()=>validateTarget({VITE_SUPABASE_URL:"https://invalid.example"},"other")).toThrow();
});
it("distinguishes previously seeded, disabled and ordinary accounts",()=>{
  expect(existingStatus({active:true})).toBe("Already active");
  expect(existingStatus({active:false})).toMatch(/enable/);
  expect(()=>existingStatus(undefined)).toThrow("Refusing privilege elevation");
});

it("does not create or update an existing account in the provisioning path", async()=>{
  const {createAdmin}=await import("../../tools/q2-admin.mjs");
  const calls=[];
  const admin=createAdmin(async(path,method="GET")=>{
    calls.push(method);
    if(path.includes("users")) return {users:[{email,id:"test"}]};
    return [{user_id:"test",active:true}];
  });
  expect(await admin.provision(email,pw)).toBe("Already active");
  expect(calls).toEqual(["GET","GET"]);
});
it("fails closed on partial provisioning and reports only the new ID",async()=>{
  const {createAdmin}=await import("../../tools/q2-admin.mjs");
  const admin=createAdmin(async(path,method="GET")=>{
    if(path.includes("page=")) return {users:[]};
    if(path.includes("users")) return {id:"new",email,email_confirmed_at:"confirmed"};
    if(method==="POST") throw Error(pw);
    return [];
  });
  await expect(admin.provision(email,pw)).rejects.toThrow(/^Partial provisioning\. Check Auth user new and camp-master:list\. Verify ownership and role before manual reconciliation\. No auto-elevation\.$/);
});
it("keeps reset disabled after a failed Admin API password change",async()=>{
  const {createAdmin}=await import("../../tools/q2-admin.mjs");
  const states=[];
  const admin=createAdmin(async(path,method,body)=>{
    if(method==="PUT") throw Error("interrupted");
    if(method==="PATCH") states.push(body.active);
    return [{active:false}];
  });
  await expect(admin.reset({id:"test"},pw,true)).rejects.toThrow("interrupted");
  expect(states).toEqual([false]);
});
