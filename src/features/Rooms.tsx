import { LobbyDino } from "./LobbyDino";
import { Eye, EyeOff, CheckCircle2, Clock3 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import {
  GameButton as B,
  GamePanel,
  DinoCharacter,
  WoodenSign,
  Art,
  StonePanel,
} from "../game/shared/scene";
import {
  dinos,
  stages,
  type Recovery,
  type Summary,
  type Config,
  type Command,
  type Result,
  type View,
} from "../schemas/game";
import { login } from "../services/session";
export type Run = (command: Command) => Promise<Result | undefined>;
export interface PlayProps {
  v: View;
  run: Run;
}
export const dinoName = (id: string) =>
  id === "baby-dino" ? "Baby Dino" : id[0].toUpperCase() + id.slice(1);
export function Identity({ run, v }: { run: Run; v?: View }) {
  const me = v?.members.find((m) => m.id === v.me);
  const [dino, choose] = useState(me?.dino ?? "");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void run({
          op: v ? "identity" : "join",
          name: String(new FormData(e.currentTarget).get("name")),
          dino,
        });
      }}
    >
      <h2>Choose Your Dino!</h2>
      <p>Pilih teman perjalananmu selama di Dino Camp.</p>
      <div className="selection">
        {dinos.map((id) => (
          <B key={id} aria-pressed={dino === id} onClick={() => choose(id)}>
            <DinoCharacter id={id} move={dino === id ? "cheer" : "idle"} />
            {dinoName(id)}
          </B>
        ))}
      </div>
      <label>
        Nickname
        <input
          required
          name="name"
          defaultValue={me?.name}
          minLength={2}
          maxLength={20}
          autoComplete="off"
        />
      </label>
      <B disabled={!dino} className="green" type="submit">
        {v ? "Save" : "Join Camp"}
      </B>
    </form>
  );
}
export function WelcomeBack({ member, run, back }: {
  member: Recovery;
  run: Run;
  back: () => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <GamePanel>
      <WoodenSign>Welcome Back!</WoodenSign>
      <DinoCharacter id={member.dino} />
      <h2>{member.name}</h2>
      <p>{member.completed
        ? "Petualangan sudah selesai. Mari kembali ke api unggun."
        : "Petualanganmu belum selesai."}</p>
      <dl className="return-camp">
        <dt>Camp</dt><dd>{member.camp}</dd>
        <dt>Room Code</dt><dd>{member.code}</dd>
        <dt>Current Stage</dt><dd>{stages[member.stage]}</dd>
      </dl>
      <B className="green" disabled={busy} onClick={async () => {
        setBusy(true);
        try {
          await run({ op: "continueCamp", code: member.code, roomId: member.roomId });
        } finally {
          setBusy(false);
        }
      }}>Continue Adventure</B>
      <B disabled={busy} onClick={back}>Back to Landing Page</B>
    </GamePanel>
  );
}
export function Join({
  chooseFirst = false,
  run,
  initial,
  back,
}: {
  run: Run;
  chooseFirst?: boolean;
  initial: string;
  back: () => void;
}) {
  const [code, set] = useState(initial),
    [chosen, choose] = useState(chooseFirst);
  const [member, recover] = useState<Recovery>();
  const [checking, setChecking] = useState(false);
  if (member) return <WelcomeBack member={member} run={run} back={back} />;
  return (
    <GamePanel>
      {chosen ? (
        <Identity run={(cmd) => run({ ...cmd, code })} />
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (checking) return;
            setChecking(true);
            try {
              const result = await run({ op: "check", code });
              if (result?.recovery) recover(result.recovery);
              else if (result) choose(true);
            } finally {
              setChecking(false);
            }
          }}
        >
          <WoodenSign>Join Camp</WoodenSign>
          <DinoCharacter id="baby-dino" pose="hatch" />
          <label>
            Room code
            <input
              autoComplete="off"
              className="room-code"
              readOnly={checking}
              value={code}
              onChange={(e) => set(e.target.value.toUpperCase())}
              pattern="[A-Z0-9]{4}"
              maxLength={4}
              required
              placeholder="AB12"
            />
          </label>
          <B type="submit" className="green" disabled={checking}>
            Continue
          </B>
        </form>
      )}
      <B onClick={() => (chosen ? choose(false) : back())}>Back</B>
    </GamePanel>
  );
}
export function Login({
  authenticate = login,
  done,
  error,
}: {
  authenticate?: (email: string, password: string) => Promise<unknown>;
  done: () => void;
  error: (s: string) => void;
}) {
  const [visible, show] = useState(false);
  const [busy, pending] = useState(false);
  return (
    <GamePanel>
      <WoodenSign>Camp Master</WoodenSign>
      <Art id="facilitator-master" className="guide" />
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          pending(true);
          const f = new FormData(e.currentTarget);
          try {
            await authenticate(
              String(f.get("email")),
              String(f.get("password")),
            );
            done();
          } catch (err) {
            error((err as Error).message);
          } finally {
            pending(false);
          }
        }}
      >
        <label>
          Email
          <input type="email" name="email" autoComplete="username" required />
        </label>
        <label htmlFor="master-secret">Password</label>
        <div className="secret">
          <input
            id="master-secret"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => show(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
        <B type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</B>
      </form>
    </GamePanel>
  );
}
const defaults: Config = {
  name: "",
  description: "",
  edition: "QA Retro 2026",
  duration: 60,
  limit: 0,
  late: true,
  music: true,
  sfx: true,
};
export function Camps({
  rooms,
  run,
  exit,
}: {
  rooms: Summary[];
  run: Run;
  exit: () => void;
}) {
  const [draft, edit] = useState<Config>();
  function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    void run({
      op: "create",
      code: String(f.get("code")),
      config: {
        name: String(f.get("name")),
        edition: String(f.get("edition")),
        description: String(f.get("description")),
        duration: Number(f.get("duration")),
        limit: Number(f.get("limit")),
        late: f.has("late"),
        music: true,
        sfx: true,
      },
    });
  }
  return (
    <GamePanel>
      <WoodenSign>{draft ? "Create Camp" : "Your Camps"}</WoodenSign>
      {draft ? (
        <form onSubmit={create}>
          <label>
            Camp name
            <input required name="name" defaultValue={draft.name} />
          </label>
          <label>
            Edition
            <input name="edition" required defaultValue={draft.edition} />
          </label>
          <label>
            Room code
            <input
              name="code"
              placeholder="Otomatis"
              pattern="[A-Za-z0-9]{4}"
              maxLength={4}
            />
          </label>
          <label>
            Description
            <textarea name="description" defaultValue={draft.description} />
          </label>
          <label>
            Participant limit · 0 tanpa batas
            <input
              type="number"
              name="limit"
              min="0"
              defaultValue={draft.limit}
            />
          </label>
          <label>
            Duration (min)
            <input
              name="duration"
              type="number"
              min="1"
              max="1440"
              required
              defaultValue={draft.duration}
            />
          </label>
          {(["late"] as const).map((k, i) => (
            <label className="choice" key={k}>
              <input type="checkbox" name={k} defaultChecked={draft[k]} />
              {["Allow late join", "Music", "Sound effects"][i]}
            </label>
          ))}
          <B type="submit" className="green">
            Create Camp
          </B>
          <B onClick={() => edit(undefined)}>Cancel</B>
        </form>
      ) : (
        <>
          <B onClick={() => edit(defaults)}>Create Camp</B>
          <B onClick={exit}>Sign out</B>
          {rooms.map((r) => (
            <StonePanel key={r.id}>
              <h3>
                {r.config.name} · {r.code}
              </h3>
              <p>
                {r.archived
                  ? "Archive"
                  : r.phase === "ended"
                    ? "Completed"
                    : r.phase}{" "}
                · {r.config.edition}
              </p>
              <B onClick={() => run({ op: "read", code: r.code })}>Open</B>
              <B
                onClick={() =>
                  edit({ ...r.config, name: r.config.name + " copy" })
                }
              >
                Duplicate
              </B>
              <B
                onClick={() => {
                  if (
                    prompt("Ketik kode Camp untuk menghapus seluruh data.") ===
                    r.code
                  )
                    void run({
                      op: "delete",
                      confirm: true,
                      version: r.version,
                      code: r.code,
                    });
                }}
              >
                Delete
              </B>
            </StonePanel>
          ))}
        </>
      )}
    </GamePanel>
  );
}
export function Lobby({ v, run }: PlayProps) {
  const cooldown = useRef(0);
  const [editing, set] = useState(false);
  const me = v.members.find((m) => m.id === v.me);
  return (
    <>
      {editing ? (
        <Identity
          v={v}
          run={async (c) => {
            const result = await run(c);
            if (result) set(false);
            return result;
          }}
        />
      ) : (
        <>
          <h2>
            {v.config.name} · {v.code}
          </h2>
          <p>{v.config.description}</p>
          <div className="party">
            {v.members.map((m) => (
              <div key={m.id}>
                <LobbyDino m={m} />
                <strong>{m.name}</strong>
                <span className="presence">
                  {m.ready && m.online ? (
                    <CheckCircle2 size={15} aria-hidden />
                  ) : (
                    <Clock3 size={15} aria-hidden />
                  )}
                  {!m.online
                    ? "Offline"
                    : m.ready
                      ? "Ready to explore"
                      : "Getting ready"}
                </span>
              </div>
            ))}
          </div>
          {me && (
            <>
              <B onClick={() => set(true)}>Edit Dino</B>
              <B
                aria-pressed={me.ready}
                onClick={() =>
                  run({ op: "ready", value: me.ready ? "no" : "yes" })
                }
              >
                {me.ready ? "Ready!" : "I'm Ready"}
              </B>
              <div>
                {["wave", "laugh", "jump", "happy"].map((value) => (
                  <B
                    key={value}
                    onClick={() => {
                      if (Date.now() >= cooldown.current) {
                        cooldown.current = Date.now() + 400;
                        void run({ op: "react", value });
                      }
                    }}
                  >
                    {value[0].toUpperCase() + value.slice(1)}
                  </B>
                ))}
              </div>
              <p>Camp Master akan memulai perjalanan.</p>
            </>
          )}
        </>
      )}
    </>
  );
}
