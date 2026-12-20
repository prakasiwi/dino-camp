import { publicMetrics, visible, wishesPending } from "./publication.js";
import { createHash, randomInt, randomUUID as uuid } from "node:crypto";
import {
  check,
  clean,
  dinos,
  type Command,
  type Config,
  type Member,
  type Draft,
  type Entry,
  type RecordItem,
  type Summary,
  type View,
  type Values,
} from "../src/schemas/game.js";
export type Actor = { uid: string; master: boolean };
export type PrivateMember = Omit<Member, "online"> & {
  started?: number[];
  seen: number;
  connections?: Record<string, number>;
  reacted: number;
  completed: number[];
  earned?: number[];
  skipped: number[];
  issued: string[];
};
export type Room = Summary & {
  selected?: string[];
  ending?: View["ending"];
  notes?: View["notes"];
  ratings?: Record<string, { metric: string; value: number; source: string }>;
  prep?: import("../src/schemas/game.js").Preparation;
  current?: string;
  history?: { at: number; event: string; item?: RecordItem }[];
  pendingDrafts?: number;
  reactionTick?: string;
  notices?: View["notices"];
  reopened?: number[];
  suspended?: {
    stage: number;
    phase: View["phase"];
    paused: boolean;
    remaining: number;
    opened: number[];
    id: string;
    version: number;
  };
  travelFrom?: number;
  publicationEvent?: number;
  editableSource?: boolean;
  ownerId: string;
  members: Record<string, PrivateMember>;
  stage: number;
  highest: number;
  open: boolean;
  paused: boolean;
  until: number;
  remaining: number;
  notice: string;
  responses: Record<
    string,
    Omit<Draft, "token"> & {
      ownership?: string;
      replacedMetrics?: string[];
      recipientNames?: string;
      sourceId?: string;
      author: string;
      dino: string;
      deleted: boolean;
    }
  >;
  snapshot: Entry[];
  metrics: Values[];
  opened: number[];
  tab: number;
  revealed: string[];
  records: RecordItem[];
  ballots: Record<string, string[]>;
  results: Record<string, number> | null;
};
export const digest = (token: string) => {
  check(typeof token === "string" && /^[0-9a-f]{64}$/.test(token));
  return createHash("sha256").update(token).digest("hex");
};
// Bind the capability to the room and internal member without storing an author ID.
export function ownership(r: Room, m: PrivateMember, token: string) {
  digest(token);
  return createHash("sha256").update(JSON.stringify([r.id, m.id, token])).digest("hex");
}
export function checkOwnership(r: Room, m: PrivateMember, token: string) {
  const row = r.responses[digest(token)];
  // A capability alone never authorizes an existing answer.
  check(row?.ownership === ownership(r, m, token));
}
export function roomCode(value?: string) {
  const code = clean(value, 4).toUpperCase();
  check(/^[A-Z0-9]{4}$/.test(code), "Kode harus empat huruf atau angka");
  return code;
}
export function createRoom(actor: Actor, c: Config, code?: string): Room {
  check(
    actor.master &&
      c &&
      Number.isInteger(c.limit) &&
      c.limit >= 0 &&
      Number.isInteger(c.duration) &&
      c.duration > 0 &&
      c.duration < 1441,
  );
  const config = {
    name: clean(c.name),
    edition: clean(c.edition),
    description: clean(c.description, 500, false),
    limit: c.limit,
    duration: c.duration,
    music: c.music === true,
    sfx: c.sfx === true,
    late: c.late === true,
  };
  return {
    code: roomCode(
      code ||
        Array.from(
          { length: 4 },
          () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[randomInt(32)],
        ).join(""),
    ),
    config,
    id: uuid(),
    ownerId: actor.uid,
    version: 1,
    phase: "lobby",
    archived: false,
    access: true,
    open: true,
    members: {},
    stage: 0,
    highest: 0,
    paused: false,
    until: 0,
    remaining: 0,
    notice: "",
    responses: {},
    snapshot: [],
    metrics: [],
    opened: [],
    tab: 0,
    revealed: [],
    records: [],
    ballots: {},
    results: null,
  };
}
export function settle(r: Room, now: number) {
  if (r.phase !== "ending" || !r.ending || now < r.ending.until) return false;
  r.phase = "ended";
  r.version++;
  return true;
}
export function summary(r: Room): Summary {
  const { code, id, config, phase, archived, access, version } = r;
  return { code, id, config, phase, archived, access, version };
}
export function canJoin(r: Room) {
  check(
    r.open &&
      !r.archived &&
      r.phase !== "ended" &&
      (!r.stage || r.config.late) &&
      (!r.config.limit || Object.keys(r.members).length < r.config.limit),
    "Camp tidak tersedia",
  );
}
// Private, bounded tab leases. Negative timestamps reject delayed heartbeats after exit.
export function presence(r: Room, m: PrivateMember, c: Command, now: number) {
  const key = c.connection;
  check(typeof key === "string" && /^[a-f0-9]{32}$/.test(key));
  const leases = (m.connections ??= {});
  for (const [id, stamp] of Object.entries(leases))
    if (now - Math.abs(stamp) >= (stamp < 0 ? 60000 : 30000)) delete leases[id];
  if (leases[key] < 0 || (c.op === "ping" && leases[key] > now - 8000)) return false;
  check(key in leases || Object.keys(leases).length < 64, "Camp sibuk. Coba lagi.");
  const before = m.seen > 0 && now - m.seen < 30000;
  leases[key] = c.op === "leave" ? -now : now;
  m.seen = Math.max(0, ...Object.values(leases));
  if (before !== (m.seen > 0)) r.version++;
  return true;
}
export function identify(r: Room, actor: Actor, c: Command, now: number) {
  check(!actor.master);
  const old = r.members[actor.uid];
  if (!old) canJoin(r);
  else check(!r.stage && !r.archived);
  const name = clean(c.name, 20);
  check(
    name.length >= 2 && c.dino && dinos.includes(c.dino),
    "Pilih dino dan nickname 2–20 karakter",
  );
  r.members[actor.uid] = {
    id: old?.id ?? uuid(),
    name,
    dino: c.dino,
    ready: false,
    reaction: "",
    connections: old?.connections,
    seen: old?.seen ?? now,
    reacted: 0,
    completed: [],
    skipped: [],
    issued: [],
  };
}
export const locked = (r: Room) =>
  r.stage === 7 ||
  (!r.suspended && r.opened.length > 0) ||
  ["recap", "voting", "actions", "wishes", "ended"].includes(r.phase);
