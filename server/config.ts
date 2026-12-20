import { projectUrl, validPublicConfig } from "../src/config/supabase.js";

type Env = Record<string, string | undefined>;

export function databaseConfig(env: Env = process.env) {
  const publishable = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const secret = env.SUPABASE_SECRET_KEY;
  if (
    !publishable ||
    !validPublicConfig(env.VITE_SUPABASE_URL, publishable) ||
    !secret ||
    !/^sb_secret_[\w-]{20,}$/.test(secret)
  ) {
    throw Error("Database tidak tersedia. Periksa konfigurasi Supabase.");
  }
  return { base: projectUrl, publishable, secret };
}

export function checkPublicEnv(env: Env) {
  for (const [name, value] of Object.entries(env)) {
    if (!name.startsWith("VITE_") || !value) continue;
    const protectedValues = [
      env.SUPABASE_SECRET_KEY,
      env.SUPABASE_SERVICE_ROLE_KEY,
      env.CAMP_REHEARSAL_PASSWORD,
      env.SUPABASE_DB_PASSWORD,
      env.SUPABASE_ACCESS_TOKEN,
    ];
    let privileged = false;
    if (value.startsWith("eyJ")) {
      try {
        privileged =
          JSON.parse(Buffer.from(value.split(".")[1], "base64url").toString())
            .role === "service_role";
      } catch {
        // An unrelated public value need not be a JWT.
      }
    }
    if (
      privileged ||
      /SECRET|SERVICE_ROLE|PASSWORD|ACCESS_TOKEN/i.test(name) ||
      value.includes("sb_secret_") ||
      protectedValues.some((key) => key && value.includes(key))
    ) {
      throw Error("Privileged credential in a public build variable.");
    }
  }
}
