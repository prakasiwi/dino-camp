import { forms, stages, weather, type Entry, type Values } from "./game.js";
export const titles = [...stages.slice(1, 7), "A Sky Full of Wishes"];
export const subtitles = [
  "Weather of Our Journey",
  "Our Heavy Backpack",
  "The Unspoken Stories",
  "Discover Your Treasures",
  "Our Collective Tree",
  "Bring What Matters",
];
export const labels: Values = {
  weather: "Weather",
  support: "Dukungan",
  story: "Cerita",
  explanation: "Inovasi",
  safe: "Rasa aman",
  feedback: "Kenyamanan memberi masukan",
  heard: "Merasa didengar",
  why: "Makna",
  how: "Manfaat",
  wish: "Harapan",
  decline: "Konfirmasi",
  enjoy: "Enjoyment Rating",
  workload: "Workload Rating",
  help: "Support Rating",
  url: "Referensi",
  title: "Judul",
  benefit: "Manfaat",
  reason: "Alasan",
  project: "Project",
  description: "Deskripsi",
  objective: "Tindakan",
  pic: "PIC",
  date: "Target",
  status: "Status",
  finding: "Temuan",
  conclusion: "Kesimpulan",
};
export function label(key: string, kind?: string) {
  if (key === "story" && kind === "My Safe Space")
    return "Dukungan yang dibutuhkan";
  return (
    labels[key] ??
    (kind ? forms.filter((f) => f.name === kind) : forms)
      .flatMap((f) => f.fields)
      .find((f) => f.key === key)?.label ??
    ""
  );
}
export const weatherIcon = (w: string) =>
  "arrival-" + w.toLowerCase().replaceAll(" ", "-");
export function fields(kind: string, data: Values) {
  const form = forms.find((f) => f.name === kind);
  return Object.entries(data).flatMap(([k, v]) =>
    v?.trim() && label(k, kind)
      ? [
          [
            label(k, kind),
            form?.fields.some((f) => f.key === k && f.rating) ? v + "/5" : v,
          ],
        ]
      : [],
  );
}
export function groups(entries: Entry[], tab: number) {
  const map = new Map<string, Entry[]>(),
    seen = new Set<string>();
  for (const e of entries) {
    const f = forms.find((x) => x.name === e.kind);
    if (
      !f ||
      (f.tab !== tab && !(tab === 5 && f.tab === 6)) ||
      seen.has(e.id) ||
      e.data.decline ||
      f.fields.every((x) => x.rating)
    )
      continue;
    seen.add(e.id);
    const category = f.fields.find((x) => x.key === "category")?.options;
    const mood = e.weather ?? e.data.weather;
    const name =
      tab === 0
        ? weather.includes(mood)
          ? mood
          : "Cuaca terdahulu"
        : tab === 4 && category?.includes(e.data.category)
          ? e.kind + " / " + e.data.category
          : e.kind;
    if (!map.has(name)) map.set(name, []);
    map.get(name)!.push(e);
  }
  return [...map];
}
export const volcanoIcons: Record<string, string> = {
  Workload: "volcano-backpack",
  Requirement: "cave-letter",
  Communication: "cave-purple",
  Deadline: "volcano-deadline",
  "Testing Process": "props-checked",
  Technical: "props-gear",
  "Project Pressure": "facilitator-rock",
  Support: "navigation-ui-footprints",
  Others: "props-q",
  "Workload & Support": "props-backpack",
};

export function improvementSource(e: Entry) {
  const f = forms.find((x) => x.name === e.kind);
  return !!f && ([1, 4, 5].includes(f.tab) || e.kind === "Project Innovation");
}