export function readRoom(r: Room, a: Actor, now: number): View {
  const owner = a.master && a.uid === r.ownerId,
    member = r.members[a.uid];
  check(
    owner ||
      (!a.master &&
        member &&
        ((!r.archived && r.phase !== "ended") || r.access)),
    "Akses Camp ditutup",
  );
  const all = Object.values(r.members);
  const members = all.map(
    ({
      id,
      name,
      dino,
      ready,
      reaction,
      seen,
      reacted,
      completed,
      started,
    }): Member => ({
      ...(owner && r.stage > 0 && r.stage <= 6
        ? {
            progress: completed.includes(r.stage)
              ? "Finished"
              : started?.includes(r.stage)
                ? "On Going"
                : "Not Started",
          }
        : {}),
      reactionId: !r.stage && now - reacted < 1100 ? reacted : 0,
      id,
      name,
      dino,
      ready: !r.stage && ready,
      online: seen > 0 && now - seen < 30000,
      reaction: !r.stage && now - reacted < 1100 ? reaction : "",
    }),
  );
  const {
    stage,
    highest,
    paused,
    until,
    remaining,
    notice,
    open,
    tab,
    opened,
    records,
    results,
  } = r;
  return {
    ...summary(r),
    ending: r.ending,
    ...(!owner && wishesPending(r) ? { wishesPending: true as const } : {}),
    notes: owner
      ? r.notes
      : Object.fromEntries(
          Object.entries(r.notes ?? {}).filter(
            ([n, note]) => note.shared && opened.includes(Number(n) - 1),
          ),
        ),
    current: r.current,
    ...(owner
      ? {
          selected: r.selected ?? r.revealed,
          prep: {
            ...(r.prep ?? blank()),
            sources: r.snapshot,
            metrics: r.metrics,
            pendingDrafts: r.pendingDrafts ?? 0,
            votes: Object.keys(r.ballots).length,
          },
        }
      : { voted: member?.issued.includes("vote") }),
    locked: locked(r),
    notices: r.notices?.filter((n) => n.expires > now),
    canReopen:
      owner &&
      !r.suspended &&
      !r.archived &&
      !r.ending &&
      r.phase !== "ended" &&
      (r.stage !== 7 || !!r.editableSource),
    reopened: r.reopened ?? [],
    suspendedStage: r.suspended?.stage,
    travelFrom: r.travelFrom,
    publicationEvent: r.publicationEvent,
    owner,
    me: member?.id ?? "",
    members,
    stage,
    highest,
    paused,
    until,
    remaining,
    notice: r.notices?.some((n) => n.expires > now) ? notice : "",
    open,
    tab,
    opened,
    now,
    done: all.filter((m) => m.completed.includes(stage)).length,
    mine: member?.completed ?? [],
    earned: member?.earned,
    skips: member?.skipped ?? [],
    entries: r.snapshot.filter((e) => visible(r, e)),
    metrics: publicMetrics(r),
    records: records
      .filter((i) => owner || i.refs.every((id) => r.revealed.includes(id)))
      .map((i) => {
        const data = { ...i.data };
        delete data.notes;
        delete data.followUp;
        delete data.source;
        return {
          ...i,
          refs: i.refs.filter((id) => r.revealed.includes(id)),
          data,
        };
      }),
    results,
    canReveal: false,
  };
}
import { forms } from "../src/schemas/game.js";
export const tabOf = (e: Entry) => forms.find((f) => f.name === e.kind)!.tab;

export const blank = (): import("../src/schemas/game.js").Preparation => ({
  revision: 0,
  reviews: {},
  items: [],
  withheld: [],
  order: [],
});
