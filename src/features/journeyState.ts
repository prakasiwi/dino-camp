// Only presentation. A stage stamp cancels callbacks from an older scene.
export type Step =
  | "active"
  | "submitting"
  | "crossing"
  | "reward"
  | "waiting"
  | "map"
  | "arrived"
  | "entering";
export type Journey = { stage: number; step: Step };
type Event = {
  stage: number;
  type:
    | "finish"
    | "confirmed"
    | "failed"
    | "crossed"
    | "rewarded"
    | "arrived"
    | "enter"
    | "ready";
};
export function observe(
  current: Journey | undefined,
  stage: number,
  finished: boolean,
  live: boolean,
): Journey {
  const restored: Journey = { stage, step: finished ? "waiting" : "active" };
  if (!current || !live) return restored;
  if (stage < current.stage) return current;
  if (stage > current.stage) {
    const advance =
      stage === current.stage + 1 && current.stage > 0 && stage <= 7;
    return advance && !finished ? { stage, step: "map" } : restored;
  }
  if (finished && stage === 6 && current.step === "submitting")
    return { stage, step: "crossing" };
  if (finished && current.step === "active") return restored;
  return current;
}
const transitions: Partial<Record<Step, Partial<Record<Event["type"], Step>>>> =
  {
    active: { finish: "submitting" },
    submitting: { confirmed: "crossing", failed: "active" },
    crossing: { crossed: "reward" },
    reward: { rewarded: "waiting" },
    map: { arrived: "arrived" },
    arrived: { enter: "entering" },
    entering: { ready: "active" },
  };
export function present(state: Journey, event: Event): Journey {
  if (event.stage !== state.stage) return state;
  const step = transitions[state.step]?.[event.type];
  return step ? { ...state, step } : state;
}
export function trace(event: string, stage: number) {
  if (import.meta.env.DEV) console.debug("[Dino journey]", stage, event);
}
