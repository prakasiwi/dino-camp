import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { client, emailAddress, existingStatus, requireSafe, SafeError, validatePassword } from "./q2-admin.mjs";

async function main() {
  const action=process.argv[2];
  requireSafe(process.argv.length===3 && ["seed","list","reset-password","enable","disable"].includes(action),"Invalid command.");
  requireSafe(process.stdin.isTTY && process.stdout.isTTY,"Use an interactive terminal.");
  const api=client();
  let muted=false;
  const output=new Writable({write(chunk,encoding,done){if(!muted) process.stdout.write(chunk);done();}});
  const rl=createInterface({input:process.stdin,output,terminal:true,historySize:0});
  rl.on("SIGINT",()=>rl.close());
  async function hidden(label) {
    process.stdout.write(label);
    muted=true;
    try {return await rl.question("");}
    finally {muted=false;process.stdout.write("\n");}
  }
  try {
    await api.request(api.roles+"?select=user_id&limit=0");
    if(action==="list") {
      for await(const user of api.accounts()) {
        if(user.is_anonymous) continue;
        const row=await api.role(user.id);
        if(row) console.log(JSON.stringify({email:user.email,id:user.id,active:row.active,created:user.created_at,lastSignIn:user.last_sign_in_at??null}));
      }
      return;
    }
    const email=emailAddress(await rl.question("Email: "));
    const user=await api.find(email);
    const role=user && await api.role(user.id);
    if(action==="seed" && user) return console.log(existingStatus(role));
    if(action!=="seed") {
      requireSafe(user && role,"Camp Master not found.");
      requireSafe(action==="reset-password" || role.active===(action==="disable"),"Invalid status transition.");
    }
    console.log(action,email,user?.id??"new account");
    let password;
    if(["seed","reset-password"].includes(action)) {
      password=await hidden("Password (14+ characters, mixed case, digit and symbol): ");
      validatePassword(password,await hidden("Confirm password: "),email);
    }
    const prompt=action==="seed"?"I verified email ownership. Type CREATE":"Type "+action.toUpperCase();
    requireSafe(await rl.question(prompt+" to confirm: ")===(action==="seed"?"CREATE":action.toUpperCase()),"Cancelled.");
    if(action==="seed") console.log(await api.provision(email,password));
    else {
      if(action==="reset-password") await api.reset(user,password,role.active);
      else await api.change(user.id,role.active,!role.active);
      console.log("Verified",action,". Prior Camp Master sessions cannot authorize new commands.");
    }
  } finally {rl.close();}
}
main().catch(e=>{
  console.error(e instanceof SafeError ? e.message : "Operation interrupted or unavailable. Check account status before retrying.");
  process.exitCode=1;
});
