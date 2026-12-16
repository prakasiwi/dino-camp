import { animate } from "motion/react";
// Motion owns elapsed time. React polls do not recreate the playback.
export function playPath(
  kind: "map" | "bridge",
  points: number,
  frame: (cursor: number) => void,
  complete: () => void,
) {
  const map = kind === "map";
  return animate(0, points - 1, {
    duration: map ? 2.5 : 3.5,
    delay: map ? 0.5 : 0,
    ease: "linear",
    onUpdate: frame,
    onComplete: complete,
  });
}
