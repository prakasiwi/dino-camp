export const dinos = ["baby-dino", "brachio", "rex", "trico", "stego", "ptero"];
export const stages = [
  "Camp Lobby",
  "Dino Arrival",
  "Volcano Valley",
  "Whispering Cave",
  "Fossil Hunt",
  "Tree of Wisdom",
  "Crossing the River",
  "The Last Campfire",
];
export const tabs = [
  "Overview",
  "Project Issues",
  "Personal",
  "Achievements",
  "Knowledge",
  "Evaluation",
  "Wishes",
];
export const backgrounds = [
  "navigation-lobby",
  "early-environments-arrival",
  "early-environments-volcano",
  "early-environments-cave",
  "early-environments-fossil",
  "late-environments-wisdom",
  "late-environments-river",
  "late-environments-campfire",
];
export const weather = [
  "Sunny",
  "Partly Cloudy",
  "Rainy",
  "Stormy",
  "Rainbow",
  "Foggy",
];
export const issues = [
  "Workload",
  "Requirement",
  "Communication",
  "Deadline",
  "Testing Process",
  "Technical",
  "Project Pressure",
  "Support",
  "Others",
];
const knowledge = [
  "Test Preparation",
  "Functional Testing",
  "API Testing",
  "UI Automation",
  "Performance Testing",
  "Security Testing",
  "Database & SQL",
  "AI & Productivity",
  "Documentation",
  "Project Management",
  "Troubleshooting",
  "Others",
];
const evaluation = [
  "Workload & Capacity",
  "QA Process",
  "Tools & Automation",
  "Documentation",
  "Communication",
  "Knowledge Sharing",
  "Team Culture",
  "Leadership & Support",
  "Career & Development",
  "Others",
];
export type Values = Record<string, string>;
export interface Field {
  key: string;
  label: string;
  options?: string[];
  required?: boolean;
  rating?: boolean;
}
const f = (
  key: string,
  label: string,
  required = false,
  options?: string[],
): Field => ({ key, label, required, options });
const rating = (key: string, label: string, required = false): Field => ({
  ...f(key, label, required, ["1", "2", "3", "4", "5"]),
  rating: true,
});
const title = f("title", "Judul", true),
  details = f("description", "Deskripsi"),
  project = f("project", "Project"),
  impact = f("impact", "Dampak"),
  reason = f("reason", "Alasan"),
  benefit = f("benefit", "Manfaat");
export interface Template {
  stage: number;
  name: string;
  prop: string;
  fields: Field[];
  single: boolean;
  tab: number;
  serial: boolean;
}
export const forms: Template[] = [];
function add(
  stage: number,
  name: string,
  prop: string,
  fields: Field[],
  single = false,
  tab = stage - 1,
  serial = false,
) {
  forms.push({ stage, name, prop, fields, single, tab, serial });
}
add(
  1,
  "Weather of Our Journey",
  "props-sun",
  [
    f(
      "weather",
      "Kalau perjalananmu selama 2026 adalah sebuah cuaca, cuaca apa yang paling menggambarkannya?",
      true,
      weather,
    ),
    f("reason", "Apa yang membuatmu memilih cuaca tersebut?"),
    rating(
      "enjoy",
      "Seberapa enjoy kamu menjalani pekerjaan sebagai QA tahun ini? 1 Sangat berat · 5 Sangat enjoy",
      true,
    ),
  ],
  true,
);
for (const name of issues)
  add(2, name, "props-backpack", [
    f("issue", "Kendala", true),
    project,
    impact,
    f("support", "Dukungan yang diharapkan"),
    ...(name === "Workload"
      ? [rating("workload", "Beban kerja · sangat ringan → sangat berat")]
      : name === "Support"
        ? [
            rating(
              "help",
              "Meminta bantuan · sangat tidak nyaman → sangat nyaman",
            ),
          ]
        : []),
  ]);
