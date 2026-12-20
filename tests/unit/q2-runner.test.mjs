import { expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const labels = ["rls","policies","publication","trigger","rpc","backend","anon","authenticated"];
const pass = labels.map(key => "│ DCQ2_" + key + "_PASS │").join("\n");
const sql = name => readFileSync("supabase/tests/" + name + ".sql", "utf8")
  .replace(/--[^\n]*/g, "").trim();

it("uses CLI 3.6 read-only statements and keeps role/rate probes transactional", () => {
  for (const file of ["inspect","q2","q2-preflight"]) {
    const statements = sql(file).split(";").map(s=>s.trim()).filter(Boolean);
    expect(statements.length).toBeGreaterThan(0);
    for (const statement of statements) {
      expect(statement).toMatch(/^(select|with)\b/i);
      const unquoted = statement.replace(/'(?:''|[^'])*'/g, "");
      expect(unquoted).not.toMatch(/\b(do|insert|delete|update|truncate)\b/i);
    }
  }
  expect(sql("q2")).toContain("passed is true");
  for (const file of ["access","foundation"]) {
    expect(sql(file)).toMatch(/^begin;[\s\S]+rollback;/i);
    expect(sql(file)).not.toMatch(/\bcommit;/i);
  }
});

// Exercise both shell wrappers with no network, credentials, project files or live fixtures.
function simulate(verdicts, status = 0, args = [], input = "TEST\n") {
  const root = mkdtempSync(join(tmpdir(), "dc-q2-test-"));
  try {
    for (const name of ["tools","bin","supabase/.temp"])
      mkdirSync(join(root,name),{recursive:true});
    for (const name of ["q2-security.sh","q1-closure.sh","q-catalog.sh","q2-verdicts.mjs"])
      copyFileSync("tools/"+name, join(root,"tools",name));
    writeFileSync(join(root,"supabase/.temp/project-ref"),"zuzwmzqtsneakxbesipr");
    const shim = (name,body) => writeFileSync(join(root,"bin",name),"#!/bin/bash\n"+body,{mode:0o700});
    shim("npm","exit 0");
    shim("node",`case "$*" in
      *q2-verdicts.mjs*) exec "$NODE" "$@" ;;
      *q2-live.mjs*) echo fixture-stage ;;
      *q1-check.mjs*) exit 0 ;;
      *) exit 9 ;;
    esac`);
    shim("supabase",`echo "$*" >> commands
    case "$*" in
      *inspect.sql*) echo '{"foundation":"CATALOG_DETAIL"}' ;;
      *q2.sql*) echo "$VERDICTS"; exit "$QUERY_EXIT" ;;
    esac`);
    const result = spawnSync("/bin/bash",["tools/q2-security.sh",...args],{
      cwd:root,encoding:"utf8",input,
      env:{ PATH:join(root,"bin")+":/usr/bin:/bin", NODE:process.execPath,
        VERDICTS:verdicts,QUERY_EXIT:String(status) },
    });
    const commands = readFileSync(join(root,"commands"),"utf8").trim().split("\n");
    for (const file of ["inspect","access","foundation","q2"]) {
      const matches = commands.filter(c=>c.includes("tests/"+file+".sql"));
      expect(matches).toHaveLength(1);
      expect(matches[0].includes("--read-only")).toBe(["inspect","q2"].includes(file));
    }
    expect(result.stdout).not.toContain("CATALOG_DETAIL");
    return result;
  } finally {
    rmSync(root,{recursive:true,force:true});
  }
}
it("reaches confirmed fixtures only with all eight passing verdicts",()=>{
  const result = simulate(pass);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stdout).toContain("fixture-stage");
});
it.each([
  ["failed",pass.replace("rls_PASS","rls_FAIL"),0],
  ["missing",pass.split("\n").slice(1).join("\n"),0],
  ["empty","",0],
  ["duplicate",pass+"\nDCQ2_rpc_PASS",0],
  ["unexpected",pass+"\nDCQ2_extra_PASS",0],
  ["SQL error with output",pass,1],
])("stops before fixture creation on %s",(_,output,status)=>{
  const result = simulate(output,status);
  expect(result.status).toBeGreaterThan(0);
  expect(result.stdout).not.toContain("fixture-stage");
  expect(result.stdout).not.toContain("Type TEST");
});

it.each(["multiplayer","journal"])("%s live profile requires explicit confirmation after the catalog checks",(mode)=>{
  const cancel=simulate(pass,0,[mode],"NO\n");
  expect(cancel.status).toBe(2);
  expect(cancel.stdout).not.toContain("fixture-stage");
  const confirmed=simulate(pass,0,[mode]);
  expect(confirmed.status).toBe(0);
  expect(confirmed.stdout).toContain("fixture-stage");
});
