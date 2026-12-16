import { useEffect, useLayoutEffect, useRef } from "react";
import { audio, scenes, update, useAudio } from "./manager";
import type { View } from "../../schemas/game";
export function useCampSound() {
  const muted = useAudio((s) => s.muted);
  return {
    on: !muted,
    toggle() {
      audio.unlock();
      update({ muted: !muted });
    },
  };
}
export function useInteractions() {
  useEffect(() => {
    const start = () => audio.unlock();
    const keyStart = (e: KeyboardEvent) => {
      if (!e.repeat && (e.key === "Enter" || e.key === " ")) start();
    };
    const clicked = (e: MouseEvent) => {
      const b = (e.target as Element).closest("button");
      if (!b || b.closest(".workspace") || b.classList.contains("hint")) return;
      audio.cue(b.matches("[role=option],[aria-pressed]") ? "select" : "click");
    };
    const modal = (e: Event) => {
      if (e.target instanceof HTMLDialogElement)
        audio.cue(e.target.open ? "modal-open" : "modal-close");
    };
    const invalid = () => audio.cue("warning");
    window.addEventListener("pointerdown", start, true);
    window.addEventListener("keydown", keyStart, true);
    document.addEventListener("click", clicked, true);
    document.addEventListener("toggle", modal, true);
    document.addEventListener("invalid", invalid, true);
    return () => {
      window.removeEventListener("pointerdown", start, true);
      window.removeEventListener("keydown", keyStart, true);
      document.removeEventListener("click", clicked, true);
      document.removeEventListener("toggle", modal, true);
      document.removeEventListener("invalid", invalid, true);
      audio.stop();
    };
  }, []);
}
export function useRoomAudio(v: View, map: boolean, step: string) {
  const previous = useRef<View>(v);
  useLayoutEffect(() => {
    if (v.stage !== 1 || map || v.owner || v.ending)
      audio.scene(
        v.ending || v.phase === "ended"
          ? "ending"
          : map
            ? "map"
            : scenes[v.stage],
      );
  }, [v.id, v.stage, map, v.phase, v.ending?.id]);
  useEffect(() => {
    const old = previous.current;
    previous.current = v;
    if (old.id !== v.id || old === v) return;
    const cue = (id: string, key: string | number = v.version) =>
      audio.cue(id, v.id + id + key);
    if (old.stage !== v.stage) {
      if (v.suspendedStage) cue("reopen");
      else if (old.suspendedStage) cue("return");
      else if (!old.stage) cue("start");
    }
    if (v.publicationEvent && old.publicationEvent !== v.publicationEvent)
      cue("page-turn", v.publicationEvent);
    if (v.members.length > old.members.length) cue("welcome");
    for (const m of v.members) {
      const before = old.members.find((x) => x.id === m.id);
      if (m.ready && !before?.ready) cue("ready");
      if (m.reaction && m.reactionId !== before?.reactionId)
        cue(m.reaction, m.reactionId!);
    }
    for (const n of v.notices ?? [])
      if (n.expires > v.now && !old.notices?.some((x) => x.id === n.id))
        cue("notification", n.id);
  }, [v]);
  useEffect(() => {
    if (!v.stage || !v.until || v.paused || v.phase === "ended") return;
    const timers = [30000, 0].map((ms) => {
      const delay = v.until - v.now - ms;
      if (delay > 0)
        return setTimeout(
          () =>
            audio.cue(
              ms ? "timer" : "timer-end",
              v.id + ":" + v.until + ":" + ms,
            ),
          delay,
        );
    });
    return () => timers.forEach((t) => clearTimeout(t));
  }, [v.id, v.until, v.paused, v.phase]);
  useEffect(() => {
    const id = (
      {
        map: "travel",
        arrived: "arrival",
        crossing: "footsteps",
        reward: "sparkle",
      } as Record<string, string>
    )[step];
    if (id) audio.cue(id);
    if (step === "entering") audio.cue("whoosh");
    if (step === "reward") audio.cue("water-splash");
  }, [step, v.stage]);
}
