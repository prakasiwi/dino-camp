import { useRef, useState } from "react";
import { titles } from "../schemas/journal";
import { GameButton as B, Art } from "../game/shared/scene";
import type { PlayProps } from "./Rooms";
export function EndAdventure({ run }: Pick<PlayProps, "run">) {
  const dialog = useRef<HTMLDialogElement>(null),
    [busy, set] = useState(false);
  return (
    <>
      <B className="danger" onClick={() => dialog.current?.showModal()}>
        End Adventure
      </B>
      <dialog className="end-prompt" ref={dialog} aria-labelledby="end-title">
        <Art id="facilitator-master" className="guide" />
        <h2 id="end-title">Akhiri Petualangan?</h2>
        <p>
          Seluruh peserta akan mengikuti animasi penutupan Dino Camp. Sesi
          retrospective akan selesai.
        </p>
        <B disabled={busy} onClick={() => dialog.current?.close()}>
          Kembali
        </B>
        <B
          className="danger"
          disabled={busy}
          onClick={async () => {
            set(true);
            dialog.current?.close();
            try {
              await run({ op: "end", confirm: true });
            } finally {
              set(false);
            }
          }}
        >
          End Adventure
        </B>
      </dialog>
    </>
  );
}
export function Presentation({ v, run, tab }: PlayProps & { tab: number }) {
  const visible = v.opened.includes(tab);
  return (
    <div className="live-controls">
      <strong>{titles[tab]}</strong>
      <span>{visible ? "Published" : "Hidden"}</span>
      <B
        className={visible ? "" : "green"}
        disabled={v.paused}
        onClick={() => run({ op: "tab", target: tab, shared: !visible })}
      >
        {visible ? "Hide Presentation" : "Show Presentation"}
      </B>
    </div>
  );
}