add(
  2,
  "Workload & Support",
  "facilitator-rock",
  [
    rating("workload", "Beban kerja · sangat ringan → sangat berat"),
    rating("help", "Meminta bantuan · sangat tidak nyaman → sangat nyaman"),
  ],
  true,
);
for (const [name, prompt] of [
  [
    "My Feelings",
    "Selama menjadi QA tahun ini, adakah hal yang membuatmu merasa tidak nyaman, tertekan, atau kurang enjoy?",
  ],
  [
    "My Unspoken Stories",
    "Adakah sesuatu yang selama ini ingin kamu ceritakan, tetapi belum sempat atau masih sungkan untuk menyampaikannya?",
  ],
  [
    "My Team",
    "Apa yang kamu rasakan selama menjadi bagian dari divisi QA? Adakah hal yang ingin diperbaiki dari hubungan dan cara kita bekerja bersama?",
  ],
  [
    "My Camp Leader",
    "Adakah feedback, kritik, atau harapan yang ingin kamu sampaikan kepada QA Lead?",
  ],
  [
    "My Safe Space",
    "Apa yang bisa kami lakukan agar kamu merasa lebih nyaman, didengarkan, dan didukung dalam bekerja?",
  ],
])
  add(
    3,
    name,
    ["cave-purple", "cave-blue", "cave-gold"][forms.length % 3],
    [f("story", prompt, true)],
    false,
    2,
    true,
  );
add(
  3,
  "Safety",
  "cave-letter",
  [
    rating("safe", "Aman menyampaikan kendala atau kesalahan"),
    rating("feedback", "Nyaman memberikan kritik kepada QA Lead"),
    rating("heard", "Merasa didengarkan dan dihargai"),
  ],
  true,
);
add(
  3,
  "Tidak ada yang ingin saya bagikan",
  "cave-letter",
  [f("decline", "Konfirmasi", true, ["Tidak ada yang ingin saya bagikan"])],
  true,
);
add(4, "Personal Achievement", "fossil-shell", [
  f("achievement", "Pencapaian", true),
  f("why", "Mengapa bermakna?"),
]);
add(4, "Skill Growth", "fossil-print", [
  f("skill", "Skill", true),
  f("how", "Bagaimana manfaatnya?"),
]);
add(4, "Project Innovation", "fossil-skull", [
  title,
  f(
    "explanation",
    "Jelaskan inovasi di luar proses standar atau pengembangan alat yang ada",
    true,
  ),
  project,
  impact,
]);
add(4, "Team Achievement", "fossil-ribs", [
  f("achievement", "Pencapaian tim", true),
  benefit,
]);
add(
  4,
  "Dino Appreciation",
  "fossil-medal",
  [f("recipients", "Untuk", true), f("message", "Pesan apresiasi", true)],
  false,
  3,
  true,
);
add(5, "Knowledge Seed", "props-seeds", [
  f("title", "Nama Knowledge", true),
  f("category", "Kategori", true, knowledge),
  f("description", "Deskripsi Singkat dan Manfaat", true),
  f("readiness", "Kesiapan", true, [
    "Ready to Use",
    "Need Documentation",
    "Need Sharing Session",
  ]),
]);
add(5, "Learning Seed", "props-seedling", [
  f("topic", "Topik", true),
  reason,
  f("benefit", "Manfaat yang diharapkan"),
]);
add(5, "Growth Seed", "props-sprout", [
  title,
  details,
  f("platform", "Platform"),
]);
for (const [name, prop] of [
  ["Keep", "props-backpack"],
  ["Leave", "props-leave"],
  ["Start", "props-sprout"],
])
  add(6, name, prop, [
    f("category", "Kategori", true, evaluation),
    f("description", "Deskripsi singkat", true),
  ]);
add(
  6,
  "My Wish for 2027",
  "props-star",
  [
    f(
      "wish",
      "Kalau kamu boleh meminta satu hal agar perjalananmu sebagai QA pada 2027 lebih menyenangkan, apa yang kamu harapkan?",
      true,
    ),
  ],
  true,
  6,
  true,
);

