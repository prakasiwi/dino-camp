import { SceneDino } from "../game/characters/SceneDino";
import { trace } from "./journeyState";
import { useEffect, useRef, useMemo } from "react";
import { playPath } from "./playPath";
import { motion } from "motion/react";
import { Art, GameButton as B, CollectibleReward } from "../game/shared/scene";
import { stages, type View } from "../schemas/game";
import { Check, Lock, MapPin, BookOpen } from "lucide-react";
// Original labels and numbers stay in the island artwork. Positions below are in a 540 x 304 reference grid.
export const pins = [
  [193, 65],
  [363, 53],
  [77, 135],
  [329, 125],
  [51, 235],
  [234, 265],
  [410, 205],
];
export const trails = [
  [[288, 100]],
  [
    [288, 100],
    [300, 102],
    [318, 105],
    [329, 104],
  ],
  [
    [329, 104],
    [301, 102],
    [288, 107],
    [285, 125],
    [277, 141],
    [263, 145],
    [232, 139],
    [215, 146],
    [208, 155],
  ],
  [
    [208, 155],
    [215, 146],
    [232, 139],
    [258, 143],
    [270, 150],
    [282, 164],
    [294, 173],
  ],
  [
    [294, 173],
    [283, 166],
    [263, 177],
    [274, 186],
    [283, 201],
    [290, 229],
    [270, 241],
    [247, 242],
    [222, 241],
    [204, 234],
    [195, 235],
  ],
  [
    [195, 235],
    [204, 234],
    [224, 241],
    [247, 242],
    [266, 241],
  ],
  [
    [266, 241],
    [281, 234],
    [300, 224],
    [319, 224],
    [342, 225],
    [361, 230],
    [374, 229],
  ],
];
export const mapWidth = 38;
export function sampleRoute(stage: number, t: number) {
  const path = trails[stage - 1];
  if (path.length === 1)
    return { x: path[0][0], y: path[0][1], scale: 1, facing: 1 };
  const i = Math.min(Math.floor(t), path.length - 2),
    a = path[i],
    b = path[i + 1],
    f = t - i;
  // Leap between the two illustrated bridge decks. Retreat in perspective
  // through the narrow passage between the upper and middle labels.
  const hop =
    stage === 5 && t >= 3 && t <= 5
      ? Math.sin((Math.PI * (t - 3)) / 2)
      : stage === 3 && t >= 2 && t <= 4
        ? Math.sin((Math.PI * (t - 2)) / 2) * 0.46
        : 0;
  const scale =
    stage === 3 || stage === 4
      ? 1 - 0.4 * Math.min(1, t, path.length - 1 - t)
      : 1;
  return {
    x: a[0] + (b[0] - a[0]) * f,
    y: a[1] + (b[1] - a[1]) * f - 18 * hop,
    scale,
    facing: Math.sign(b[0] - a[0]),
  };
}
export function AdventureMap({
  v,
  back,
  travel,
  arrived,
  onArrive,
}: {
  v: View;
  back?: () => void;
  travel?: boolean;
  arrived?: boolean;
  onArrive?: () => void;
}) {
  const me = v.members.find((m) => m.id === v.me);
  const route = useMemo(() => {
    const from = travel ? v.travelFrom : undefined;
    if (!from || from === v.stage) return [v.stage];
    return Array.from({ length: Math.abs(from - v.stage) }, (_, i) =>
      from > v.stage ? from - i : from + i + 1,
    );
  }, [travel, v.travelFrom, v.stage]);
  const reverse = !!travel && (v.travelFrom ?? 0) > v.stage;
  const path = useMemo(
      () =>
        route.flatMap((n) =>
          reverse ? [...trails[n - 1]].reverse() : trails[n - 1],
        ),
      [route, reverse],
    ),
    end = path[path.length - 1];
  const frame = useRef<HTMLDivElement>(null),
    sprite = useRef<HTMLDivElement>(null);
  const moving = travel && !arrived && path.length > 1;
  const [x, y] = moving ? path[0] : end;
  const direction = end[0] < path[0][0] ? -1 : 1;
  useEffect(() => {
    const container = frame.current,
      actor = sprite.current;
    if (!container || !actor) return;
    let current = x;
    const center = () => {
      container.scrollLeft =
        (container.scrollWidth * current) / 540 - container.clientWidth / 2;
    };
    center();
    window.addEventListener("resize", center);
    let complete = false;
    if (!moving) actor.style.transform = "translate(-50%,-100%)";
    const animation = moving
      ? playPath(
          "map",
          path.length,
          (t) => {
            let u = t,
              n = route[0];
            for (const segment of route) {
              n = segment;
              if (u < trails[n - 1].length) break;
              u -= trails[n - 1].length;
            }
            const last = trails[n - 1].length - 1;
            const sample = sampleRoute(
              n,
              reverse ? Math.max(0, last - u) : Math.min(last, u),
            );
            const { x, y, scale } = sample,
              facing = sample.facing * (reverse ? -1 : 1);
            current = x;
            actor.style.left = (x * 100) / 540 + "%";
            actor.style.top = (y * 100) / 304 + "%";
            actor.style.transform =
              "translate(-50%,-100%) scale(" +
              scale * (facing || direction) * direction +
              "," +
              scale +
              ")";
            center();
          },
          () => {
            complete = true;
            onArrive?.();
          },
        )
      : undefined;
    return () => {
      window.removeEventListener("resize", center);
      animation?.stop();
      if (animation && !complete) trace("Map animation cancelled", v.stage);
    };
  }, [moving, path, direction, x, onArrive, v.stage]);
  return (
    <div className="journey" ref={frame}>
      <div className="island">
        <Art id="map-scene" alt="Our Adventure Map" />
        <div className="sky-patch" aria-hidden>
          <Art id="background" />
        </div>
        {pins.map(([x, y], i) => {
          const n = i + 1;
          const status =
            v.stage === n
              ? "Active"
              : v.reopened?.includes(n)
                ? "Journal open"
                : v.mine.includes(n)
                  ? "Finished"
                  : n > v.highest
                    ? "Locked"
                    : "Closed";
          const Icon =
            status === "Active"
              ? MapPin
              : status === "Finished"
                ? Check
                : status === "Journal open"
                  ? BookOpen
                  : Lock;
          return (
            <span
              key={n}
              role="img"
              className={"pin " + status.split(" ")[0]}
              title={stages[n] + " · " + status}
              aria-label={stages[n] + " · " + status}
              style={{
                left: (x / 540) * 100 + "%",
                top: (y / 304) * 100 + "%",
              }}
            >
              <Icon aria-hidden />
            </span>
          );
        })}
        {me && (
          <div
            ref={sprite}
            className="traveler"
            style={{
              width: (mapWidth / 540) * 100 + "%",
              left: (x / 540) * 100 + "%",
              top: (y / 304) * 100 + "%",
            }}
          >
            <SceneDino
              id={me.dino}
              scene="map"
              walking={!!moving}
              direction={direction}
              arrival={arrived}
            />
          </div>
        )}
      </div>
      {back && <B onClick={back}>Continue · {stages[v.stage]}</B>}
    </div>
  );
}
export function Travel({
  v,
  short,
  arrived,
  onArrive,
}: {
  v: View;
  short: boolean;
  arrived: boolean;
  onArrive: () => void;
}) {
  return (
    <motion.div
      className="travel"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: short ? 0.08 : 0.5 }}
      data-step={arrived ? "arrived" : "travel"}
      role="status"
      aria-label={"Menuju " + stages[v.stage]}
    >
      <AdventureMap
        v={v}
        travel={!short}
        arrived={arrived}
        onArrive={onArrive}
      />
    </motion.div>
  );
}
export function Rewards({ v }: { v: View }) {
  return (
    <div className="rewards">
      {(v.earned ?? v.mine).map((n) => (
        <CollectibleReward key={n} stage={n} />
      ))}
    </div>
  );
}
