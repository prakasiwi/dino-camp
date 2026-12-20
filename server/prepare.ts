import { improvementSource } from "../src/schemas/journal.js";
import { z } from "zod";
const material = z.object({
  title: z.string().trim().min(1).max(180),
  priority: z.enum(["High", "Medium", "Low"]).optional(),
  order: z
    .string()
    .regex(/^-?\d+$/)
    .optional(),
  date: z.string().date().optional(),
});
import { randomUUID } from "node:crypto";
import {
  check,
  clean,
  forms,
  type Command,
  type Values,
  type RecordItem,
} from "../src/schemas/game.js";
import { blank, tabOf, type Room } from "./room.js";

export const privateOps = ["record", "remove", "reviewed", "withhold", "first"];
export function prepare(r: Room, c: Command, now: number) {
  const p = (r.prep ??= blank());
  check(c.revision === p.revision, "Camp berubah. Silakan ulangi.");
  const stage = c.target;
  check(stage && Number.isInteger(stage) && stage > 0 && stage < r.stage);
  const sources = r.snapshot.filter((e) =>
    forms.some((f) => f.name === e.kind && f.stage === stage),
  );
  const old = p.items.find((i) => i.id === c.id);
  const audit = (item?: RecordItem) =>
    (r.history ??= []).push({
      at: now,
      event: c.op,
      item: item && structuredClone(item),
    });
  if (c.op === "reviewed") {
    check(!r.reopened?.includes(stage));
    p.reviews[stage] = { at: now, changes: [] };
    for (const i of p.items) if (i.stage === stage) i.stale = false;
  } else if (c.op === "withhold" || c.op === "first") {
    check(
      c.id && sources.some((e) => e.id === c.id) && !r.revealed.includes(c.id),
    );
    if (c.op === "first")
      p.order = [...p.order.filter((id) => id !== c.id), c.id];
    else
      p.withheld = p.withheld.includes(c.id)
        ? p.withheld.filter((id) => id !== c.id)
        : [...p.withheld, c.id];
  } else {
    const type = old?.type ?? c.value;
    check(
      type &&
        ["Group", "Note", "Match", "Improvement", "Action"].includes(type),
    );
    check(!c.id || old?.stage === stage);
    if (type === "Improvement")
      check(!["voting", "actions", "wishes"].includes(r.phase));
    if (type === "Action") check(r.phase === "actions");
    if (c.op === "remove") {
      check(old && !r.records.some((i) => i.id === old.id));
      p.items = p.items.filter((i) => i !== old);
    } else {
      const merge = p.items.find((i) => i.id === c.merge);
      check(
        !c.merge ||
          (merge &&
            old &&
            merge !== old &&
            merge.type === type &&
            merge.stage === stage &&
            !r.records.some((i) => i.id === merge.id)),
      );
      check(c.data && Array.isArray(c.refs));
      const refs = [...new Set([...c.refs, ...(merge?.refs ?? [])])];
      const entries = sources.filter((e) => refs.includes(e.id));
      check(
        entries.length === refs.length && entries.every((e) => tabOf(e) !== 6),
      );
      const data: Values = {};
      for (const k of [
        "title",
        "description",
        "finding",
        "conclusion",
        "notes",
        "priority",
        "order",
        "pic",
        "date",
        "objective",
        "source",
        "status",
        "followUp",
      ]) {
        if (c.data[k]) data[k] = clean(c.data[k], 2000);
      }
      check(
        material.safeParse(data).success,
        "Lengkapi isian judul, prioritas, urutan dan tanggal",
      );
      if (type === "Improvement")
        check(
          !r.snapshot.some(
            (e) =>
              [2, 6].includes(tabOf(e)) &&
              Object.values(e.data).some((v) =>
                [data.title, data.description ?? ""].some((t) =>
                  t.toLowerCase().includes(v.toLowerCase()),
                ),
              ),
          ),
        );
      if (type === "Action")
        check(
          !refs.length &&
            data.objective &&
            data.source &&
            r.records.some(
              (i) =>
                i.id === data.source &&
                (i.type === "Improvement" ||
                  (i.type === "Group" && !i.sensitive)),
            ),
        );
      if (type === "Improvement")
        check(entries.length && entries.every(improvementSource));
      if (type === "Match")
        check(
          refs.length === 2 &&
            ["Knowledge Seed", "Learning Seed"].every((k) =>
              entries.some((e) => e.kind === k),
            ),
        );
      if (type === "Group") {
        check(refs.length);
        for (const i of p.items)
          if (
            i.type === "Group" &&
            i !== old &&
            i !== merge &&
            i.refs.some((id) => refs.includes(id))
          ) {
            check(!r.records.some((rec) => rec.id === i.id));
            audit(i);
            i.refs = i.refs.filter((id) => !refs.includes(id));
          }
      }
      if (merge) {
        audit(merge);
        p.items = p.items.filter((i) => i !== merge);
      }
      const item = {
        id: old?.id ?? randomUUID(),
        stage:
          type === "Action"
            ? r.records.find((i) => i.id === data.source)!.stage
            : stage,
        type,
        data,
        refs,
        sensitive: type !== "Action" && stage === 3,
        stale: old?.stale,
      };
      if (old) {
        audit(old);
        Object.assign(old, item);
      } else p.items.push(item);
      p.items.sort(
        (a, b) => Number(a.data.order || 0) - Number(b.data.order || 0),
      );
    }
    audit(old);
  }
  p.revision++;
}
export function approved(r: Room, item: RecordItem) {
  const review = r.prep?.reviews[item.stage!];
  check(
    (item.type !== "Group" ||
      (review?.at && !review.changes.length && !item.stale)) &&
      item.refs.every(
        (id) =>
          r.snapshot.some((e) => e.id === id) && !r.prep?.withheld.includes(id),
      ),
    "Lengkapi isian review tahap dahulu",
  );
  check(
    !["Group", "Match", "Improvement"].includes(item.type) || item.refs.length,
    "Lengkapi isian sumber",
  );
  const data: Values = {};
  for (const k of [
    "title",
    "description",
    "finding",
    "conclusion",
    "objective",
    "pic",
    "date",
    "status",
  ])
    if (item.data[k]) data[k] = item.data[k];
  const text = Object.values(data).join(" ").toLowerCase();
  check(
    !r.snapshot.some(
      (e) =>
        [2, 6].includes(tabOf(e)) &&
        (!item.sensitive || !r.revealed.includes(e.id)) &&
        Object.values(e.data).some(
          (v) => v.length > 3 && text.includes(v.toLowerCase()),
        ),
    ),
  );
  return { ...item, data };
}
export function publish(r: Room, c: Command) {
  const item = r.prep?.items.find((i) => i.id === c.id);
  check(
    item && r.prep?.revision === c.revision && !r.paused && c.confirm === true,
  );
  if (item.type === "Action") check(r.phase === "actions");
  else
    check(
      r.phase === "recap" &&
        item.stage === r.tab + 1 &&
        item.type !== "Improvement" &&
        (!item.sensitive || item.refs.every((id) => r.revealed.includes(id))),
    );
  const copy = approved(r, item);
  check(item.refs.every((id) => r.revealed.includes(id)));
  r.records = r.records.filter((i) => i.id !== item.id);
  r.records.push(copy);
  r.current = item.id;
}
