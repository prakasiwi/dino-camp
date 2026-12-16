import { randomBytes } from "node:crypto";
import { createServer, loadEnv } from "vite";
if (loadEnv("development", process.cwd(), "VITE_").VITE_SUPABASE_URL) {
  throw Error(
    "Rehearsal needs an empty VITE_SUPABASE_URL. Use npm run dev to connect to Supabase.",
  );
}
const provided = process.env.CAMP_REHEARSAL_PASSWORD;
const password = provided || randomBytes(16).toString("hex");
process.env.CAMP_REHEARSAL_PASSWORD = password;
const server = await createServer({
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
});
await server.listen();
console.log("Synthetic data only. In-memory rooms reset on restart.");
console.log(
  "Camp Master http://127.0.0.1:5173/facilitator · demo@example.invalid · password",
  provided ? "(from environment)" : password,
);
server.printUrls();
