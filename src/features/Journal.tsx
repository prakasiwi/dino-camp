import { audio } from "../game/audio/manager";
import { Hint } from "../components/ui/Hint";
import { WeatherScene } from "./WeatherScene";
import { ResponseCard } from "./JournalResults";
import { team, teamIds } from "../config/team-members";
import { useState, useEffect, useRef } from "react";

import {
  forms,
  validate,
  stages,
  weather,
  type Draft,
  type Template,
  type View,
} from "../schemas/game";
import {
  DinoCharacter,
  AnimatedProp,
  GameButton as B,
  StonePanel,
  Art,
} from "../game/shared/scene";
import { useDevice, type Device } from "../services/device";
import { secret, call } from "../services/session";
import type { PlayProps } from "./Rooms";
import {
  newDraft,
  changed,
  discard,
  canEdit,
  meaningfulEntries,
  type LocalEntry,
} from "./drafts";
import { River } from "./River";
import { CampSelect } from "../components/ui/camp-select";
import { volcanoIcons } from "../schemas/journal";
export { volcanoIcons };
export function shelf(v: View) {
  return "camp-journal:" + v.id + ":" + v.me;
}
function read(v: View, storage: Device["storage"]): LocalEntry[] {
  return meaningfulEntries(JSON.parse(storage.getItem(shelf(v)) || "[]"));
}
const key = (e: LocalEntry) => (e.draft ?? e.saved)!.token;
const prompts = [
  "",
  "Weather of Our Journey",
  "Let’s make our backpack lighter!",
  "The Unspoken Stories",
  "Discover Your Treasures",
  "Plant Your Knowledge",
  "Bring What Matters",
];
const objects = [
  "",
  "props-sun",
  "volcano-backpack",
  "cave-letter",
  "fossil-chest",
  "props-planted",
  "props-sprout",
];
const weatherArt = [
  "sunny",
  "partly-cloudy",
  "rainy",
  "stormy",
  "rainbow",
  "foggy",
];
function Inputs({
  form,
  d,
  update,
}: {
  form: Template;
  d: Draft;
  update: (d: Draft) => void;
}) {
  return (
    <>
      {form.fields.map((field) => {
        const { key: k, label, required } = field;
        const value = d.data[k] ?? "";
        const set = (s: string) =>
          update({ ...d, data: { ...d.data, [k]: s } });
        const title = label + (required ? " *" : " (opsional)");
        if (k === "weather")
          return (
            <fieldset key={k}>
              <legend>{title}</legend>
              <div className="selection">
                {weather.map((w, i) => (
                  <div className="hint-wrap" key={w}>
                    <B
                      aria-pressed={w === value}
                      onClick={() => {
                        set(w);
                        if (w === "Rainbow" && value !== w)
                          audio.cue("sparkle");
                      }}
                    >
                      <span className="weather-icon">
                        <Art id={"arrival-" + weatherArt[i]} />
                      </span>
                      {w}
                    </B>
                    <Hint name={w} />
                  </div>
                ))}
              </div>
            </fieldset>
          );
        if (k === "recipients")
          return (
            <fieldset key={k}>
              <legend>{title}</legend>
              {[{ id: "all", name: "Semua Orang" }, ...team].map((m) => (
                <label key={m.id} className="choice">
                  <input
                    type="checkbox"
                    checked={
                      m.id === "all"
                        ? teamIds.every((id) => value.split(",").includes(id))
                        : value.split(",").includes(m.id)
                    }
                    onChange={(e) =>
                      set(
                        (m.id === "all"
                          ? e.target.checked
                            ? teamIds
                            : []
                          : teamIds.filter((id) =>
                              id === m.id
                                ? e.target.checked
                                : value.split(",").includes(id),
                            )
                        ).join(","),
                      )
                    }
                  />
                  {m.name}
                </label>
              ))}
            </fieldset>
          );
        if (field.rating)
          return (
            <fieldset key={k}>
              <legend>{title}</legend>
              <div className="rating">
                {field.options!.map((x) => (
                  <label key={x}>
                    <input
                      type="radio"
                      name={k}
                      value={x}
                      checked={value === x}
                      onChange={() => set(x)}
                      required={required}
                    />
                    <span>{x}</span>
                  </label>
                ))}
              </div>
              {!required && value && <B onClick={() => set("")}>Clear</B>}
            </fieldset>
          );
        return (
          <label key={k}>
            {field.options?.length === 1 ? field.options[0] : title}
            {field.options?.length === 1 ? (
              <input
                type="checkbox"
                required={required}
                checked={value === field.options[0]}
                onChange={(e) => set(e.target.checked ? field.options![0] : "")}
              />
            ) : field.options ? (
              <CampSelect
                value={value}
                onValueChange={set}
                label={title}
                options={field.options}
              />
            ) : (
              <textarea
                rows={2}
                maxLength={2000}
                required={required}
                value={value}
                onChange={(e) => set(e.target.value)}
              />
            )}
          </label>
        );
      })}
    </>
  );
}
export const legacyCopy = (e: LocalEntry) =>
  !!e.source && !e.saved && e.draft?.kind === "Knowledge Seed";
