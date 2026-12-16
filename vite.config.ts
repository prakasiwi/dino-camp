import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { defineConfig, loadEnv, type Plugin } from "vite";
import api, { handle } from "./api/camp";
import { rehearsal } from "./server/rehearsal";
function backend(): Plugin {
  return {
    name: "camp-dev",
    apply: "serve",
    configureServer(server) {
      const password = process.env.CAMP_REHEARSAL_PASSWORD;
      const local =
        password && !process.env.VITE_SUPABASE_URL ? rehearsal(password) : null;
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
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), [
    "VITE_SUPABASE_",
    "SUPABASE_",
    "CAMP_",
  ]);
  for (const [name, value] of Object.entries(env)) {
    if (!name.startsWith("VITE_") || !value) continue;
    let privileged = false;
    if (value.startsWith("eyJ")) {
      try {
        privileged =
          JSON.parse(Buffer.from(value.split(".")[1], "base64url").toString())
            .role === "service_role";
      } catch {
        /* unrelated public environment value */
      }
    }
    if (
      privileged ||
      value.startsWith("sb_secret_") ||
      value === env.SUPABASE_SERVICE_ROLE_KEY ||
      name.includes("SERVICE_ROLE")
    )
      throw Error(
        "Privileged credential in a public build variable. Remove it and rotate any exposed key.",
      );
  }
  Object.assign(process.env, env);
  const rehearsalEnabled =
    !!process.env.CAMP_REHEARSAL_PASSWORD && !process.env.VITE_SUPABASE_URL;
  return {
    define: {
      "import.meta.env.CAMP_LOCAL_ENABLED": JSON.stringify(rehearsalEnabled),
    },
    plugins: [react(), tailwind(), backend()],
  };
});