export function check(
  test: unknown,
  message = "Permintaan tidak diizinkan",
): asserts test {
  if (!test) throw Error(message);
}
export function clean(value: unknown, max = 120, required = true) {
  check(
    typeof value === "string" &&
      value.trim().length <= max &&
      (!required || value.trim()) &&
      !/[\x00-\x08\x0b-\x1f]/.test(value),
    "Periksa panjang dan isi isian",
  );
  return value.trim();
}
export function validate(form: Template, data: Values, memberIds: string[]) {
  check(
    data &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      Object.keys(data).every(
        (key) =>
          (key === "url" && form.name === "Project Innovation") ||
          form.fields.some((x) => x.key === key),
      ),
  );
  const values: Values = {};
  for (const item of form.fields) {
    const value = clean(data[item.key] ?? "", 2000, !!item.required);
    if (!value) continue;
    check(!item.options || item.options.includes(value), "Pilihan tidak valid");
    if (item.key === "recipients" && value !== "all")
      check(
        value.split(",").every((x) => memberIds.includes(x)) &&
          new Set(value.split(",")).size === value.split(",").length,
      );
    values[item.key] = value;
  }
  check(Object.keys(values).length, "Lengkapi isian");
  return values;
}
export const phases = [
  "lobby",
  "input",
  "arrival",
  "review",
  "recap",
  "voting",
  "actions",
  "wishes",
  "ending",
  "ended",
] as const;
export type Phase = (typeof phases)[number];
export type Config = {
  name: string;
  edition: string;
  description: string;
  limit: number;
  duration: number;
  late: boolean;
  music: boolean;
  sfx: boolean;
};
export interface Member {
  reactionId?: number;
  progress?: "Not Started" | "On Going" | "Finished";
  id: string;
  name: string;
  dino: string;
  ready: boolean;
  reaction: string;
  online: boolean;
}
export interface Entry {
  weather?: string;
  id: string;
  kind: string;
  data: Values;
  author: string;
  dino: string;
  shared: boolean;
}
export interface Draft {
  displayDino?: string;
  token: string;
  kind: string;
  data: Values;
  shared: boolean;
  revision: number;
}
export type Review = { at?: number; changes: string[] };
export interface Preparation {
  revision: number;
  reviews: Record<number, Review>;
  items: RecordItem[];
  withheld: string[];
  order: string[];
}
export interface RecordItem {
  stage?: number;
  stale?: boolean;

  id: string;
  type: string;
  data: Values;
  refs: string[];
  sensitive: boolean;
}
export interface Summary {
  code: string;
  id: string;
  config: Config;
  phase: Phase;
  archived: boolean;
  access: boolean;
  version: number;
}
export type Discussion = { text: string; shared: boolean; revision: number };
export interface View extends Summary {
  wishesPending?: true;
  ending?: import("./ending.js").Ending;
  selected?: string[];
  notes?: Record<number, Discussion>;
  prep?: Preparation & {
    sources: Entry[];
    metrics: Values[];
    pendingDrafts: number;
    votes: number;
  };
  current?: string;
  voted?: boolean;
  notices?: { text: string; expires: number; id: string }[];
  locked?: boolean;
  reopened?: number[];
  canReopen?: boolean;
  suspendedStage?: number;
  travelFrom?: number;
  publicationEvent?: number;
  owner: boolean;
  me: string;
  members: Member[];
  stage: number;
  highest: number;
  paused: boolean;
  until: number;
  remaining: number;
  now: number;
  done: number;
  mine: number[];
  earned?: number[];
  skips: number[];
  notice: string;
  open: boolean;
  tab: number;
  opened: number[];
  entries: Entry[];
  metrics: Values[];
  records: RecordItem[];
  results: Record<string, number> | null;
  canReveal: boolean;
}
export interface Command {
  connection?: string;
  legacyRating?: string;
  shared?: boolean;
  revision?: number;
  merge?: string;
  op: string;
  roomId?: string;
  code?: string;
  version?: number;
  config?: Config;
  name?: string;
  dino?: string;
  value?: string;
  target?: number;
  confirm?: boolean;
  draft?: Draft;
  refs?: string[];
  data?: Values;
  token?: string;
  id?: string;
}
export type Recovery = {
  roomId: string;
  code: string;
  camp: string;
  name: string;
  dino: string;
  stage: number;
  completed: boolean;
};
export type Result = {
  recovery?: Recovery;
  displayDino?: string;
  own?: Omit<Draft, "token"> & { deleted: boolean };
  view?: View;
  rooms?: Summary[];
  revision?: number;
  config?: Config;
  report?: Record<string, Values[]>;
};
