import { useEffect, useState, useRef } from "react";
import { SceneDino, useShortJourney } from "../game/characters/SceneDino";
import { trace } from "./journeyState";
import { playPath } from "./playPath";
import { Art } from "../game/shared/scene";
// Foot anchors measured in the 540 x 395 inspection copy of late-environments-river.
export const crossing = [
  [68, 230],
  [120, 244],
  [180, 254],
  [231, 257],
  [290, 256],
  [357, 249],
  [411, 239],
  [479, 224],
];
export function bridgePoint(t: number) {
  const i = Math.min(Math.floor(t), crossing.length - 2),
    f = t - i;
  return crossing[i].map((n, axis) => n + (crossing[i + 1][axis] - n) * f);
}
export function River({
  id,
  finished,
  animating = false,
  crossed,
}: {
  id: string;
  finished: boolean;
  animating?: boolean;
  crossed?: () => void;
}) {
  const [failed, fail] = useState(false);
  const short = useShortJourney();
  const walker = useRef<HTMLDivElement>(null);
  const moving = animating && !short && !failed;
  const [x, y] = crossing[finished && !moving ? crossing.length - 1 : 0];
  useEffect(() => {
    const actor = walker.current;
    if (!actor || !animating) return;
    if (failed) {
      trace("Asset error: crossing shortened", 6);
      crossed?.();
      return;
    }
    if (short) return;
    const playback = playPath(
      "bridge",
      crossing.length,
      (t) => {
        const [left, top] = bridgePoint(t);
        actor.style.left = (left * 100) / 540 + "%";
        actor.style.top = (top * 100) / 395 + "%";
      },
      () => crossed?.(),
    );
    return () => playback.stop();
  }, [failed, animating, short, crossed]);
  return (
    <div className="crossing" onErrorCapture={() => fail(true)}>
      <Art id="late-environments-river" alt="Jembatan di atas sungai" />
      <div
        className="walker"
        ref={walker}
        style={{ left: (x * 100) / 540 + "%", top: (y * 100) / 395 + "%" }}
      >
        <SceneDino id={id} scene="river" walking={animating} direction={1} />
      </div>
      <div className="near-post">
        <Art id="late-environments-river" />
      </div>
    </div>
  );
}
