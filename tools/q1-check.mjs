// Read-only local verification, with separately enabled network checks.
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { parseEnv } from "node:util";
import { resolve } from "node:path";

const project = "zuzwmzqtsneakxbesipr";
const url = "https://" + project + ".supabase.co";
const env = parseEnv(readFileSync(".env.local", "utf8"));
const publishable = env.VITE_SUPABASE_PUBLISHABLE_KEY;
const secret = env.SUPABASE_SECRET_KEY;
const git = (...args) =>
  execFileSync("git", args, { maxBuffer: 128 * 1024 * 1024 });
function requireCheck(ok, label) {
  if (!ok) throw new Error("Check failed: " + label);
}
requireCheck(env.VITE_SUPABASE_URL?.replace(/\/+$/, "") === url, "target URL");
requireCheck(
  /^sb_publishable_[\w-]{20,}$/.test(publishable ?? ""),
  "publishable key format",
);
requireCheck(/^sb_secret_[\w-]{20,}$/.test(secret ?? ""), "secret key format");
const restricted = [secret, env.CAMP_REHEARSAL_PASSWORD].filter(Boolean);
function scan(bytes, label, history = false) {
  const content = bytes.toString("latin1");
  requireCheck(
    !restricted.some((v) => bytes.includes(v)) &&
      !(history && bytes.includes(publishable)) &&
      !/sb_secret_[\w-]{19,}|eyJ[\w-]{15,}\.[\w-]+\.|postgres(?:ql)?:\/\/[^\s]+:[^\s]+@|BEGIN (?:OPENSSH |RSA )?PRIVATE KEY|Bearer [\w.-]{24,}|gh[pousr]_[\w]{32}/.test(
        content,
      ),
    label,
  );
}
function files(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => resolve(e.parentPath, e.name));
}
const paths = git("ls-files", "-z").toString().split("\0").filter(Boolean);
const confidential =
  /(^|\/)(?:\.env(?:\..*)?|\.pgpass|\.netrc|\.vercel|\.supabase|\.temp|\.branches|node_modules|dist|dino-q0-recovery)(?:\/|$)/;
requireCheck(
  paths.includes(".env.example") &&
    git("check-ignore", ".env.local").toString().trim() === ".env.local",
  "environment ignore policy",
);
for (const p of git("ls-files", "--others", "--exclude-standard", "-z")
  .toString()
  .split("\0")
  .filter(Boolean)) {
  requireCheck(!confidential.test(p), "untracked private path");
  scan(readFileSync(p), "untracked file " + p);
}
for (const p of paths) {
  requireCheck(
    p === ".env.example" || !confidential.test(p),
    "tracked private path",
  );
  scan(readFileSync(p), "working tree " + p);
}
let count = 0;
const objects = git("rev-list", "--objects", "--all")
  .toString()
  .trim()
  .split("\n");
const types = execFileSync("git", ["cat-file", "--batch-check=%(objecttype)"], {
  input: objects.map((x) => x.split(" ")[0]).join("\n") + "\n",
})
  .toString()
  .split("\n");
for (const [i, row] of objects.entries()) {
  const [id, ...parts] = row.split(" ");
  const name = parts.join(" ");
  if (types[i] === "tree") continue;
  requireCheck(
    name === ".env.example" || !confidential.test(name),
    "private history path",
  );
  scan(git("cat-file", types[i], id), "history object " + id, true);
  count++;
}
let bundled = false;
for (const file of [...files("dist"), ...files("docs/integration/phase-q1")]) {
  const data = readFileSync(file);
  scan(data, file);
  if (file.endsWith(".js") && data.includes(publishable)) bundled = true;
}
requireCheck(bundled, "client key in build");
console.log(
  "PASS local config, tracked files, history objects",
  count,
  "and build scan",
);
const flags = process.argv.slice(2);
if (flags.includes("--link") || flags.includes("--live")) {
  requireCheck(
    readFileSync("supabase/.temp/project-ref", "utf8").trim() === project,
    "linked reference",
  );
  const linked = JSON.parse(
    readFileSync("supabase/.temp/linked-project.json", "utf8"),
  );
  requireCheck(
    linked.ref === project &&
      linked.name === "dino-camp" &&
      !!linked.organization_id,
    "project metadata",
  );
  console.log(
    "PASS local project name and reference. Confirm organization separately.",
  );
}
if (flags.includes("--live")) {
  // Only after review of project, migrations and installed RPC definition.
  async function probe(path, key, expected, body, session) {
    const res = await fetch(url + path, {
      headers: {
        apikey: key,
        "Content-Type": "application/json",
        ...(session ? { Authorization: "Bearer " + session } : {}),
      },
      method: body ? "POST" : "GET",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      body: body ? JSON.stringify(body) : undefined,
    });
    console.log(
      path.split("?")[0],
      session ? "user" : key === secret ? "server" : "public",
      res.status,
    );
    requireCheck(expected.includes(res.status), path);
    return res;
  }
  const rpc = "/rest/v1/rpc/camp_limit";
  const invalid = { k: null, maximum: 0 };
  async function checkDenied(session) {
    for (const projection of [
      "body",
      "responses:body->responses,notes:body->notes,members:body->members",
    ]) {
      const result = await probe(
        "/rest/v1/camp_rooms?select=" +
          encodeURIComponent(projection) +
          "&limit=0",
        publishable,
        [401, 403],
        undefined,
        session,
      );
      requireCheck(
        (await result.json()).code === "42501",
        "expected database privilege denial",
      );
    }
    await probe(
      "/rest/v1/camp_limits?select=*&limit=0",
      publishable,
      [401, 403],
      undefined,
      session,
    );
    const result = await probe(
      rpc,
      publishable,
      [401, 403, 404],
      invalid,
      session,
    );
    const error = await result.json();
    requireCheck(
      error.code === "42501" ||
        (result.status === 404 && error.code === "PGRST202"),
      "RPC restriction",
    );
  }
  try {
    const kind = flags.find((v) => v.startsWith("--session="))?.split("=")[1];
    if (kind) {
      requireCheck(
        ["guest", "ordinary"].includes(kind),
        "unknown session type",
      );
      const token = readFileSync(0, "utf8").trim();
      requireCheck(
        /^[\w-]+\.[\w-]+\.[\w-]+$/.test(token),
        "user session required",
      );
      const reply = await probe(
        "/auth/v1/user",
        publishable,
        [200],
        undefined,
        token,
      );
      const user = await reply.json();
      requireCheck(
        user.id &&
          user.role === "authenticated" &&
          user.app_metadata?.camp_master !== true &&
          user.is_anonymous === (kind === "guest"),
        "session type",
      );
      await checkDenied(token);
      console.log("PASS role-specific raw Data API and RPC denials", kind);
    } else {
      await probe("/auth/v1/settings", publishable, [200]);
      for (const table of ["camp_rooms", "camp_ticks", "camp_limits"])
        await probe(
          "/rest/v1/" + table + "?select=*&limit=0",
          secret,
          [200, 206],
        );
      const result = await probe(rpc, secret, [400], invalid);
      requireCheck((await result.json()).code === "22023", "RPC input guard");
      await probe(
        "/rest/v1/camp_ticks?select=*&limit=0",
        publishable,
        [401, 403],
      );
      await checkDenied();
      console.log(
        "PASS server and public probes. Signed-in probes and SQL are separate.",
      );
    }
  } catch (e) {
    console.error(
      "Live checks incomplete",
      e.cause?.code ?? "request or response check failed",
    );
    process.exitCode = 1;
  }
}
