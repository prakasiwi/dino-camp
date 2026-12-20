import { useState, useEffect, useRef } from "react";
import { forms, type Discussion, type Entry, type View } from "../schemas/game";
import { titles } from "../schemas/journal";
import { GameButton as B } from "../game/shared/scene";

import type { PlayProps, Run } from "./Rooms";
import { Results } from "./JournalResults";
import { Presentation } from "./Presentation";

export const section = (e: Entry) => forms.find((f) => f.name === e.kind)!.tab;
export const changed = (v: View, n: number) =>
  !!v.prep?.reviews[n]?.changes.length;
const blank = { revision: 0, text: "", shared: false };
function Note({
  run,
  stage,
  note = blank,
}: {
  run: Run;
  stage: number;
  note?: Discussion;
}) {
  const [pending, set] = useState<Discussion>(),
    [failed, fail] = useState(false);
  const draft = pending ?? note;
  const latest = useRef(run),
    saving = useRef(false);
  useEffect(() => {
    latest.current = run;
  }, [run]);
  useEffect(() => {
    if (!pending) return;
    const guard = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", guard);
    const timer = setTimeout(async () => {
      if (failed || saving.current) return;
      saving.current = true;
      const result = await latest.current({
        op: "note",
        target: stage,
        revision: pending.revision,
        value: pending.text,
        shared: pending.shared,
      });
      saving.current = false;
      if (!result?.revision) fail(true);
      else
        set((current) =>
          current === pending
            ? undefined
            : current && { ...current, revision: result.revision! },
        );
    }, 500);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeunload", guard);
    };
  }, [pending, stage, failed]);
  return (
    <div className="note-box" data-unsaved={pending ? "yes" : undefined}>
      <label>
        Catatan Diskusi
        <textarea
          rows={3}
          maxLength={2000}
          value={draft.text}
          onChange={(e) => {
            fail(false);
            set({ ...draft, text: e.target.value });
          }}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={draft.shared}
          onChange={(e) => {
            fail(false);
            set({ ...draft, shared: e.target.checked });
          }}
        />
        Tampilkan kepada peserta
      </label>
      <small role="status">
        {failed ? "Save Failed" : pending ? "Saving…" : "Saved"} ·{" "}
        {draft.shared ? "Dibagikan setelah presentasi" : "Private"}
      </small>
      {failed &&
        (draft.revision === note.revision ? (
          <B onClick={() => fail(false)}>Retry</B>
        ) : (
          <>
            <p>Catatan berubah di perangkat lain. Versi tersimpan</p>
            <blockquote>{note.text}</blockquote>
            <B
              onClick={() => {
                if (confirm("Ganti catatan tersimpan dengan versi ini?")) {
                  set({ ...draft, revision: note.revision });
                  fail(false);
                }
              }}
            >
              Use my version
            </B>
            <B
              onClick={() => {
                if (confirm("Buang perubahan lokal?")) {
                  set(undefined);
                  fail(false);
                }
              }}
            >
              Load saved version
            </B>
          </>
        ))}
    </div>
  );
}

export function Retro({ v, run }: PlayProps) {
  const key = "retro-tab:" + v.id;
  const [tab, pick] = useState(() =>
    Math.min(
      5,
      Math.max(0, Number(globalThis.sessionStorage?.getItem(key) ?? v.tab)),
    ),
  );
  const stage = tab + 1,
    readOnly = v.archived || v.phase === "ended";
  function select(t: number) {
    sessionStorage.setItem(key, String(t));
    pick(t);
  }
  const change = (shared: boolean, id?: string, value?: string) =>
    run({
      op: "visibility",
      target: stage,
      id,
      value,
      shared,
      revision: v.prep?.revision,
    });
  return (
    <>
      {v.stage === 7 && !readOnly && <Presentation v={v} run={run} tab={tab} />}
      <div className="journal-tabs">
        {titles.slice(0, 6).map((title, i) => (
          <button
            key={title}
            disabled={i + 1 >= v.stage}
            aria-label={title}
            aria-pressed={i === tab}
            onClick={() => select(i)}
          >
            {title}
            {v.stage === 7 && v.opened.includes(i) && (
              <small aria-label="Published"> · Published</small>
            )}
          </button>
        ))}
      </div>
      {stage < v.stage ? (
        <div className="journal-grid">
          <div>
            {changed(v, stage) && (
              <small>Data berubah · Pilih kembali jawaban yang diedit.</small>
            )}
            {v.reopened?.includes(stage) && <p>Editing reopened</p>}
            {tab === 5 && (
              <p>Harapan yang dipilih akan ditampilkan pada End Adventure.</p>
            )}
            <Results
              v={v}
              tab={tab}
              controls={
                readOnly
                  ? undefined
                  : (e) => (
                      <label className="publication">
                        <input
                          type="checkbox"
                          checked={!!v.selected?.includes(e.id)}
                          onChange={(event) =>
                            change(event.target.checked, e.id)
                          }
                        />
                        {e.kind === "My Wish for 2027"
                          ? "Tampilkan saat penutupan"
                          : "Tampilkan kepada peserta"}
                      </label>
                    )
              }
              bulk={
                readOnly
                  ? undefined
                  : (name) => (
                      <div className="bulk" role="group" aria-label={name}>
                        <button onClick={() => change(true, undefined, name)}>
                          {name === "My Wish for 2027" ? "Tampilkan semua saat penutupan" : "Tampilkan semua"}
                        </button>
                        <button onClick={() => change(false, undefined, name)}>
                          {name === "My Wish for 2027" ? "Sembunyikan semua saat penutupan" : "Sembunyikan semua"}
                        </button>
                      </div>
                    )
              }
            />
          </div>
          <aside>
            {!readOnly ? (
              Array.from({ length: Math.min(6, v.stage - 1) }, (_, i) => (
                <div key={i} hidden={tab !== i}>
                  <Note stage={i + 1} run={run} note={v.notes?.[i + 1]} />
                </div>
              ))
            ) : (
              <p>{v.notes?.[stage]?.text}</p>
            )}
          </aside>
        </div>
      ) : (
        <p>Hasil tersedia setelah tahap ditutup.</p>
      )}
    </>
  );
}
