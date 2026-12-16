import { useCallback, useEffect, useReducer, useRef } from "react";
import type { PlayProps } from "./Rooms";
import { observe, present, trace, type Journey } from "./journeyState";
import { useShortJourney } from "../game/characters/SceneDino";
import { AssetRegistry } from "../game/shared/scene";

export function useJourney({ v, run }: PlayProps, skip: boolean) {
  const stage = v.stage,
    finished = v.mine.includes(stage),
    short = useShortJourney();
  const live = !skip && !v.owner && !v.archived && v.phase !== "ended";
  const [state, send] = useReducer(
    (s: Journey, e: Parameters<typeof present>[1] | Journey) =>
      "step" in e ? e : present(s, e),
    observe(undefined, stage, finished, live),
  );
  const next: Journey =
    live && state.stage !== stage && v.travelFrom === state.stage
      ? { stage, step: "map" }
      : observe(stage < state.stage ? undefined : state, stage, finished, live);
  if (next.stage !== state.stage || next.step !== state.step) send(next);
  const step = next.step;
  const previous = useRef(state);
  useEffect(() => {
    if (
      previous.current.stage !== stage &&
      previous.current.step === "crossing"
    )
      trace("Crossing cancelled for new stage", previous.current.stage);
    previous.current = next;
  }, [stage, next]);
  const pending = useRef(false);
  const bridgedRun: PlayProps["run"] = async (command) => {
    if (command.op !== "complete" || stage !== 6 || !live) return run(command);
    if (pending.current || step !== "active") return;
    pending.current = true;
    trace("Finish clicked", stage);
    send({ stage, type: "finish" });
    try {
      const result = await run(command);
      const ok = result?.view?.mine.includes(6);
      send({ stage, type: ok ? "confirmed" : "failed" });
      if (!ok) trace("Completion not acknowledged", stage);
      return result;
    } catch (error) {
      send({ stage, type: "failed" });
      throw error;
    } finally {
      pending.current = false;
    }
  };
  const crossed = useCallback(() => send({ stage, type: "crossed" }), [stage]);
  const arrived = useCallback(() => send({ stage, type: "arrived" }), [stage]);
  useEffect(() => {
    if (!live) return;
    trace("Authoritative stage changed", stage);
    if (step === "waiting") trace("Skip: restored completion", stage);
    if (step === "active" && stage > 0)
      trace("Skip travel: initial view or resync", stage);
    // Preload from the registry before the next progression.
    const ids = [
      "map-scene",
      ...(stage === 6
        ? [
            "late-environments-river",
            v.members.find((m) => m.id === v.me)?.dino,
          ]
        : []),
    ];
    for (const id of ids) {
      const path = id && AssetRegistry.get(id)?.path;
      if (path) {
        const img = new Image();
        img.src = path;
        void img.decode().catch(() => trace("Asset preload failed", stage));
      }
    }
  }, [stage, live]);
  useEffect(() => {
    if (!live) return;
    if (step === "crossing") trace("Completion confirmed", stage);
    if (step === "map" || step === "crossing")
      trace(
        short
          ? "Shortened: reduced motion or paused"
          : step + " animation started",
        stage,
      );
    if (step === "reward" || step === "arrived")
      trace("Animation completed", stage);
    const delays = {
      reward: [short ? 100 : 650, "rewarded"],
      arrived: [short ? 100 : 500, "enter"],
      entering: [short ? 100 : 500, "ready"],
      map: [short ? 120 : 3700, "arrived"],
      crossing: [short ? 160 : 4400, "crossed"],
    } as const;
    if (step === "active" || step === "waiting" || step === "submitting")
      return;
    const [ms, type] = delays[step];
    const timer = setTimeout(() => {
      if (!short && (step === "map" || step === "crossing"))
        trace("Animation timeout fallback", stage);
      send({ stage, type });
    }, ms);
    return () => clearTimeout(timer);
  }, [step, short, stage, live]);
  return { step, short, bridgedRun, crossed, arrived };
}
