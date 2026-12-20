import { audio } from "../game/audio/manager";
import { useInteractions, useRoomAudio } from "../game/audio/useCampSound";
import { Ending } from "../features/Ending";
import { useJourney } from "../features/useJourney";
import { SceneDino } from "../game/characters/SceneDino";
import { motion } from "motion/react";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Landing } from "../game/scenes/Landing";
import type { Asset } from "../game/scenes/layout";
import {
  GameScene,
  GameButton as B,
  GamePanel,
  WoodenSign,
  StageTimer,
} from "../game/shared/scene";
import {
  type Summary,
  type View,
  type Command,
  backgrounds,
  stages,
} from "../schemas/game";
import {
  prefix,
  call,
  director,
  hasSession,
  forgetRoomRoute,
  logout,
  subscribe,
  local,
} from "../services/session";
import { Join, Camps, Login, Lobby, type Run } from "../features/Rooms";
import { AdventureMap, Travel, Rewards } from "../features/Adventure";
import { newest } from "../services/sync";
import { Journal } from "../features/Journal";
import { Recap } from "../features/Recap";
import "./adventure.css";

import { useDevice } from "../services/device";
import { Notice, Announcements } from "../features/Announcement";

// Static rendering has no browser to resolve a Suspense boundary.
const Director = import.meta.env.SSR
  ? (await import("../features/Director")).Director
  : lazy(async () => ({ default: (await import("../features/Director")).Director }));
