import { visible as permitted, publicMetrics } from "./publication.js";
import { groups, fields, label, titles } from "../src/schemas/journal.js";
import { forms, tabs, type Values } from "../src/schemas/game.js";
import { tabOf, type Room } from "./room.js";
export function report(r: Room, sections: string[], personal: boolean, archive = false) {
  const out: Record<string, Values[]> = {};
  const add = (key: string, value: Values) => {
    if (sections.includes(key)) (out[key] ??= []).push(value);
  };
  const visible = r.snapshot.filter((e) => permitted(r, e));
  // Archive has its own complete Sources and Metrics sections below.
  if (!archive) {
    tabs.forEach((key, tab) => {
      if ((!personal && tab === 2) || tab === 6) return;
      for (const [category, items] of groups(visible, tab))
        for (const e of items) {
          if (!personal && tabOf(e) === 6) continue;
          add(tabOf(e) === 6 ? tabs[6] : key, {
            type: e.kind,
            category,
            author: e.author,
            dino: e.dino,
            ...Object.fromEntries(
              fields(
                e.kind,
                e.weather ? { ...e.data, weather: e.weather } : e.data,
              ),
            ),
          });
        }
    });
    for (const { tab, ...row } of publicMetrics(r))
      if (r.opened.includes(Number(tab)) && (personal || tab !== "2"))
        add(tabs[Number(tab)], { ...row, label: label(row.label) || row.label });
  }
  for (const item of r.records) {
    if (item.refs.some((id) => !visible.some((e) => e.id === id))) continue;
    if (
      !personal &&
      (item.sensitive ||
        item.refs.some((id) =>
          r.snapshot.some((e) => e.id === id && tabOf(e) === 2),
        ))
    )
      continue;
    if (item.type === "Improvement" && r.results)
      add("Voting", {
        title: item.data.title,
        votes: String(r.results[item.id]),
      });
    const safe = { ...item.data };
    delete safe.notes;
    delete safe.followUp;
    delete safe.source;
    add(
      item.type === "Action"
        ? "Action Plan"
        : item.type === "Match"
          ? "Knowledge"
          : "Discussion",
      {
        type: item.type,
        ...safe,
        topics: item.refs
          .map((id) => r.snapshot.find((e) => e.id === id)?.kind)
          .join(", "),
      },
    );
  }
  return out;
}

export function scopedReport(
  r: Room,
  scope: string,
  sections: string[],
  confirm: boolean,
) {
  const archive = scope === "Archive";
  const personal = scope === "Journal" && confirm;
  const out = report(
    r,
    sections.filter(
      (s) => scope !== "Summary" || !["Wishes", "Personal"].includes(s),
    ),
    personal,
    archive,
  );
  out.Session = [
    {
      name: r.config.name,
      edition: r.config.edition,
      participants: String(Object.keys(r.members).length),
      phase: r.phase,
      scope,
    },
  ];
  if (scope === "Summary") {
    // Compact inventory and prepared findings. Omit raw narratives.
    for (const key of tabs.slice(0, 6)) {
      const rows = out[key];
      if (!rows) continue;
      const inventory = new Map<string, number>();
      for (const row of rows.filter((row) => row.type)) {
        const label = row.category || row.type;
        inventory.set(label, (inventory.get(label) ?? 0) + 1);
      }
      out[key] = [
        ...rows.filter((row) => !row.type),
        ...Array.from(inventory, ([topic, n]) => ({ topic, count: String(n) })),
      ];
    }
    if (out.Voting)
      out.Voting.sort((a, b) => Number(b.votes) - Number(a.votes));
  }
  for (const [stage, note] of Object.entries(r.notes ?? {})) {
    const tab = Number(stage) - 1;
    if (!note.text) continue;
    if (archive)
      (out["Catatan Diskusi"] ??= []).push({
        stage: titles[tab],
        visibility: note.shared ? "Shared" : "Private",
        text: note.text,
      });
    else if (
      (personal || tab !== 2) &&
      note.shared &&
      r.opened.includes(tab) &&
      sections.includes(tabs[tab])
    )
      (out[tabs[tab]] ??= []).push({ "Hasil Diskusi Bersama": note.text });
  }
  if (archive) {
    out.Completion = Object.values(r.members).map((m) => ({
      nickname: m.name,
      finished: m.completed.join(", "),
    }));
    out.Reviews = Object.entries(r.prep?.reviews ?? {}).map(([stage, x]) => ({
      stage,
      reviewed: x.at ? new Date(x.at).toISOString() : "Pending",
      changes: x.changes.map(change => change.replace(/ · [0-9a-f]{6}$/i, "")).join(", "),
    }));
    out.Sources = r.snapshot.map((e) => ({
      stage: titles[(forms.find(f => f.name === e.kind)?.stage ?? 1) - 1],
      kind: e.kind,
      author: e.author,
      identity: e.shared ? "Nickname" : "Anonymous",
      publication: permitted(r, e)
        ? "Published"
        : (r.selected ?? r.revealed).includes(e.id) ? "Selected" : "Hidden",
      ...Object.fromEntries(
        fields(e.kind, e.weather ? { ...e.data, weather: e.weather } : e.data),
      ),
    }));
    out.Preparation = (r.prep?.items ?? []).map((i) => ({
      ...i.data,
      source: i.refs
        .map((id) => r.snapshot.find((e) => e.id === id)?.kind)
        .join(", "),
      stage: String(i.stage),
      type: i.type,
    }));
  }
  if (scope === "Journal") {
    // Count only response rows actually present in the authorized export.
    const count = (section: string) =>
      (out[section] ?? []).filter(row => row.type && row.author).length;
    return {
      Ringkasan: [
        {
          camp: r.config.name,
          tahap: r.opened.filter(i => sections.includes(tabs[i]) && (personal || i !== 2)).map((i) => titles[i]).join(", "),
          jawaban: String(tabs.slice(0,6).reduce((total,key) => total + count(key),0)),
          harapan: String(count(tabs[6])),
        },
      ],
      ...Object.fromEntries(
        Object.entries(out).map(([key, rows]) => [
          titles[tabs.indexOf(key)] ?? key,
          rows,
        ]),
      ),
    };
  }
  if (archive) out.Metrics = r.metrics.map(({tab, ...m}) => ({ stage: titles[Number(tab)], ...m, label: label(m.label) || m.label }));
  return Object.fromEntries(
    Object.entries(out).map(([key, rows]) => [
      titles[tabs.indexOf(key)] ?? key,
      rows,
    ]),
  );
}