function fresh(kind: string): Draft {
  return newDraft(kind, secret());
}
export function Journal({
  v,
  run,
  book,
  step,
  crossed,
}: {
  book: boolean;
  step?: import("./journeyState").Step;
  crossed?: () => void;
} & PlayProps) {
  const device = useDevice();
  const storage = device?.storage ?? localStorage;
  const me = v.members.find((x) => x.id === v.me)!;
  const [page, go] = useState(Math.min(6, v.stage));
  const [items, show] = useState(() => read(v, storage));
  const [focus, select] = useState(""),
    [message, tell] = useState(""),
    [busy, wait] = useState(false);
  const [effect, play] = useState("");

  useEffect(() => {
    let active = true;
    async function reconcile() {
      for (const entry of read(v, storage)) {
        if (!active) return;
        const previous = entry.saved ?? entry.draft;
        if (!previous || (!entry.saved && !entry.pending)) continue;
        try {
          const { own } = await (device?.readOwn ?? call)({
            op: "own",
            roomId: v.id,
            code: v.code,
            token: previous.token,
          });
          if (!active || !own || own.revision < previous.revision) continue;
          const latest = read(v, storage).find(
            (i) => key(i) === previous.token,
          );
          if (
            latest?.saved &&
            own.revision === latest.saved.revision &&
            !latest.saved.displayDino &&
            own.displayDino
          ) {
            replace(previous.token, {
              ...latest,
              saved: { ...latest.saved, displayDino: own.displayDino },
            });
            continue;
          }
          if (!latest || own.revision <= (latest.saved?.revision ?? 0))
            continue;
          const { deleted, ...saved } = own;
          const draft = latest.draft;
          const different =
            draft &&
            !deleted &&
            (draft.shared !== saved.shared ||
              Object.keys({ ...saved.data, ...draft.data }).some(
                (k) => (draft.data[k] ?? "") !== (saved.data[k] ?? ""),
              ));
          replace(previous.token, {
            saved: { ...saved, token: previous.token },
            deleted,
            source: latest.source,
            draft: different ? { ...draft, revision: own.revision } : undefined,
          });
        } catch {
          /* A draft without an acknowledged submission remains local. */
        }
      }
    }
    if (!v.locked) void reconcile();
    return () => {
      active = false;
    };
  }, [v.id, v.me, v.locked]);
  const stage = book ? page : v.stage;
  const [working, work] = useState<Draft>();
  const [confirming, ask] = useState(false);
  const chapter = useRef<HTMLElement>(null);
  useEffect(() => {
    const box = chapter.current?.closest(".stage-scroll");
    if (box) box.scrollTop = 0;
  }, [focus, stage]);

  const stored = items.find((i) => key(i) === focus);
  const current: LocalEntry | undefined =
    working?.token === focus ? { ...stored, draft: working } : stored;
  function choose(id: string) {
    work(undefined);
    select(id);
    ask(false);
  }
  function change(draft: Draft) {
    work(draft);
    replace(focus, changed(current ?? {}, draft));
  }
  const writable = canEdit(v, stage);
  const d = current?.draft ?? current?.saved;
  const spec = (e: LocalEntry) =>
    forms.find((f) => f.name === (e.draft ?? e.saved)!.kind)!;
  const list = items.filter(
    (e) => !e.deleted && spec(e).stage === stage && (book || !legacyCopy(e)),
  );
  const legacyRating =
    stage === 2
      ? items.find((x) => x.saved?.kind === "Workload & Support")?.saved?.token
      : undefined;
  const choice = d && forms.find((f) => f.name === d.kind);
  const mood = d ?? list.find((x) => x.saved)?.saved;
  const weatherValue = mood?.data.weather;
  useEffect(() => {
    if (!book && stage === 1) audio.scene("dino-arrival", weatherValue);
  }, [stage, book, weatherValue]);
  const w = stage === 1 ? weather.indexOf(weatherValue ?? "") : -1;
  function replace(id: string, item?: LocalEntry) {
    const old = read(v, storage),
      index = old.findIndex((x) => key(x) === id);
    if (index < 0) {
      if (item) old.push(item);
      else return;
    } else old.splice(index, 1, ...(item ? [item] : []));
    storage.setItem(shelf(v), JSON.stringify(old));
    show(old);
  }
  function open(template: Template) {
    tell("");
    play("");
    const prev = items.find(
      (e) =>
        spec(e) === template &&
        (template.single || (!e.saved && e.draft && !e.source)),
    );
    if (prev && !prev.deleted) return choose(key(prev));
    const draft = fresh(template.name);
    if (prev) {
      draft.token = key(prev);
      draft.revision = prev.saved!.revision;
    }
    work(draft);
    select(draft.token);
  }
  async function submit(remove = false, answer = d) {
    if (!answer || !choice || !current || busy) return;
    const d = answer;
    try {
      if (!remove) validate(choice, d.data, teamIds);
      wait(true);
      replace(focus, { ...(stored ?? current), pending: true });
      const response = await run({
        op: remove ? "withdraw" : "save",
        draft: d,
        legacyRating,
      });
      if (!response?.revision) return;
      const saved = {
        ...d,
        displayDino: response.displayDino,
        revision: response.revision,
      };
      replace(focus, {
        saved: remove ? { ...saved, data: {} } : saved,
        deleted: remove,
        source: current.source,
      });
      choose("");
      tell(remove ? "Jawaban dihapus." : "Tersimpan di My Journal.");
      play(remove ? "" : choice.name);
    } catch (error) {
      audio.cue("warning");
      tell((error as Error).message);
    } finally {
      wait(false);
    }
  }
  const animating = stage === 6 && !book && step === "crossing";
  const beforeWait =
    stage === 6 &&
    !book &&
    ["submitting", "crossing", "reward"].includes(step ?? "");
  const done = v.mine.includes(stage) || animating;
  useEffect(() => {
    if (animating)
      chapter.current
        ?.querySelector(".crossing")
        ?.scrollIntoView({ block: "center" });
  }, [animating]);
  const drafts = list.filter((e) => e.draft && !legacyCopy(e));
  const valid = drafts.every((e) => {
    try {
      validate(spec(e), e.draft!.data, teamIds);
      return true;
    } catch {
      return false;
    }
  });
  const activitySaved = list.some((e) => e.saved);
  const finishing = useRef(false);
  async function finish(mode: "ask" | "save" | "discard") {
    if (finishing.current || busy || !writable || book || stage !== v.stage)
      return;
    if (mode === "ask" && drafts.length) {
      ask(true);
      return;
    }
    finishing.current = true;
    wait(true);
    try {
      for (const e of drafts) {
        if (mode === "save") {
          const draft = e.draft!;
          replace(key(e), { ...e, pending: true });
          const result = await run({ op: "save", draft, legacyRating });
          if (!result?.revision) {
            ask(false);
            return;
          }
          const saved = {
            ...draft,
            displayDino: result.displayDino,
            revision: result.revision,
          };
          replace(key(e), { saved, source: e.source });
        }
      }
      const token = read(v, storage).find(
        (e) => !e.deleted && e.saved && spec(e).stage === stage,
      )?.saved?.token;
      const result = await run({ op: "complete", target: stage, token });
      if (result && mode === "discard")
        for (const e of drafts) replace(key(e), discard(e));
      ask(false);
    } finally {
      finishing.current = false;
      wait(false);
    }
  }

  return (
    <section ref={chapter} className={"chapter weather-" + w}>
      {book && (
        <nav>
          {stages.slice(1, Math.min(v.highest, 6) + 1).map((s, i) => (
            <B
              key={s}
              disabled={busy}
              aria-pressed={page === i + 1}
              onClick={() => {
                go(i + 1);
                choose("");
                tell("");
                play("");
              }}
            >
              {s}
            </B>
          ))}
        </nav>
      )}
      {!(stage === 1 && !choice && writable) && <h2>{prompts[stage]}</h2>}
      {stage === 6 ? (
        <River
          id={me.dino}
          finished={!book && done}
          animating={animating}
          crossed={crossed}
        />
      ) : stage === 1 && weatherValue ? (
        <WeatherScene
          value={weatherValue}
          dino={
            mood?.shared === false ? (mood.displayDino ?? "baby-dino") : me.dino
          }
        />
      ) : (
        <div className="event" key={effect + focus}>
          <div>
            <DinoCharacter
              id={me.dino}
              pose={
                effect
                  ? "happy"
                  : w === 2 || w === 3
                    ? "sad"
                    : w >= 0
                      ? "happy"
                      : ""
              }
              move={effect ? "cheer" : done ? "walk" : "idle"}
            />
          </div>
          <AnimatedProp
            id={
              stage === 1 && w >= 0
                ? "props-" +
                  ["sun", "cloud-sun", "rain", "lightning", "rainbow", "cloud"][
                    w
                  ]
                : stage === 4 && focus
                  ? "fossil-shovel"
                  : stage === 5 && effect
                    ? "props-watering-can"
                    : stage === 2 && effect
                      ? "facilitator-rock"
                      : stage === 3 && effect
                        ? "cave-letter"
                        : objects[stage]
            }
            action={
              stage === 4
                ? "dig"
                : stage === 5 && effect
                  ? "water"
                  : stage === 3 && effect
                    ? "fold"
                    : stage === 2 && effect
                      ? "drop"
                      : ""
            }
          />
          {stage === 5 &&
            list
              .filter((e) => e.saved)
              .map((e) => <AnimatedProp key={key(e)} id="props-sprout" />)}
        </div>
      )}
      <p role="status">{message}</p>
      {!writable && !beforeWait && (
        <p role="status" className="waiting">
          {v.locked
            ? "Read only · Perjalanan selesai."
            : done && !book
              ? "Finished · Terima kasih! Kita tunggu Camp Master."
              : "Read only · Camp Master dapat membuka kembali izin edit sebelum rekap."}
        </p>
      )}
      {writable &&
      choice &&
      d &&
      current &&
      choice.fields[0]?.key === "decline" ? (
        <section>
          <h3>{choice.name}</h3>
          <p>
            Kamu dapat menyelesaikan tahap ini tanpa membagikan cerita pribadi.
          </p>
          <B disabled={busy} onClick={() => choose("")}>
            Kembali
          </B>
          <B
            className="green"
            disabled={busy}
            onClick={() =>
              submit(false, {
                ...d,
                shared: false,
                data: { decline: choice.name },
              })
            }
          >
            Konfirmasi
          </B>
        </section>
      ) : writable && choice && d && current ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <fieldset disabled={busy}>
            {stage !== 1 && <h3>{choice.name}</h3>}
            {!d.shared && (
              <small>Hindari detail yang mengungkap identitas.</small>
            )}
            <Inputs form={choice} d={d} update={change} />
            {!choice.fields.every((f) => f.rating) ? (
              <fieldset className="visibility">
                {book && current.saved?.shared && (
                  <small>
                    Nama yang sudah dilihat Camp Master tidak dapat ditarik
                    kembali.
                  </small>
                )}
                <legend>Bagikan sebagai?</legend>
                <label className="choice">
                  <input
                    type="radio"
                    name="visibility"
                    checked={d.shared}
                    onChange={() => change({ ...d, shared: true })}
                  />
                  <Art id={me.dino} alt="" /> {me.name}
                </label>
                <label className="choice">
                  <input
                    type="radio"
                    name="visibility"
                    checked={!d.shared}
                    onChange={() => change({ ...d, shared: false })}
                  />
                  Anonymously
                </label>
              </fieldset>
            ) : (
              <p>Rating hanya ditampilkan sebagai agregat.</p>
            )}
            <B type="submit" className="green">
              Save
            </B>
            <B onClick={() => choose("")}>Back</B>
            {stored?.draft && (
              <B
                onClick={() => {
                  replace(focus, discard(current));
                  choose("");
                }}
              >
                Discard draft
              </B>
            )}
            {current.saved && !current.deleted && (
              <B
                onClick={() => {
                  if (confirm("Hapus jawaban ini?")) void submit(true);
                }}
              >
                Delete
              </B>
            )}
          </fieldset>
        </form>
      ) : (
        <>
          {writable && (
            <div
              className="topics"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = forms.find(
                  (f) =>
                    f.name !== "Workload & Support" &&
                    f.name === e.dataTransfer.getData("text/plain") &&
                    f.stage === stage,
                );
                if (f) open(f);
              }}
            >
              {forms
                .filter(
                  (f) => f.stage === stage && f.name !== "Workload & Support",
                )
                .map((f) => (
                  <div className="hint-wrap" key={f.name}>
                    <B
                      draggable={stage === 2}
                      onDragStart={(e) =>
                        e.dataTransfer.setData("text/plain", f.name)
                      }
                      onClick={() => open(f)}
                    >
                      {f.name === "Deadline" ? (
                        <span className="deadline-icon">
                          <Art id="volcano-deadline" />
                        </span>
                      ) : (
                        <Art id={stage === 2 ? volcanoIcons[f.name] : f.prop} />
                      )}
                      {f.name}
                    </B>
                    {stage !== 1 && <Hint name={f.name} />}
                  </div>
                ))}
            </div>
          )}
          {(book || !done) &&
            list.map((e) => (
              <div key={key(e)}>
                {legacyCopy(e) && (
                  <p>Draf salinan lama · Periksa sebelum berbagi.</p>
                )}
                {[e.saved, e.draft].map(
                  (item, index) =>
                    item && (
                      <ResponseCard
                        key={index}
                        kind={item.kind}
                        data={item.data}
                        members={v.members}
                        author={
                          item.data.decline
                            ? undefined
                            : item.shared
                              ? me.name
                              : "Anonymously"
                        }
                        dino={
                          item.shared
                            ? me.dino
                            : (item.displayDino ?? "baby-dino")
                        }
                        edit={
                          writable && (!e.draft || index === 1)
                            ? () => choose(key(e))
                            : undefined
                        }
                        status={
                          index ? "Draft" : writable ? undefined : "Read only"
                        }
                      />
                    ),
                )}
              </div>
            ))}
          {!book && writable && (
            <div className="finish">
              {!activitySaved && <p>Simpan satu aktivitas dahulu.</p>}

              <B
                className="green"
                disabled={busy || confirming || !activitySaved}
                onClick={() => finish("ask")}
              >
                Finish Stage
              </B>
              {confirming && drafts.length > 0 && (
                <StonePanel>
                  <h3>Ada draf yang belum disimpan</h3>
                  {valid && (
                    <B disabled={busy} onClick={() => finish("save")}>
                      Save and Finish
                    </B>
                  )}
                  <B
                    disabled={busy || !activitySaved}
                    onClick={() => finish("discard")}
                  >
                    Discard draft and Finish
                  </B>
                  <B disabled={busy} onClick={() => choose(key(drafts[0]))}>
                    Continue Editing
                  </B>
                </StonePanel>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