export function Room({
  initialPanel,
  skipTravel = false,
  recovering = false,
  v,
  run,
  leave,
}: {
  initialPanel?: "book" | "map";
  skipTravel?: boolean;
  recovering?: boolean;
  v: View;
  run: Run;
  leave: () => void;
}) {
  const device = useDevice();
  const [panel, navigate] = useState<"map" | "book" | "camp">(
    initialPanel ?? "camp",
  );
  const map = panel === "map",
    book = panel === "book";
  const locked = v.stage === 7 || v.locked;
  const done = v.archived || v.phase === "ended";
  const journalAvailable = !v.owner && v.stage > 0;

  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  }, [run]);
  useEffect(() => {
    if (v.owner || done || !v.stage || v.stage > 6 || device) return;
    let disposed = false,
      retry: number;
    async function begin() {
      const result = await latest.current({ op: "begin", target: v.stage });
      if (!result && !disposed) retry = window.setTimeout(begin, 5000);
    }
    void begin();
    return () => {
      disposed = true;
      clearTimeout(retry);
    };
  }, [v.id, v.stage, v.owner, done, device]);
  const { step, short, arrived, crossed, bridgedRun } = useJourney(
    { v, run },
    recovering,
  );
  const traveling = !skipTravel && (step === "map" || step === "arrived");
  useRoomAudio(v, traveling || map, step);
  const bridgeBusy =
    step === "submitting" || step === "crossing" || step === "reward";
  const [shownStage, setShownStage] = useState(v.stage);
  if (shownStage !== v.stage) {
    setShownStage(v.stage);
    navigate("camp");
  }
  const crew = v.stage === 7;
  const [offset, setOffset] = useState(v.now - Date.now());
  useEffect(() => {
    setOffset(v.now - Date.now());
  }, [v.now]);
  const [viewResults, showResults] = useState(false),
    [manage, showManager] = useState(false);
  if (v.ending && (v.phase === "ending" || (done && !viewResults)))
    return (
      <>
        <Ending key={v.ending.id} v={v} run={run} />
        {done && (
          <div className="final-actions">
            <B className="green" onClick={() => showResults(true)}>
              Lihat Hasil Retrospective
            </B>
            <B onClick={leave}>{v.owner ? "Your Camps" : "Leave Camp"}</B>
          </div>
        )}
      </>
    );
  return (
    <>
      <div className="toolbar" inert={bridgeBusy || traveling}>
        <B
          onClick={() => {
            if (
              !v.owner ||
              !document.querySelector('[data-unsaved="yes"]') ||
              confirm(
                "Catatan belum tersimpan. Tinggalkan Camp dan buang perubahan?",
              )
            )
              leave();
          }}
        >
          {v.owner ? "Your Camps" : "Leave Camp"}
        </B>
        {done && v.ending && v.owner && (
          <B onClick={() => showManager(!manage)}>
            {manage ? "Our 2026 Journal" : "Reports & Export"}
          </B>
        )}
        {done && v.ending && (
          <B
            onClick={() => {
              navigate("camp");
              showManager(false);
              showResults(false);
            }}
          >
            Back to Campfire
          </B>
        )}
        {v.stage > 0 && (
          <>
            {!done && (
              <StageTimer
                until={v.until}
                remaining={v.remaining}
                offset={offset}
              />
            )}
            {v.paused && <strong>Paused</strong>}
            {!v.owner && (
              <B aria-pressed={map} onClick={() => navigate("map")}>
                Map
              </B>
            )}
          </>
        )}
        {journalAvailable && (
          <B aria-pressed={book} onClick={() => navigate("book")}>
            My Journal
          </B>
        )}
        {panel !== "camp" && (
          <B onClick={() => navigate("camp")}>Back to Camp</B>
        )}
      </div>
      <Announcements>
        {v.notices?.map((n) => (
          <Notice key={n.id} id={n.id} text={n.text} ms={n.expires - v.now} />
        ))}
      </Announcements>
      <motion.div
        className="stage-scroll"
        data-step={step}
        initial={step === "entering" && !short ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        key={
          v.owner
            ? "master"
            : traveling
              ? "journey" + v.stage
              : panel + v.stage + (crew ? "campfire" : v.phase)
        }
      >
        {v.owner && done && v.ending && !manage ? (
          <GamePanel>
            <Recap v={{ ...v, owner: false, prep: undefined }} run={run} />
          </GamePanel>
        ) : v.owner ? (
          <Suspense fallback={<span role="status">Memuat Camp…</span>}>
            <Director v={v} run={run} initialArea={manage ? 2 : undefined} />
          </Suspense>
        ) : traveling ? (
          <Travel
            v={v}
            short={short}
            arrived={step === "arrived"}
            onArrive={arrived}
          />
        ) : map ? (
          <AdventureMap v={v} back={() => navigate("camp")} />
        ) : (
          <GamePanel>
            {v.suspendedStage && !book && (
              <p>Stage dibuka kembali oleh Camp Master.</p>
            )}
            <WoodenSign>{book ? "My Journal" : stages[v.stage]}</WoodenSign>

            {crew && !book && (
              <div className="circle">
                {v.members.map((m) => (
                  <SceneDino
                    scene="campfire"
                    id={m.dino}
                    key={m.id}
                    name={m.name}
                    pose={done ? "wave" : "sit"}
                    arrival={done}
                  />
                ))}
              </div>
            )}
            {book && journalAvailable ? (
              <Journal key={"book-" + v.stage} book v={v} run={run} />
            ) : locked ? (
              <Recap v={v} run={run} />
            ) : v.archived ? (
              <p>Camp archived</p>
            ) : v.stage === 0 ? (
              <Lobby v={v} run={run} />
            ) : (
              <Journal
                key={v.stage + "-" + book}
                v={v}
                run={bridgedRun}
                step={step}
                crossed={crossed}
                book={false}
              />
            )}
            {!v.owner && (!bridgeBusy || step === "reward") && (
              <Rewards v={v} />
            )}
          </GamePanel>
        )}
      </motion.div>
    </>
  );
}

