import { groups } from "../schemas/journal";
import { WeatherScene } from "../features/WeatherScene";
import { CampSelect } from "../components/ui/camp-select";
import { Director } from "../features/Director";
import { Notice, Announcements } from "../features/Announcement";
import { useEffect, useState } from "react";
import { Room } from "../app/App";
import { Camps, Join, Login, WelcomeBack, type Run } from "../features/Rooms";
import { Landing } from "../game/scenes/Landing";
import type { Asset } from "../game/scenes/layout";
import { GameScene } from "../game/shared/scene";
import { backgrounds, stages } from "../schemas/game";
import { DeviceContext } from "../services/device";
import { fixture, sandbox, screens, slug } from "./fixtures";
import "./review.css";

type Props = { assets: Asset[]; name: string; go: (s: string) => void };
export function Screen({ assets, name, go }: Props) {
  const [v, set] = useState(() => fixture(name));
  const [device] = useState(() => sandbox(name));
  const [replay, repeat] = useState(0);
  const [feedback, note] = useState("");
  const run: Run = async (cmd) => {
    const member = (patch: Partial<(typeof v.members)[number]>) =>
      set({
        ...v,
        members: v.members.map((m) => (m.id === v.me ? { ...m, ...patch } : m)),
      });
    switch (cmd.op) {
      case "end":
        go("Ending Gathering");
        return {};
      case "tab":
        const opened = cmd.shared
          ? [...v.opened, cmd.target!]
          : v.opened.filter((i) => i !== cmd.target);
        set({
          ...v,
          opened,
          tab: opened.at(-1) ?? -1,
          publicationEvent: cmd.shared ? Date.now() : v.publicationEvent,
          phase: "recap",
        });
        return {};
      case "visibility": {
        const ids = cmd.id
          ? [cmd.id]
          : (groups(v.prep!.sources, cmd.target! - 1)
              .find(([key]) => key === cmd.value)?.[1]
              .map((e) => e.id) ?? []);
        set({
          ...v,
          selected: cmd.shared
            ? [...new Set([...(v.selected ?? []), ...ids])]
            : (v.selected ?? []).filter((id) => !ids.includes(id)),
        });
        return {};
      }
      case "note": {
        const revision = (cmd.revision ?? 0) + 1;
        set((old) => ({
          ...old,
          notes: {
            ...old.notes,
            [cmd.target!]: { text: cmd.value!, shared: cmd.shared!, revision },
          },
        }));
        return { revision };
      }
      case "export":
        return {
          report: {
            Session: [{ name: v.config.name, scope: cmd.value! }],
            ...(cmd.value === "Archive"
              ? {
                  "Catatan Diskusi": [
                    { visibility: "Private", text: "Contoh latihan internal" },
                  ],
                }
              : {
                  Ringkasan: [
                    { tahap: v.opened.map((i) => stages[i + 1]).join(", ") },
                  ],
                }),
          },
        };
      case "check":
        return {};
      case "join":
        go("Camp Lobby");
        break;
      case "ready":
        member({ ready: cmd.value === "yes" });
        break;
      case "react":
        member({ reaction: cmd.value ?? "", reactionId: Date.now() });
        break;
      case "identity":
        if (cmd.name && cmd.dino) member({ name: cmd.name, dino: cmd.dino });
        break;
      case "read":
        if (v.ending) {
          go("Closing Screen");
          return {};
        }
        go(cmd.code === "ARC1" ? "Camp Archive" : "Camp Control Room");
        break;
      case "create":
        go("Camp Control Room");
        break;
      case "save":
      case "withdraw":
        return { revision: (cmd.draft?.revision ?? 0) + 1 };
      case "reopen":
        if (cmd.target && !v.suspendedStage) {
          set({
            ...v,
            stage: cmd.target,
            suspendedStage: v.stage,
            locked: false,
            phase: "input",
            reopened: [cmd.target],
            until: Date.now() + Number(cmd.value) * 60000,
          });
          return {};
        }
        break;
      case "complete": {
        const view = { ...v, mine: [...v.mine, v.stage] };
        set(view);
        return { view };
      }
      case "vote":
        return {};
      case "next":
        if (v.suspendedStage)
          set(
            name === "Reopen Control"
              ? fixture("Reopen Available")
              : name === "Reopened Stage"
                ? fixture("Restored Stage")
                : fixture(name),
          );
        else go(stages[v.stage + 1]);
        break;
      case "pause":
        set({
          ...v,
          paused: true,
          remaining: Math.max(0, v.until - Date.now()),
          until: 0,
        });
        break;
      case "resume":
        set({
          ...v,
          paused: false,
          until: Date.now() + v.remaining,
          remaining: 0,
        });
        break;
      case "extend":
        set({
          ...v,
          ...(v.paused
            ? { remaining: v.remaining + 120000 }
            : { until: v.until + 120000 }),
        });
        break;
      case "joinAccess":
        set({ ...v, open: !v.open });
        break;
      case "access":
        set({ ...v, access: !v.access });
        break;
      case "announce":
        set({ ...v, notice: cmd.value ?? "" });
        break;
      case "archive":
        go("Camp Archive");
        break;
      default:
        note("Aksi ini hanya tersedia di latihan lokal.");
        return;
    }
    return {};
  };
  if (name === "Landing Page")
    return <Landing assets={assets} onStart={() => go("Join Camp")} />;
  const join = name === "Join Camp" || name === "Choose Your Dino" || name === "Welcome Back";
  const admin = name === "Camp Master Login" || name === "Camp Management";
  return (
    <DeviceContext.Provider value={device}>
      <GameScene
        scene={name}
        background={
          join
            ? "navigation-join"
            : admin
              ? "late-environments-facilitator"
              : backgrounds[v.stage]
        }
        music={false}
        sfx={false}
      >
        {feedback && <p role="status">{feedback}</p>}
        {name === "Retro Journal" || name === "Long Categories" ? (
          <Director v={v} run={run} initialArea={1} />
        ) : name === "Dropdown Modal" ? (
          <CampSelect
            label="Pilih kategori Knowledge untuk dibagikan kepada tim"
            options={stages}
          />
        ) : name.startsWith("Weather ") ? (
          <WeatherScene value={name.slice(8)} dino="rex" />
        ) : name.startsWith("Announcement") ? (
          <>
            <button onClick={() => repeat(replay + 1)}>
              Replay announcement
            </button>
            <Announcements>
              <Notice
                key={replay}
                id={name + replay}
                ms={5000}
                text={
                  name.endsWith("Short")
                    ? "Selamat datang di Camp!"
                    : "Waktu tersisa dua menit. Simpan cerita kalian dan periksa My Journal sebelum kita melanjutkan perjalanan ke tahap berikutnya."
                }
              />
            </Announcements>
          </>
        ) : name === "Welcome Back" ? (
          <WelcomeBack
            member={{
              roomId: v.id, camp: v.config.name, code: v.code, stage: 7,
              name: v.members[2].name, dino: v.members[2].dino, completed: false,
            }}
            run={async () => { go("Reserved Wishes"); return {}; }}
            back={() => go("Landing Page")}
          />
        ) : join ? (
          <Join
            initial="DEMO"
            chooseFirst={name === "Choose Your Dino"}
            run={run}
            back={() => go("Landing Page")}
          />
        ) : name === "Camp Master Login" ? (
          <Login
            authenticate={async () => undefined}
            done={() => go("Camp Management")}
            error={note}
          />
        ) : name === "Camp Management" ? (
          <Camps
            rooms={[fixture("Camp Control Room"), fixture("Camp Archive")]}
            run={run}
            exit={() => go("Camp Master Login")}
          />
        ) : (
          <Room
            v={v}
            run={run}
            skipTravel
            initialPanel={
              name.startsWith("My Journal")
                ? "book"
                : name === "Adventure Map"
                  ? "map"
                  : undefined
            }
            leave={() => go(v.owner ? "Camp Management" : "Join Camp")}
          />
        )}
      </GameScene>
    </DeviceContext.Provider>
  );
}
const selected = () =>
  screens.find((s) => slug(s) === location.hash.slice(1)) ?? screens[0];
export function VisualReview({ assets }: { assets: Asset[] }) {
  const [name, set] = useState(selected);
  const i = screens.indexOf(name);
  const [compact, hide] = useState(false);
  useEffect(() => {
    const update = () => set(selected());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const go = (s: string) => {
    location.hash = slug(s);
    set(s);
  };
  return (
    <>
      <Screen name={name} key={name} assets={assets} go={go} />
      <nav
        data-screen={slug(name)}
        className="review-nav"
        aria-label="Visual review"
      >
        <button onClick={() => hide(!compact)} aria-expanded={!compact}>
          {compact ? "Review" : "Demo · " + (i + 1) + "/" + screens.length}
        </button>
        {!compact && (
          <>
            <button
              aria-label="Previous screen"
              onClick={() =>
                go(screens[(i + screens.length - 1) % screens.length])
              }
            >
              ‹
            </button>
            <select
              aria-label="Review screen"
              value={name}
              onChange={(e) => go(e.target.value)}
            >
              {screens.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button
              aria-label="Next screen"
              onClick={() => go(screens[(i + 1) % screens.length])}
            >
              ›
            </button>
          </>
        )}
      </nav>
    </>
  );
}
