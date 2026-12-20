import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

export const ref = "zuzwmzqtsneakxbesipr";
export const origin = "https://" + ref + ".supabase.co";
export class SafeError extends Error {}
export function requireSafe(value, reason) {
  if (!value) throw new SafeError(reason);
}
export function validateTarget(env, linked) {
  requireSafe(linked === ref && env.VITE_SUPABASE_URL?.replace(/\/$/, "") === origin &&
    /^sb_publishable_[\w-]{20,}$/.test(env.VITE_SUPABASE_PUBLISHABLE_KEY) &&
    /^sb_secret_[\w-]{20,}$/.test(env.SUPABASE_SECRET_KEY), "Wrong project or configuration.");
}
export function emailAddress(input) {
  const email = input.trim().toLowerCase();
  requireSafe(email.length <= 254 && /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i.test(email), "Invalid email.");
  return email;
}
export function validatePassword(password, confirm, email) {
  requireSafe(password === confirm, "Confirmation does not match.");
  requireSafe(password.length >= 14 && Buffer.byteLength(password) <= 72 &&
    /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password) &&
    /[^a-zA-Z0-9\s]/.test(password) && !password.toLowerCase().includes(email),
    "Use 14+ characters, maximum 72 bytes, mixed case, a number and a symbol.");
}
export function client() {
  requireSafe(!process.env.CAMP_LOCAL_ENABLED && process.env.NODE_ENV!=="test","Use native connected configuration.");
  const env = parseEnv(readFileSync(".env.local", "utf8"));
  validateTarget(env, readFileSync("supabase/.temp/project-ref","utf8").trim());
  console.log("Target dino-camp", origin);
  async function request(path, method="GET", body, token, statuses=[200,201,204]) {
    requireSafe(/^\/(auth|rest)\/v1\//.test(path), "Invalid API path.");
    const res = await fetch(origin + path, {
      redirect:"error", signal:AbortSignal.timeout(15000), method,
      headers: { apikey:token === undefined ? env.SUPABASE_SECRET_KEY : env.VITE_SUPABASE_PUBLISHABLE_KEY,
        ...(token ? {Authorization:"Bearer "+token} : {}),
        "Content-Type":"application/json", Prefer:"return=representation" },
      body:body === undefined ? undefined : JSON.stringify(body),
    });
    requireSafe(statuses.includes(res.status), "Unexpected API status " + res.status);
    const raw = await res.text();
    return raw ? JSON.parse(raw) : null;
  }
  return {...createAdmin(request),publishable:env.VITE_SUPABASE_PUBLISHABLE_KEY};
}
export function createAdmin(request) {
  const users = "/auth/v1/admin/users";
  const roles = "/rest/v1/camp_masters";
  const rolePath = id => roles+"?user_id=eq."+encodeURIComponent(id);
  async function role(id) {
    const rows = await request(rolePath(id));
    requireSafe(Array.isArray(rows),"Role lookup failed.");
    return rows[0];
  }
  async function* accounts() {
    for (let page=1; ; page++) {
      const batch = (await request(users+"?page="+page+"&per_page=100")).users;
      requireSafe(Array.isArray(batch),"Account lookup failed.");
      for (const user of batch) yield user;
      if (!batch.length) break;
    }
  }
  async function find(email) {
    for await (const user of accounts()) if (user.email?.toLowerCase()===email) return user;
  }
  async function change(id, from, active) {
    const rows = await request(rolePath(id)+"&active=eq."+from,"PATCH",{active});
    requireSafe(rows?.length===1 && (await role(id))?.active===active,"Status changed concurrently or could not be verified.");
  }
  async function provision(email, password, created=()=>{}) {
    const existing = await find(email);
    if (existing) return existingStatus(await role(existing.id));
    await request(roles+"?select=user_id&limit=0");
    const user = await request(users,"POST",{email,password,email_confirm:true});
    created(user.id);
    try {
      const verified = await request(users+"/"+user.id);
      requireSafe(verified.id===user.id && verified.email===email && verified.email_confirmed_at && !verified.is_anonymous,"Unexpected account.");
      await request(roles,"POST",{user_id:user.id,active:true});
      requireSafe((await role(user.id))?.active===true,"Role not verified.");
      return "Created";
    } catch {
      throw new SafeError("Partial provisioning. Check Auth user "+user.id+" and camp-master:list. Verify ownership and role before manual reconciliation. No auto-elevation.");
    }
  }
  async function reset(user, password, active) {
    // Disable first. An interrupted reset must leave the account closed.
    if (active) await change(user.id,true,false);
    const updated = await request(users+"/"+user.id,"PUT",{password});
    requireSafe(updated.id===user.id,"Password update not verified.");
    if (active) await change(user.id,false,true);
  }
  return {request,users,roles,role,accounts,find,change,provision,reset};
}
export function existingStatus(role) {
  requireSafe(role,"Ordinary account. Refusing privilege elevation.");
  return role.active ? "Already active" : "Disabled. Use camp-master:enable.";
}