export function App({ assets }: { assets: Asset[] }) {
  useInteractions();
  const invite =
    new URLSearchParams(location.search).get("camp")?.toUpperCase() ?? "";
  const [camp, setCode] = useState(() =>
    hasSession() &&
    (!invite || invite === localStorage.getItem(prefix + ":room"))
      ? (localStorage.getItem(prefix + ":room") ?? "")
      : "",
  );
  const [start, enter] = useState(!!invite || !!camp);
  const [signed, sign] = useState(hasSession);
  const [rooms, list] = useState<Summary[]>([]);
  const [v, set] = useState<View>();
  useEffect(() => {
    if (!v) audio.scene("landing");
  }, [!!v]);
  const [error, tell] = useState("");
  const [offline, connection] = useState(false);
  const [resync, setResync] = useState<string>();
  useEffect(() => {
    if (resync) setResync(undefined);
  }, [resync]);
  const disconnected = useRef(false);
  const seq = useRef(0);
  const last = useRef(0);
  const lease = useRef("");
  const scope = useRef(0);
  const editing = useRef(false);
  const leave = useCallback(() => {
    audio.stop();
    scope.current++;
    lease.current = "";
    setCode("");
    forgetRoomRoute();
    set(undefined);
    enter(true);
    disconnected.current = false;
    connection(false);
  }, []);
  const run: Run = useCallback(
    async (c: Command) => {
      if (
        ["end", "archive", "reopen"].includes(c.op) &&
        document.querySelector('[data-unsaved="yes"]')
      ) {
        tell("Tunggu sampai semua Catatan Diskusi tersimpan.");
        return;
      }
      const poll =
        c.op === "note" ||
        c.op === "react" ||
        c.op === "read" ||
        c.op === "ping" ||
        c.op === "begin";
      if (!poll && editing.current) {
        tell("Tunggu sampai penyimpanan selesai.");
        return;
      }
      if (!poll) {
        editing.current = true;
        tell("");
      }
      const serial = ++seq.current,
        screen = scope.current;
      try {
        const tab = !director && ["join","continueCamp","ping"].includes(c.op)
          ? (lease.current ||= crypto.randomUUID().replaceAll("-", "")) : undefined;
        const result = await call({
          connection: tab,
          code: camp,
          roomId: v?.id,
          version: v?.version,
          revision: v?.prep?.revision,
          ...c,
        });
        if (screen !== scope.current) return;
        if (c.op === "complete") audio.cue("achievement");
        if (c.op === "save" && result.revision)
          audio.cue(c.draft?.data.decline ? "confirm" : "save");
        if (c.op === "join") audio.cue("welcome");

        if (c.op === "end") audio.cue("confirm");
        if (result.view) {
          const next = result.view;
          if (serial > last.current || (v?.id === next.id && next.version > v.version)) {
            last.current = Math.max(last.current, serial);
            set((prev) => newest(prev,next));
            setCode(next.code);
            localStorage.setItem(prefix + ":room", next.code);
            if (disconnected.current) {
              setResync(next.id + ":" + next.stage);
              disconnected.current = false;
            }
            connection(false);
          }
        }
        if (result.rooms) list(result.rooms);
        if (c.op === "delete") list((await call({ op: "list" })).rooms ?? []);
        return result;
      } catch (e) {
        if (!poll) audio.cue("warning");
        const msg = e instanceof TypeError || (e as Error).name === "TimeoutError"
          ? "Koneksi terputus. Periksa hasil terakhir sebelum mencoba lagi."
          : (e as Error).message;
        if (screen !== scope.current) return;
        if (c.op === "react" && msg.startsWith("Terlalu banyak")) return;
        if (msg === "Sesi berakhir" || msg.startsWith("Sesi gagal")) {
          logout();
          sign(false);
          leave();
          tell(msg);
        } else if (
          poll &&
          (msg === "Akses Camp ditutup" || msg === "Camp tidak tersedia")
        ) {
          leave();
          tell(msg);
        } else if (poll && camp) {
          disconnected.current = true;
          connection(true);
        } else tell(msg);
      } finally {
        if (!poll) editing.current = false;
      }
    },
    [camp, v?.prep?.revision, v?.version, v?.id, leave],
  );
  useEffect(() => {
    if (director && signed && !camp) void run({ op: "list" });
  }, [signed, camp, run]);
  // Keep the heartbeat and subscription alive across public version changes.
  const latestRun = useRef(run);
  useEffect(() => {
    latestRun.current = run;
  }, [run]);
  const id = v?.id;
  const heartbeat = !!v && !v.owner && !v.archived && v.phase !== "ended";
  useEffect(() => {
    if (!camp) return;
    let waiting = false,
      dirty = false,
      closed = false;
    const refresh = async () => {
      if (closed) return;
      if (waiting) {
        dirty = true;
        return;
      }
      waiting = true;
      try {
        do {
          dirty = false;
          await latestRun.current({ op: "read" });
        } while (dirty && !closed);
      } finally {
        waiting = false;
      }
    };
    if (!id) void refresh();
    // Coalesce bursts without postponing reconciliation indefinitely.
    let tick: number | undefined;
    const unsub = id ? subscribe(id, () => {
      tick ??= window.setTimeout(() => {
        tick = undefined;
        void refresh();
      }, 80);
    }) : undefined;
    const sync = setInterval(
      refresh,
      local ? (v?.stage === 0 ? 550 : 1200) : 4500,
    );
    if (heartbeat && !lease.current) void latestRun.current({ op: "ping" });
    const beat = heartbeat
      ? setInterval(() => void latestRun.current({ op: "ping" }), 12000)
      : undefined;
    const reconnect = () => {
      if (heartbeat) void latestRun.current({ op: "ping" });
      void refresh();
    };
    const hide = () => {
      if (!heartbeat || !lease.current) return;
      void call({op:"leave",code:camp,roomId:id,connection:lease.current}).catch(() => {});
      lease.current = "";
    };
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) reconnect();
    };
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    window.addEventListener("online", reconnect);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      closed = true;
      unsub?.();
      clearTimeout(tick);
      clearInterval(sync);
      clearInterval(beat);
      window.removeEventListener("online", reconnect);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [camp, id, heartbeat, v?.stage]);
  if (!director && !start && !camp)
    return <Landing assets={assets} onStart={() => enter(true)} />;
  const scene = v ? stages[v.stage] : director ? "Camp Master" : "Join Camp";
  return (
    <GameScene
      scene={scene}
      sceneKey={v?.id}
      music={v?.config.music}
      sfx={v?.config.sfx}
      background={
        v
          ? backgrounds[v.stage]
          : director
            ? "late-environments-facilitator"
            : "navigation-join"
      }
    >
      {error && (
        <div role="alert">
          {error} <B onClick={() => tell("")}>Close</B>
        </div>
      )}
      {offline && <p role="status">Koneksi terputus. Mencoba kembali…</p>}
      {v ? (
        <Room
          key={v.id}
          recovering={resync === v.id + ":" + v.stage}
          v={v}
          run={run}
          leave={() => {
            if (!director && lease.current) {
              // Capture the room and lease before navigation tears down timers.
              void call({op:"leave",code:v.code,roomId:v.id,connection:lease.current})
                .catch(() => { /* Offline clients expire via heartbeat. */ });
            }
            history.replaceState(null, "", director ? "/facilitator" : "/");
            leave();
            if (!director) {
              enter(false);
              tell("");
            }
          }}
        />
      ) : camp ? (
        <GamePanel>
          Memuat Camp…<B onClick={leave}>Back</B>
        </GamePanel>
      ) : director ? (
        signed ? (
          <Camps
            rooms={rooms}
            run={run}
            exit={() => {
              logout();
              sign(false);
              list([]);
            }}
          />
        ) : (
          <Login
            done={() => {
              tell("");
              sign(true);
            }}
            error={tell}
          />
        )
      ) : (
        <Join
          initial={invite}
          run={run}
          back={() => {
            enter(false);
            tell("");
            history.replaceState(null, "", "/");
          }}
        />
      )}
    </GameScene>
  );
}
