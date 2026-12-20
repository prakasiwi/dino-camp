import { team, teamIds } from "../src/config/team-members.js";
import { createHash, randomInt, randomUUID } from "node:crypto";
import {
  check,
  dinos,
  forms,
  validate,
  type Draft,
  type Values,
} from "../src/schemas/game.js";
import { checkOwnership, ownership, blank, digest, locked, type PrivateMember, type Room } from "./room.js";
export function writeEntry(
  r: Room,
  m: PrivateMember,
  d: Draft,
  remove: boolean,
  legacyRating?: string,
) {
  check(d && !locked(r) && r.stage > 0);
  const form = forms.find((f) => f.name === d.kind);
  check(
    form &&
      form.stage === r.stage &&
      !m.completed.includes(r.stage) &&
      typeof d.shared === "boolean",
  );
  const hash = digest(d.token),
    old = r.responses[hash];
  if (old) checkOwnership(r, m, d.token);
  if (legacyRating) checkOwnership(r, m, legacyRating);
  const data = remove ? {} : validate(form, d.data, teamIds);
  if (form.name === "Project Innovation" && !remove && old?.data.url)
    data.url = old.data.url;
  if (data.recipients === "all") data.recipients = teamIds.join(",");
  const recipientNames = data.recipients
    ?.split(",")
    .map((id) => team.find((m) => m.id === id)!.name)
    .join(", ");
  const shared =
    !data.decline && d.shared && !form.fields.every((x) => x.rating);
  if (old) {
    check(old.kind === d.kind);
    if (
      old.revision === d.revision + 1 &&
      old.deleted === remove &&
      JSON.stringify(Object.entries(old.data).sort()) ===
        JSON.stringify(Object.entries(data).sort()) &&
      shared === old.shared
    )
      return old.revision;
    check(d.revision === old.revision, "Versi berubah. Muat ulang jurnal.");
  } else {
    check(!remove && d.revision === 0 && d.kind !== "Workload & Support");
    if (form.single) {
      check(
        !m.issued.includes(d.kind),
        "Gunakan perangkat tempat jawaban pertama disimpan",
      );
      m.issued.push(d.kind);
    }
  }
  // Separate metric slots from response hashes. Only the latest rating can be cleared.
  if (d.kind === "Workload" || d.kind === "Support") {
    const metric = d.kind === "Support" ? "help" : "workload";
    const hashFor = (input: string) =>
      createHash("sha256").update(input).digest("hex");
    const slot = hashFor([r.id, m.id, metric].join("/")),
      source = hashFor("rating/" + d.token);
    const ratings = (r.ratings ??= {});
    if (data[metric]) {
      if (m.issued.includes("Workload & Support")) {
        const legacy = legacyRating && r.responses[digest(legacyRating)];
        check(
          legacy && legacy.kind === "Workload & Support",
          "Gunakan perangkat tempat rating lama disimpan.",
        );
        legacy.replacedMetrics = [
          ...new Set([...(legacy.replacedMetrics ?? []), metric]),
        ];
      }
      ratings[slot] = { metric, value: Number(data[metric]), source };
    } else if (ratings[slot]?.source === source) delete ratings[slot];
  }
  // A previous public attribution must not remain a join key after a visibility change.
  const rotated = !!old && old.shared !== shared;
  const keep = old && !old.shared;
  const author = shared
    ? m.name
    : keep
      ? old.author
      : "Dino " + randomUUID().slice(0, 6);
  const dino = shared
    ? m.dino
    : keep
      ? old.dino
      : dinos[randomInt(dinos.length)];
  r.responses[hash] = {
    ownership: ownership(r, m, d.token),
    kind: d.kind,
    recipientNames,
    replacedMetrics: old?.replacedMetrics,
    sourceId: rotated ? randomUUID() : (old?.sourceId ?? randomUUID()),
    shared,
    data,
    revision: d.revision + 1,
    author,
    dino,
    deleted: remove,
  };
  if (
    old?.sourceId &&
    (rotated ||
      remove ||
      old.deleted ||
      JSON.stringify(Object.entries(old.data).sort()) !==
        JSON.stringify(Object.entries(data).sort()))
  ) {
    r.selected = (r.selected ?? r.revealed).filter((id) => id !== old.sourceId);
  }
  if (r.suspended) {
    const prep = (r.prep ??= blank()),
      id = old?.sourceId ?? r.responses[hash].sourceId!;
    const review = (prep.reviews[form.stage] ??= { changes: [] });
    const event =
      (remove ? "Removed" : old && !old.deleted ? "Changed" : "Added") +
      " · " +
      form.name +
      " · " +
      (rotated ? "Visibility changed" : id.slice(0, 6));
    review.changes.push(event);
    (r.history ??= []).push({ at: Date.now(), event });
    for (const item of prep.items)
      if (
        item.stage === form.stage &&
        (item.refs.includes(id) || !item.refs.length)
      ) {
        item.stale = true;
        if (remove || rotated)
          item.refs = item.refs.filter((ref) => ref !== id);
      }
    if (rotated || remove) {
      prep.order = prep.order.filter((x) => x !== id);
      if (prep.withheld.includes(id)) {
        prep.withheld = prep.withheld.filter((x) => x !== id);
        if (!remove) prep.withheld.push(r.responses[hash].sourceId!);
      }
    }
    prep.revision++;
    snapshot(r);
  }
  return d.revision + 1;
}
export function snapshot(r: Room) {
  check(
    !locked(r) || !!r.suspended || (r.phase === "arrival" && !r.opened.length),
  );
  const limit = r.suspended?.stage ?? r.stage;
  r.snapshot = [];
  r.metrics = [];
  const counts: Record<string, number[]> = {};
  const breakout: Record<string, number> = {};
  const members = Object.values(r.members);
  if (limit > 2 && r.stage !== 2)
    for (const { metric, value } of Object.values(r.ratings ?? {}))
      (counts["1." + metric] ??= []).push(value);
  for (const e of Object.values(r.responses)) {
    if (e.deleted || e.data.decline) continue;
    const form = forms.find((f) => f.name === e.kind)!;
    if (form.stage >= limit || form.stage === r.stage) continue;
    const data: Values = {};
    for (const field of form.fields) {
      const v = e.data[field.key];
      if (!v) continue;
      if (
        field.rating &&
        (e.replacedMetrics?.includes(field.key) ||
          ["Support", "Workload"].includes(e.kind))
      )
        continue;
      if (field.rating)
        (counts[form.tab + "." + field.key] ??= []).push(Number(v));
      else if (field.key === "weather") breakout[v] = (breakout[v] ?? 0) + 1;
      else if (field.key === "recipients")
        data[field.key] =
          e.recipientNames ??
          (v === "all"
            ? "Seluruh divisi"
            : v
                .split(",")
                .map(
                  (id) => members.find((m) => m.id === id)?.name ?? "Anggota",
                )
                .join(", "));
      else data[field.key] = v;
    }
    if (
      form.name === "Project Innovation" ||
      form.name === "Knowledge Seed" ||
      ["Keep", "Leave", "Start"].includes(form.name)
    ) {
      for (const k of ["title", "benefit", "project", "url", "reason"])
        if (e.data[k]) data[k] = e.data[k];
    }
    if (Object.keys(data).length || e.data.weather)
      r.snapshot.push({
        id: (e.sourceId ??= randomUUID()),
        kind: e.kind,
        weather: e.data.weather,
        data,
        shared: e.shared,
        author: e.author,
        dino: e.dino,
      });
  }
  for (const [id, list] of Object.entries(counts)) {
    const [tab, label] = id.split(".");
    if (list.length >= 3)
      r.metrics.push({
        tab,
        label,
        n: String(list.length),
        average: (list.reduce((a, b) => a + b, 0) / list.length).toFixed(2),
      });
  }

  for (const [label, n] of Object.entries(breakout))
    r.metrics.push({ tab: "0", label, n: String(n) });
  r.snapshot.sort((a, b) => a.id.localeCompare(b.id));
}
