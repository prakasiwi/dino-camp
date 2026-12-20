import { check, type Command, type Entry } from "../src/schemas/game.js";
import { groups } from "../src/schemas/journal.js";
import { blank, tabOf, type Room } from "./room.js";

export function selection(r: Room) {
  return (r.selected ??= [...r.revealed]);
}
export function visible(r: Room, e: Entry) {
  const tab = tabOf(e);
  return (
    r.revealed.includes(e.id) &&
    (tab === 6 ? !!r.ending || r.phase === "ended" : r.opened.includes(tab))
  );
}
export function wishesPending(r: Room) {
  if (r.stage !== 7 || !r.opened.includes(5) || r.ending || r.phase === "ended") return false;
  const selected = new Set(r.selected ?? r.revealed);
  return r.snapshot.some(e => tabOf(e) === 6 && selected.has(e.id));
}
export function publishSelections(r: Room) {
  const selected = new Set(selection(r));
  r.revealed = r.snapshot
    .filter(
      (e) =>
        selected.has(e.id) &&
        (tabOf(e) === 6 ? !!r.ending : r.opened.includes(tabOf(e))),
    )
    .map((e) => e.id);
}
export function selectResponses(r: Room, c: Command) {
  const stage = c.target,
    p = (r.prep ??= blank());
  check(
    stage &&
      Number.isInteger(stage) &&
      stage >= 1 &&
      stage <= 6 &&
      stage < r.stage &&
      typeof c.shared === "boolean" &&
      c.revision === p.revision,
  );
  const entries = r.snapshot.filter((e) => Math.min(tabOf(e) + 1, 6) === stage);
  let items: Entry[];
  if (c.id) items = entries.filter((e) => e.id === c.id);
  else {
    check(stage !== 3 && c.value);
    items =
      groups(entries, stage - 1).find(([name]) => name === c.value)?.[1] ?? [];
  }
  check(items.length);
  const reserved = wishesPending(r);
  const selected = new Set(selection(r));
  for (const item of items)
    if (c.shared) selected.add(item.id);
    else selected.delete(item.id);
  r.selected = [...selected];
  p.revision++;
  const before = r.revealed.join();
  publishSelections(r);
  if (before !== r.revealed.join() || reserved !== wishesPending(r)) r.version++;
}
export function publicMetrics(r: Room) {
  const rows = r.metrics.filter(
    (m) => r.opened.includes(Number(m.tab)) && (m.tab !== "0" || m.average),
  );
  if (r.opened.includes(0)) {
    const counts = new Map<string, number>();
    for (const e of r.snapshot)
      if (e.weather && visible(r, e))
        counts.set(e.weather, (counts.get(e.weather) ?? 0) + 1);
    for (const [label, n] of counts)
      rows.push({ tab: "0", label, n: String(n) });
  }
  return rows;
}
