import { createHash } from "node:crypto";
import { canJoin, roomCode } from "../server/room.js";
import type { IncomingMessage, ServerResponse } from "node:http";
import { authenticate, database } from "../server/supabase.js";
import { dispatch, type Store } from "../server/service.js";
import { check, type Command } from "../src/schemas/game.js";
import type { Actor } from "../server/room.js";
export async function handle(
  req: IncomingMessage & { body?: Command },
  res: ServerResponse,
  store: Store,
  auth: (token: string) => Promise<Actor>,
) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Type", "application/json");
  try {
    check(
      req.method === "POST" &&
        req.headers["content-type"]?.startsWith("application/json"),
    );
    let c = req.body;
    if (!c) {
      let text = "";
      req.setEncoding("utf8");
      for await (const part of req) {
        text += part;
        check(text.length <= 32000);
      }
      c = JSON.parse(text);
    }
    check(c && JSON.stringify(c).length <= 32000);
    if (c.op === "check" && !req.headers.authorization && store === database) {
      const peer = process.env.VERCEL ? req.headers["x-vercel-forwarded-for"] : req.socket.remoteAddress;
      const bucket = createHash("sha256").update(String(peer ?? "unknown")).digest("hex");
      check(await store.limit("preview:" + bucket, 20), "Terlalu banyak percobaan");
      const row = await store.load(roomCode(c.code));
      check(row, "Camp tidak tersedia");
      canJoin(row.body);
      res.end("{}");
      return;
    }
    check(req.headers.authorization?.startsWith("Bearer "));
    const actor = await auth(req.headers.authorization!.slice(7));
    res.end(JSON.stringify(await dispatch(store, actor, c)));
  } catch (error) {
    res.statusCode = 400;
    // Never echo arbitrary provider, parser or validation exceptions.
    const msg = error instanceof Error ? error.message : "";
    res.end(
      JSON.stringify({
        error:
          /^(Camp tidak tersedia|Akses Camp ditutup|Camp berubah|Kode sudah digunakan|Sesi berakhir|Terlalu banyak percobaan|Database tidak tersedia|Camp sibuk|Versi berubah|Gunakan perangkat|Lengkapi isian|Gunakan tautan)/.test(
            msg,
          )
            ? msg
            : "Periksa isian atau akses Camp.",
      }),
    );
  }
}
export default function api(req: IncomingMessage, res: ServerResponse) {
  return handle(req, res, database, authenticate);
}
