import { duration } from "../schemas/ending";
import {
  weather,
  dinos,
  stages,
  type View,
  type Entry,
  type Values,
} from "../schemas/game";
import type { Device } from "../services/device";
import { shelf } from "../features/Journal";

export const screens = [
  "Retro Journal",
  ...weather.map((w) => "Weather " + w),
  ...stages.slice(1, 7).map((x) => "Journal " + x),
  "Dropdown Modal",
  "Landing Page",
  "Join Camp",
  "Choose Your Dino",
  "Camp Lobby",
  "Adventure Map",
  ...stages.slice(1),
  "Rainy Saved",
  "Long Overview",
  "Ending Gathering",
  "Ending Named",
  "Ending Anonymous",
  "Ending Empty",
  "Ending Large",
  "Ending Thanks",
  "Closing Screen",
  "Persistent Pair",
  "Persistent Trio",
  "Persistent Empty",
  "Reopen Available",
  "Restored Stage",
  "Long Categories",
  "Persistent Seven",
  "Reopened Stage",
  "Reopen Control",
  "Hidden Stage",
  "Campfire Control",
  "My Journal",
  "My Journal Weather",
  "Camp Master Login",
  "Camp Management",
  "Camp Control Room",
  "Camp Archive",
  "Campfire Journal",
  "Announcement Short",
  "Announcement Long",
  "Welcome Back",
  "Reserved Wishes",
  "Mixed River",
];
export const slug = (s: string) => s.toLowerCase().replaceAll(" ", "-");
const sample = (id: string, kind: string, data: Values): Entry => ({
  id,
  kind,
  data,
  weather: id === "rain" ? "Stormy" : undefined,
  author: "Dino Demo",
  dino: "brachio",
  shared: false,
});
const entries = [
  sample("rain", "Weather of Our Journey", {
    reason: "Hari pertama di proyek baru memberi banyak pelajaran.",
  }),
  sample("deadline", "Deadline", {
    issue: "Waktu regresi terlalu singkat",
    project: "QA Sandbox",
    impact: "Pengujian tertunda",
    support: "Jadwalkan sesi persiapan.",
  }),
  sample("team", "My Team", {
    story: "Aku ingin lebih banyak waktu untuk belajar bersama.",
  }),
  sample("thanks", "Dino Appreciation", {
    recipients: "Seluruh divisi",
    message: "Terima kasih sudah berbagi skenario uji.",
  }),
  sample("seed", "Knowledge Seed", {
    title: "Koleksi API",
    category: "API Testing",
    description: "Contoh kontrak",
    readiness: "Ready to Use",
  }),
  sample("learn", "Learning Seed", { topic: "Pengujian kontrak" }),
  sample("keep", "Keep", { title: "Pair testing", category: "QA Process" }),
  sample("star", "My Wish for 2027", {
    wish: "Lebih banyak kesempatan saling mengajar.",
  }),
];
const wishes = [
  {
    ...sample("named", "My Wish for 2027", {
      wish: "Semoga kita terus belajar bersama.",
    }),
    author: "Kiko",
    shared: true,
    dino: "baby-dino",
  },
  entries[7],
];
const publicEntries = [
  ...entries.slice(1, 7),
  ...weather.map((value, i) => ({
    ...entries[0],
    id: "sky" + i,
    weather: value,
    dino: dinos[i],
  })),
  sample("load", "Workload", {
    issue: "Terlalu banyak project",
    project: "QA Sandbox",
    impact: "Sulit membagi fokus",
    support: "Evaluasi kapasitas bersama",
  }),
  sample("innovation", "Project Innovation", {
    title: "Kotak uji",
    explanation: "Data uji terisolasi untuk tiap proyek.",
  }),
];
export function fixture(name: string): View {
  if (name === "Reserved Wishes" || name === "Mixed River") {
    return {
      ...fixture("Campfire Journal"),
      tab: 5, opened: [0, 5], wishesPending: true,
      entries: name === "Mixed River" ? [sample("pair", "Keep", {
        category: "QA Process", description: "Pair testing bersama tim.",
      })] : [],
      notes: name === "Mixed River" ? {
        6: { text: "Jadwalkan sesi bersama.", revision: 1, shared: true },
      } : {},
    };
  }
  if (name === "Long Categories") {
    const v = fixture("Retro Journal");
    return {
      ...v,
      tab: 4,
      prep: {
        ...v.prep!,
        sources: ["Security Testing", "UI Automation"].map((category, i) =>
          sample("seed" + i, "Knowledge Seed", {
            title: "Simulasi QA",
            category,
            description: "Contoh latihan",
            readiness: "Ready to Use",
          }),
        ),
      },
    };
  }
  if (name === "Reopen Available" || name === "Restored Stage")
    return {
      ...fixture("Fossil Hunt"),
      stage: 4,
      owner: name === "Reopen Available",
      highest: 4,
      until: Date.now() + 275000,
    };
  if (
    name === "Persistent Pair" ||
    name === "Persistent Trio" ||
    name === "Persistent Seven" ||
    name === "Persistent Empty"
  ) {
    const v = fixture("Ending Named");
    v.phase = "ended";
    if (name === "Persistent Empty") v.entries = [];
    v.ending!.roster = v.ending!.roster.slice(
      0,
      name === "Persistent Pair" ? 2 : name === "Persistent Trio" ? 3 : 7,
    );
    v.now = v.ending!.until + 500;
    return v;
  }
  if (name === "Hidden Stage")
    return {
      ...fixture("Journal Volcano Valley"),
      opened: [1, 3],
      entries: publicEntries.filter((e) =>
        ["Deadline", "Workload", "Project Innovation"].includes(e.kind),
      ),
    };
  if (name === "Campfire Control")
    return { ...fixture("Retro Journal"), tab: 0 };
  if (name === "Reopen Control" || name === "Reopened Stage")
    return {
      ...fixture("Volcano Valley"),
      stage: 2,
      highest: 4,
      reopened: [2],
      suspendedStage: 4,
      owner: name === "Reopen Control",
    };
  if (name.startsWith("Ending ")) {
    const base = fixture("Closing Screen"),
      count = name === "Ending Large" ? 16 : 7;
    const roster = Array.from({ length: count }, (_, i) => ({
      name: base.members[i]?.name ?? "Dino " + (i + 1),
      dino: dinos[i] ?? "stego",
    }));
    const selected = name === "Ending Empty" ? [] : wishes;
    const length = duration(selected);
    const elapsed: Record<string, number> = {
      "Ending Named": 6800,
      "Ending Anonymous": 11400,
      "Ending Empty": 6400,
      "Ending Thanks": length - 3600,
    };
    const start = base.now - (elapsed[name] ?? 0);
    return {
      ...base,
      phase: "ending",
      entries: selected,
      ending: { id: name, start, until: start + length, roster },
    };
  }
  if (name.startsWith("Journal ") || name === "Retro Journal") {
    const base = fixture("Campfire Journal"),
      tab = name === "Retro Journal" ? 1 : stages.indexOf(name.slice(8)) - 1;
    const metrics = weather.map((label) => ({
      label,
      tab: "0",
      n: "1",
    }));
    return {
      ...base,
      entries: publicEntries,
      selected: ["deadline"],
      metrics,
      notes: {
        2: {
          revision: 1,
          text: "Siapkan data uji sebelum sprint.",
          shared: true,
        },
      },
      tab,
      owner: name === "Retro Journal",
      ...(name === "Retro Journal"
        ? { prep: { ...fixture("Camp Archive").prep!, metrics } }
        : {}),
    };
  }
  const archive = name === "Camp Archive";
  const owner = archive || name === "Camp Control Room";
  const stage =
    (
      {
        "Rainy Saved": 1,
        "Long Overview": 2,
        "Camp Control Room": 2,
        "Adventure Map": 4,
        "My Journal": 6,
        "My Journal Weather": 1,
      } as Record<string, number>
    )[name] ?? (stages.includes(name) ? stages.indexOf(name) : 7);
  const phase: View["phase"] =
    archive || name === "Closing Screen"
      ? "ended"
      : name === "Campfire Journal"
        ? "recap"
        : stage === 7
          ? "arrival"
          : stage === 0
            ? "lobby"
            : "input";
  const locked = stage === 7;
  const published = phase === "ended" || phase === "recap";
  const now = Date.now();
  const members = dinos.map((dino, i) => ({
    id: "demo-" + i,
    dino,
    name: ["Kiko", "Pipi", "Riri", "Lulu", "Toto", "Fifi"][i],
    progress: (["Not Started", "On Going", "Finished"] as const)[i % 3],
    reactionId: 1,
    ready: i % 2 === 0,
    online: true,
    reaction: i === 0 ? "wave" : "",
  }));
  return {
    ...(name === "Closing Screen"
      ? {
          ending: {
            id: "complete",
            start: now - 17000,
            until: now - 1000,
            roster: members.map(({ name, dino }) => ({ name, dino })),
          },
        }
      : {}),
    id: "visual-sandbox",
    config: {
      name: "Pulau Latihan",
      edition: "QA Retro 2026",
      description: "Petualangan tim simulasi",
      music: false,
      sfx: false,
      late: true,
      duration: 60,
      limit: 12,
    },
    code: archive ? "ARC1" : "DEMO",
    archived: archive,
    access: !archive,
    owner,
    locked,
    ...(owner
      ? {
          prep: {
            revision: 0,
            items: [],
            reviews: {},
            sources: archive
              ? [...publicEntries, ...wishes]
              : entries.slice(0, 1),
            withheld: [],
            order: [],
            metrics: [{ tab: "0", label: "Sunny", n: "4" }],
            pendingDrafts: 0,
            votes: 0,
          },
        }
      : {}),
    phase,
    stage,
    highest: stage,
    version: 1,
    members,
    me: owner ? "" : members[2].id,
    paused: false,
    now,
    until: phase === "ended" ? 0 : now + 300000,
    remaining: 0,
    done: 2,
    mine: owner ? [] : Array.from({ length: stage - 1 }, (_, i) => i + 1),
    skips: [],
    reopened: [],
    notice: owner && !archive ? "Silakan berbagi sesuai kenyamananmu." : "",
    open: !archive,
    tab: published ? 0 : -1,
    opened: published ? [0, 1, 2, 3, 4, 5] : [],
    entries: published
      ? [...publicEntries, ...(phase === "ended" ? wishes : [])]
      : [],
    records: [],
    results: null,
    metrics: published
      ? weather.map((label) => ({ label, tab: "0", n: "1" }))
      : [],
    canReveal: false,
  };
}
export function sandbox(screen = "My Journal"): Device {
  const data = new Map<string, string>();
  const saved = entries
    .filter(
      (x) =>
        screen.startsWith("My Journal") &&
        ["rain", "deadline", "keep"].includes(x.id),
    )
    .map((x) => ({
      saved: {
        kind: x.kind,
        displayDino: x.dino,
        data: x.id === "rain" ? { ...x.data, weather: "Stormy" } : x.data,
        token: x.id,
        revision: 1,
        shared: false,
      },
    }));
  const demo =
    screen === "Rainy Saved"
      ? [
          {
            saved: {
              kind: entries[0].kind,
              displayDino: "rex",
              data: {
                weather: "Rainy",
                reason: "Hari yang panjang",
                enjoy: "3",
              },
              shared: true,
              token: "rainy",
              revision: 1,
            },
          },
        ]
      : screen === "Long Overview"
        ? Array.from({ length: 18 }, (_, i) => ({
            saved: {
              kind: "Workload",
              data: {
                issue: "Pengujian " + (i + 1),
                project: "QA Sandbox",
                impact: "Perlu waktu tambahan",
                support: "Pair testing",
                workload: "4",
              },
              shared: true,
              revision: 1,
              token: "sample" + i,
            },
          }))
        : saved;
  data.set(shelf(fixture("My Journal")), JSON.stringify(demo));
  return {
    storage: {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => {
        data.set(key, value);
      },
      removeItem: (key) => {
        data.delete(key);
      },
    },
    readOwn: async () => ({}),
  };
}
