import { publishSelections, selectResponses } from "./publication.js";
import { duration } from "../src/schemas/ending.js";
import { settle } from "./room.js";
import { improvementSource } from "../src/schemas/journal.js";
import { approved, prepare, publish, privateOps } from "./prepare.js";
import { randomUUID } from "node:crypto";
import {
  forms,
  check,
  clean,
  type Command,
  type Result,
} from "../src/schemas/game.js";
import {
  identify,
  locked,
  readRoom,
  tabOf,
  digest,
  checkOwnership,
  type Actor,
  type Room,
} from "./room.js";
import { snapshot, writeEntry } from "./journal.js";
const minutes = [5, 3, 7, 5, 5, 5, 5, 25];
function travel(r: Room, stage: number, now: number) {
  check(
    !locked(r) &&
      !r.paused &&
      Number.isInteger(stage) &&
      stage >= 1 &&
      stage <= 7,
  );
  r.phase = stage === 7 ? "arrival" : "input";
  r.highest = Math.max(stage, r.highest);
  r.travelFrom = undefined;
  r.stage = stage;
  snapshot(r);
  if (stage === 7) {
    r.reopened = [];
    r.tab = -1;
    r.open = false;
    r.editableSource = true;
  }
  r.until = now + Math.round((minutes[stage] * 60000 * r.config.duration) / 60);
  r.remaining = 0;
}
function master(r: Room, c: Command, now: number) {
  check(
    (c.confirm === undefined || typeof c.confirm === "boolean") &&
      c.version === r.version,
    "Camp berubah. Silakan ulangi.",
  );
  if (c.op === "access") {
    check((r.archived && locked(r)) || r.phase === "ended");
    r.access = !r.access;
    return;
  }
  if (c.op === "archive") {
    check(c.confirm === true && !r.archived);
    r.archived = true;
    r.open = false;
    r.access = false;
    return;
  }
  check(!r.archived && r.phase !== "ended");
  if (c.op === "visibility") {
    selectResponses(r, c);
    return;
  }
  if (privateOps.includes(c.op)) {
    prepare(r, c, now);
    return;
  }
  switch (c.op) {
    case "publish":
      publish(r, c);
      break;
    case "joinAccess":
      check(!r.ending);
      r.open = !r.open;
      break;
    case "announce":
      r.notice = clean(c.value, 300);
      r.notices = [
        ...(r.notices ?? []).filter((n) => n.expires > now),
        { text: r.notice, id: randomUUID(), expires: now + 5000 },
      ];
      break;
    case "next":
      check(
        r.stage < 7 &&
          (c.confirm ||
            Object.values(r.members).every(
              (m) => !r.stage || m.completed.includes(r.stage),
            )),
      );
      if (r.suspended) {
        const saved = r.suspended;
        check(!r.paused);
        r.travelFrom = r.stage;
        r.stage = saved.stage;
        r.phase = saved.phase;
        r.paused = saved.paused;
        r.remaining = saved.paused ? saved.remaining : 0;
        r.until = saved.paused ? 0 : now + saved.remaining;
        r.reopened = [];
        snapshot(r);
        r.opened = saved.opened;
        delete r.suspended;
        publishSelections(r);
      } else travel(r, r.stage + 1, now);
      break;
    case "reopen": {
      const n = c.target,
        minutes = Number(c.value ?? 5);
      check(
        !r.suspended &&
          !r.ending &&
          c.confirm === true &&
          n &&
          Number.isInteger(n) &&
          n > 0 &&
          n < r.stage &&
          r.stage <= 7 &&
          Number.isInteger(minutes) &&
          minutes >= 1 &&
          minutes <= 120,
      );
      check(
        r.stage !== 7 || r.editableSource,
        "Sesi lama tidak menyimpan data edit.",
      );
      r.suspended = {
        id: randomUUID(),
        version: r.version,
        stage: r.stage,
        phase: r.phase,
        paused: r.paused,
        remaining: r.paused ? r.remaining : Math.max(0, r.until - now),
        opened: [...r.opened],
      };
      r.opened = r.opened.filter((i) => i !== n - 1);
      r.travelFrom = r.stage;
      r.stage = n;
      r.phase = "input";
      r.paused = false;
      r.remaining = 0;
      r.until = now + minutes * 60000;
      r.reopened = [n];
      for (const member of Object.values(r.members)) {
        member.earned ??= [...member.completed];
        member.completed = member.completed.filter((i) => i !== n);
        member.started = member.started?.filter((i) => i !== n);
      }
      snapshot(r);
      publishSelections(r);
      break;
    }
    case "pause":
      check(r.stage && !r.paused);
      r.paused = true;
      r.remaining = Math.max(0, r.until - now);
      r.until = 0;
      break;
    case "resume":
      check(r.paused);
      r.until = now + r.remaining;
      r.paused = false;
      break;
    case "extend":
      check(
        r.stage &&
          c.target &&
          Number.isInteger(c.target) &&
          c.target > 0 &&
          c.target <= 120,
      );
      if (r.paused) r.remaining += c.target * 60000;
      else r.until = Math.max(now, r.until) + c.target * 60000;
      break;
    case "tab":
      check(
        r.stage === 7 &&
          ["arrival", "review", "recap"].includes(r.phase) &&
          c.target !== undefined &&
          Number.isInteger(c.target) &&
          c.target >= 0 &&
          c.target < 6 &&
          !r.paused,
      );
      check(c.shared === undefined || typeof c.shared === "boolean");
      if (c.shared === false) r.opened = r.opened.filter((i) => i !== c.target);
      else if (!r.opened.includes(c.target)) {
        r.opened.push(c.target);
        r.publicationEvent = r.version + 1;
      }
      r.tab = r.opened.at(-1) ?? -1;
      r.phase = r.opened.length ? "recap" : "arrival";
      r.current = undefined;
      publishSelections(r);
      break;
    case "voteOpen": {
      const options =
        r.prep?.items.filter((i) => i.type === "Improvement") ?? [];
      check(
        r.phase === "recap" &&
          r.tab === 5 &&
          r.opened.length === 6 &&
          !r.paused &&
          options.length &&
          c.confirm &&
          c.revision === r.prep?.revision,
      );
      r.records.push(...options.map((i) => approved(r, i)));
      r.phase = "voting";
      r.current = undefined;
      break;
    }
    case "actions": {
      check(
        (r.phase === "voting" ||
          (r.phase === "recap" &&
            r.tab === 5 &&
            r.opened.length === 6 &&
            !r.snapshot.some(improvementSource) &&
            !r.prep?.items.some((i) => i.type === "Improvement"))) &&
          c.confirm &&
          !r.paused,
      );
      if (r.phase === "voting") {
        const totals: Record<string, number> = {};
        for (const item of r.records.filter((x) => x.type === "Improvement"))
          totals[item.id] = Object.values(r.ballots).filter((b) =>
            b.includes(item.id),
          ).length;
        r.results = totals;
        r.ballots = {};
      }
      r.phase = "actions";
      break;
    }
    case "status": {
      const item = r.records.find((x) => x.id === c.id && x.type === "Action");
      check(
        item &&
          c.value &&
          ["Planned", "In Progress", "Done", "Cancelled"].includes(c.value),
      );
      item.data.status = c.value;
      break;
    }
    case "end": {
      check(r.stage === 7 && c.confirm === true);
      const wishes = r.snapshot.filter(
        (e) => tabOf(e) === 6 && (r.selected ?? r.revealed).includes(e.id),
      );
      r.ending = {
        id: randomUUID(),
        start: now,
        until: now + duration(wishes),
        roster: Object.values(r.members).map(({ name, dino }) => ({
          name,
          dino,
        })),
      };
      r.phase = "ending";
      r.open = false;
      r.paused = false;
      r.until = r.remaining = 0;
      r.current = undefined;
      r.reopened = [];
      publishSelections(r);
      break;
    }
    default:
      check(false);
  }
  r.version++;
}
export function execute(
  r: Room,
  a: Actor,
  c: Command,
  now = Date.now(),
): Result {
  settle(r, now);
  if (c.op === "join" && !r.members[a.uid]) {
    identify(r, a, c, now);
    r.version++;
  }
  const initial = readRoom(r, a, now);
  if (c.op === "read" || c.op === "join") return { view: initial };
  if (a.master && c.op === "end" && r.ending)
    return { view: readRoom(r, a, now) };
  check(r.phase !== "ending" || c.op === "ping");
  if (a.master && c.op === "note") {
    const stage = c.target;
    check(
      !r.archived &&
        r.phase !== "ended" &&
        stage &&
        Number.isInteger(stage) &&
        stage >= 1 &&
        stage <= 6 &&
        stage < r.stage &&
        typeof c.shared === "boolean",
    );
    const notes = (r.notes ??= {}),
      old = notes[stage];
    check(
      c.revision === (old?.revision ?? 0),
      "Catatan berubah. Muat ulang sebelum menyimpan.",
    );
    const text = clean(c.value, 2000, false);
    if (c.shared)
      check(
        !r.snapshot.some(
          (e) =>
            [2, 6].includes(tabOf(e)) &&
            Object.values(e.data).some(
              (v) =>
                v.length > 3 && text.toLowerCase().includes(v.toLowerCase()),
            ),
        ),
        "Jangan salin cerita pribadi atau harapan.",
      );
    notes[stage] = {
      text,
      shared: c.shared,
      revision: (old?.revision ?? 0) + 1,
    };
    if (r.opened.includes(stage - 1) && (old?.shared || c.shared)) r.version++;
    return { view: readRoom(r, a, now), revision: notes[stage].revision };
  }
  if (a.master) {
    if (
      c.op === "reopen" &&
      r.suspended &&
      r.suspended.version === c.version &&
      c.target === r.stage &&
      c.confirm === true
    )
      return { view: readRoom(r, a, now) };
    const version = r.version;
    master(r, c, now);
    if (
      version === r.version &&
      c.op !== "visibility" &&
      !privateOps.includes(c.op)
    )
      r.version++;
  } else {
    const m = r.members[a.uid];
    check(!r.archived && r.phase !== "ended");
    if (c.op === "own") {
      check(c.token && !locked(r));
      checkOwnership(r, m, c.token);
      const saved = r.responses[digest(c.token)];
      check(saved);
      const { kind, data, revision, deleted, shared } = saved;
      return {
        own: { kind, data, revision, deleted, shared, displayDino: saved.dino },
      };
    }
    if (c.op === "ping") {
      m.seen = now;
      return {};
    }
    if (c.op === "save" || c.op === "withdraw") {
      check(c.draft);
      return {
        revision: writeEntry(
          r,
          m,
          c.draft,
          c.op === "withdraw",
          c.legacyRating,
        ),
        displayDino: r.responses[digest(c.draft.token)].dino,
      };
    }
    if (c.op === "vote") {
      check(
        r.phase === "voting" &&
          c.token &&
          Array.isArray(c.refs) &&
          c.refs.length <= 3 &&
          new Set(c.refs).size === c.refs.length &&
          c.refs.every((id) =>
            r.records.some((i) => i.id === id && i.type === "Improvement"),
          ),
      );
      const hash = digest(c.token);
      if (!r.ballots[hash]) {
        check(!m.issued.includes("vote"));
        m.issued.push("vote");
      }
      r.ballots[hash] = c.refs;
      return {};
    }
    switch (c.op) {
      case "identity":
        identify(r, a, c, now);
        break;
      case "ready":
        check(!r.stage);
        m.ready = c.value === "yes";
        break;
      case "react":
        check(
          !r.stage &&
            c.value &&
            ["wave", "happy", "laugh", "jump"].includes(c.value),
        );
        if (m.reacted && now - m.reacted < 350) return {};
        m.reaction = c.value;
        m.reacted = now;
        r.reactionTick = randomUUID();
        return { view: readRoom(r, a, now) };
      case "begin":
        check(
          c.target === r.stage && r.stage >= 1 && r.stage <= 6 && !locked(r),
        );
        if (!m.completed.includes(r.stage) && !m.started?.includes(r.stage)) {
          (m.started ??= []).push(r.stage);
          r.version++;
        }
        break;
      case "complete":
        check(
          r.stage &&
            r.stage === c.target &&
            !locked(r) &&
            (r.stage < 7 || r.phase === "review"),
        );
        if (r.stage === 7) {
          check(c.value === undefined || ["drafts", "ready"].includes(c.value));
          if (!m.completed.includes(7) && c.value === "drafts")
            r.pendingDrafts = (r.pendingDrafts ?? 0) + 1;
        } else check(c.value === undefined);
        if (r.stage <= 6) {
          check(c.token, "Lengkapi isian satu aktivitas dahulu");
          checkOwnership(r, m, c.token);
          const entry = r.responses[digest(c.token)];
          check(
            entry &&
              !entry.deleted &&
              forms.some((f) => f.name === entry.kind && f.stage === r.stage),
            "Lengkapi isian satu aktivitas dahulu",
          );
        }
        if (!m.completed.includes(r.stage)) {
          m.completed.push(r.stage);
          if (m.earned && !m.earned.includes(r.stage)) m.earned.push(r.stage);
          r.version++;
        }
        break;
      default:
        check(false);
    }
    if (!r.stage) r.version++;
  }
  return { view: readRoom(r, a, now) };
}
