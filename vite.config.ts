import { checkPublicEnv, databaseConfig } from "./server/config";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { defineConfig, loadEnv, type Plugin } from "vite";
import api, { handle } from "./api/camp";
import { rehearsal } from "./server/rehearsal";
function backend(enabled: boolean): Plugin {
  return {
    name: "camp-dev",
    apply: "serve",
    configureServer(server) {
      const password = process.env.CAMP_REHEARSAL_PASSWORD;
      const local = enabled && password ? rehearsal(password) : null;
      server.middlewares.use("/api/camp", async (req, res) => {
        if (!local) return api(req, res);
        if (
          !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
            req.socket.remoteAddress ?? "",
          )
        ) {
          res.statusCode = 403;
          res.end();
          return;
        }
        if (req.headers["x-rehearsal"] === "login") {
          try {
            let raw = "";
            for await (const part of req) {
              raw += part;
              if (raw.length > 1000) throw Error();
            }
            const { master, password } = JSON.parse(raw);
            res.end(
              JSON.stringify(await local.login(master === true, password)),
            );
          } catch {
            res.statusCode = 403;
            res.end("{}");
          }
          return;
        }
        return handle(req, res, local.db, local.auth);
      });
    },
  };
}
export default defineConfig(({ mode, command }) => {
  const isolated = mode === "rehearsal" && command === "serve";
  const env = isolated
    ? process.env
    : loadEnv(mode, process.cwd(), ["VITE_", "SUPABASE_", "CAMP_"]);
  checkPublicEnv(env);
  if (!isolated) {
    databaseConfig(env);
    if (command === "serve") {
      console.info("[Dino Camp] Supabase · konfigurasi valid. Gunakan URL Local yang dicetak Vite.");
    }
  }
  if (isolated) {
    if (!process.env.CAMP_REHEARSAL_PASSWORD || process.env.VITE_SUPABASE_URL)
      throw Error("Use npm run rehearsal without exported Supabase variables.");
  } else {
    Object.assign(process.env, env);
  }
  const rehearsalEnabled = isolated && !!env.CAMP_REHEARSAL_PASSWORD &&
    !env.VITE_SUPABASE_URL && !env.VITE_SUPABASE_PUBLISHABLE_KEY && !env.SUPABASE_SECRET_KEY;
  if (isolated && !rehearsalEnabled)
    throw Error("Rehearsal configuration conflict");
  return {
    ...(isolated ? { envFile: false as const } : { server: { host: "localhost", strictPort: true } }),
    define: {
      "import.meta.env.CAMP_LOCAL_ENABLED": JSON.stringify(rehearsalEnabled),
    },
    plugins: [react(), tailwind(), backend(rehearsalEnabled)],
  };
});
