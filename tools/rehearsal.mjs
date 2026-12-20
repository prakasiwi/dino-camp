import { randomBytes } from "node:crypto";
import { createServer } from "vite";
const provided = process.env.CAMP_REHEARSAL_PASSWORD;
const password = provided || randomBytes(16).toString("hex");
process.env.CAMP_REHEARSAL_PASSWORD = password;
const server = await createServer({
  mode: "rehearsal",
  envFile: false,
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
});
await server.listen();
console.log("Synthetic data only. In-memory rooms reset on restart.");
console.log(
  "Camp Master http://127.0.0.1:5173/facilitator · demo@example.invalid · password",
  provided ? "(from environment)" : password,
);
server.printUrls();
