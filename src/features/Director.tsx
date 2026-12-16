import { CampSelect } from "../components/ui/camp-select";
import { useRef } from "react";
import { EndAdventure } from "./Presentation";
import { useForm } from "react-hook-form";
import { Retro } from "./Retro";

import { useState } from "react";
import { Art, AssetRegistry } from "../game/shared/scene";
import "./workspace.css";
const areas = ["Game Control", "Retro Journal", "Reports & Export"];
import { GameButton as B } from "../game/shared/scene";
import { stages, tabs } from "../schemas/game";
import type { PlayProps } from "./Rooms";
import { download, markdown } from "./export";
export function Director({
  v,
  run,
  initialArea,
}: PlayProps & { initialArea?: number }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<{ announcement: string }>();
  const prompt = useRef<HTMLDialogElement>(null),
    [target, choose] = useState("1"),
    [duration, time] = useState("5");
  const [preview, show] = useState<Record<string, Record<string, string>[]>>();
  const [previewScope, scopeShown] = useState("");
  const [previewVersion, stamp] = useState<number>();
  const key = "journal-area:" + v.id;
  const [area, set] = useState(() =>
    Number(
      initialArea ??
        globalThis.sessionStorage?.getItem(key) ??
        (v.archived || v.phase === "ended" ? 2 : 0),
    ),
  );
  const invitation = location.origin + "/?camp=" + v.code;
  const active = !v.archived && v.phase !== "ended";
  const ctrl = (op: string, label: string, warning = "", target?: number) => (
    <B
      className={op === "next" ? "green" : op === "archive" ? "danger" : ""}
      key={op + label}
      onClick={() => {
        if (!warning || confirm(warning))
          void run({ op, target, confirm: !!warning });
      }}
    >
      {label}
    </B>
  );
  return (
    <div className="workspace">
      <nav aria-label="Camp Master">
        <Art id="facilitator-master" />
        <h2
          style={{
            backgroundImage:
              "url(" + AssetRegistry.get("facilitator-wood")?.path + ")",
          }}
        >
          Camp Master
        </h2>
        {areas.map((name, i) => (
          <B
            key={name}
            aria-pressed={area === i}
            onClick={() => {
              sessionStorage.setItem(key, String(i));
              show(undefined);
              set(i);
            }}
          >
            {name}
          </B>
        ))}
      </nav>
      <div className="desk">
        <header>
          {active && v.stage === 7 && <EndAdventure run={run} />}
          <div className="readouts">
            <strong>{v.config.name}</strong>
            <span>{v.code}</span>
            <span>{stages[v.stage]}</span>
            <span>{v.phase === "ended" ? "Completed" : v.phase}</span>
            {v.suspendedStage && (
              <span>Kembali ke {stages[v.suspendedStage]}</span>
            )}
            <span>
              {v.members.filter((m) => m.online).length}/{v.members.length}{" "}
              online
            </span>
          </div>
          {active && (
            <>
              {v.stage > 0 && v.stage < 7 && (
                <>
                  <p>
                    {v.done} / {v.members.length} Finished
                  </p>
                  <p>
                    {v.members.filter((m) => m.progress === "On Going").length}{" "}
                    On Going
                  </p>
                  {ctrl(
                    v.paused ? "resume" : "pause",
                    v.paused ? "Resume" : "Pause",
                  )}
                  {ctrl("extend", "Extend 2 min", "", 2)}
                </>
              )}
              {!v.paused &&
                v.stage < 7 &&
                ctrl(
                  "next",
                  v.suspendedStage
                    ? "Next Stage · Kembali ke " + stages[v.suspendedStage]
                    : v.stage
                      ? "Next Stage"
                      : "Start Adventure",
                  v.stage && v.done < v.members.length
                    ? `${v.done}/${v.members.length} selesai. Tutup tahap dan lanjutkan?`
                    : "",
                )}
            </>
          )}
        </header>
        <section className="work">
          <h2>{areas[area]}</h2>
          {area === 0 && !active && (
            <p>
              Session closed. Review materials in Retro Journal or Reports &
              Export.
            </p>
          )}{" "}
          {area === 0 && active && (
            <>
              <h3>Adventure · {v.stage}/7</h3>
              {(v.stage > 1 || v.suspendedStage) && (
                <>
                  <B
                    disabled={!!v.suspendedStage || v.canReopen === false}
                    onClick={() => {
                      choose("1");
                      prompt.current?.showModal();
                    }}
                  >
                    Reopen Stage
                  </B>
                  {v.suspendedStage && (
                    <p>Next Stage kembali ke {stages[v.suspendedStage]}.</p>
                  )}
                  <dialog
                    ref={prompt}
                    className="end-prompt"
                    aria-label="Reopen Stage"
                  >
                    <h2>Reopen Stage</h2>
                    <CampSelect
                      label="Tahap"
                      options={stages
                        .slice(1, v.stage)
                        .map((text, i) => ({ text, value: String(i + 1) }))}
                      value={target}
                      onValueChange={choose}
                    />
                    <p>
                      Semua peserta kembali ke {stages[Number(target)]}. Next
                      Stage melanjutkan {stages[v.stage]} dengan sisa waktu
                      semula.
                    </p>
                    <label>
                      Durasi (menit){" "}
                      <input
                        type="number"
                        min={1}
                        max={120}
                        value={duration}
                        onChange={(e) => time(e.target.value)}
                      />
                    </label>
                    <B onClick={() => prompt.current?.close()}>Kembali</B>
                    <B
                      className="green"
                      disabled={
                        !!v.suspendedStage ||
                        !Number.isInteger(+duration) ||
                        +duration < 1 ||
                        +duration > 120
                      }
                      onClick={async () => {
                        if (
                          await run({
                            op: "reopen",
                            target: +target,
                            value: duration,
                            confirm: true,
                          })
                        )
                          prompt.current?.close();
                      }}
                    >
                      Reopen Stage
                    </B>
                  </dialog>
                </>
              )}
              <p>{v.config.description}</p>
              <progress
                aria-label="Adventure progress"
                value={v.stage}
                max={7}
              />
              <div className="columns">
                <ul>
                  {v.members.map((m) => (
                    <li key={m.id}>
                      <Art id={m.dino} />
                      <strong>{m.name}</strong> ·{" "}
                      {m.online ? "Online" : "Offline"} ·{" "}
                      {m.ready
                        ? "Ready"
                        : v.stage
                          ? (m.progress ?? "At Campfire")
                          : "Not ready"}
                    </li>
                  ))}
                </ul>
                <details open>
                  <summary>Settings & invitation</summary>
                  <B onClick={() => navigator.clipboard.writeText(invitation)}>
                    Copy invitation link
                  </B>
                  <input
                    aria-label="Invite link"
                    readOnly
                    value={location.origin + "/?camp=" + v.code}
                    onFocus={(e) => e.target.select()}
                  />
                  {ctrl("joinAccess", v.open ? "Lock Join" : "Allow Join")}
                  <form
                    onSubmit={handleSubmit(async ({ announcement }) => {
                      if (await run({ op: "announce", value: announcement }))
                        reset();
                    })}
                  >
                    <label>
                      Announcement
                      <input
                        {...register("announcement", {
                          required: true,
                          validate: (t) => !!t.trim(),
                        })}
                        maxLength={300}
                        aria-invalid={!!errors.announcement}
                      />
                    </label>
                    {errors.announcement && (
                      <p role="alert">Enter a message before announcing.</p>
                    )}
                    <B disabled={isSubmitting} type="submit">
                      Announce
                    </B>
                  </form>
                </details>
              </div>
            </>
          )}
          <div hidden={area !== 1}>{v.prep && <Retro v={v} run={run} />}</div>
          {area === 2 && (
            <>
              {!active &&
                !!(v.opened.length || v.ending) &&
                ctrl(
                  "access",
                  v.access ? "Revoke recap access" : "Allow recap access",
                )}
              {!v.archived &&
                (v.stage !== 7 || !active) &&
                ctrl(
                  "archive",
                  "Archive",
                  "Arsipkan Camp dan tutup akses peserta?",
                )}
              <div className="report-cards">
                {["Journal", "Archive"].map((scope) => (
                  <article key={scope}>
                    <h3>
                      {scope === "Journal"
                        ? "Published Journal"
                        : "Facilitator Archive"}
                    </h3>
                    <p>
                      {scope === "Journal"
                        ? "Shareable · Ringkasan dan hasil yang dibagikan"
                        : "Private · Termasuk catatan pribadi. Jangan dibagikan."}
                    </p>
                    <B
                      disabled={
                        scope !== "Archive" && !(v.opened.length || v.ending)
                      }
                      key={scope}
                      onClick={async () => {
                        show(undefined);
                        if (
                          !confirm(
                            scope === "Archive"
                              ? "Preview confidential archive for internal use only?"
                              : "Include revealed personal stories?",
                          )
                        )
                          return;
                        const result = await run({
                          op: "export",
                          value: scope,
                          confirm: true,
                          refs: [
                            ...tabs,
                            "Discussion",
                            "Voting",
                            "Action Plan",
                          ],
                        });
                        scopeShown(scope);
                        stamp(v.version);
                        show(result?.report);
                      }}
                    >
                      Preview{" "}
                      {scope === "Journal"
                        ? "Published Journal"
                        : "Facilitator Archive"}
                    </B>
                  </article>
                ))}
              </div>
              {preview && previewVersion === v.version && (
                <>
                  <h3>
                    {previewScope === "Archive"
                      ? "Private · Facilitator Archive"
                      : "Shareable · Published Journal"}
                  </h3>
                  <pre
                    style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
                  >
                    {markdown(preview)}
                  </pre>
                  {["Markdown", "Excel", "PDF"].map((format) => (
                    <B
                      key={format}
                      onClick={async () => {
                        const latest = await run({
                          op: "export",
                          value: previewScope,
                          confirm: true,
                          refs: [
                            ...tabs,
                            "Discussion",
                            "Voting",
                            "Action Plan",
                          ],
                        });
                        if (!latest?.report) return;
                        if (
                          JSON.stringify(latest.report) !==
                          JSON.stringify(preview)
                        ) {
                          show(undefined);
                          alert(
                            "Hasil berubah. Periksa pratinjau terbaru dahulu.",
                          );
                          return;
                        }
                        download(format, latest.report);
                      }}
                    >
                      Export {format}
                    </B>
                  ))}
                </>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
