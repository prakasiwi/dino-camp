import { motion, useReducedMotion } from "motion/react";
import { useGame } from "../../stores/game";
import { Art, CharacterExpression, useStill } from "../shared/scene";
import { measurements } from "./measurements";

const species: Record<string, { left: boolean; mass: number; lift: number }> = {
  rex: { left: false, mass: 1, lift: 0 },
  brachio: { left: false, mass: 1, lift: 0 },
  "baby-dino": { left: false, mass: 0.96, lift: 0 },
  trico: { left: true, mass: 1, lift: 0 },
  stego: { left: true, mass: 1, lift: 0 },
  ptero: { left: true, mass: 0.98, lift: 0.21 },
};
const scenes = {
  map: 1,
  river: 0.86,
  lobby: 0.72,
  campfire: 0.72,
  finale: 0.86,
};
type Scene = keyof typeof scenes;
export function geometry(id: string, asset: string, scene: Scene) {
  const [w, h, l, top, r, b, area] = measurements[asset] ?? measurements[id];
  const { mass, lift, left } = species[id];
  // Target perceived mass, with a wingspan limit and a shared ground line.
  // At the fire, normalize by opaque pixels rather than limiting tall poses by canvas height.
  const scale =
    scene === "finale"
      ? Math.min(
          (id === "ptero" ? 1.07 : 1.03) / (r - l),
          0.98 / (b - top),
          scenes.finale * mass * Math.sqrt(0.5 / area),
        )
      : scenes[scene] *
        Math.min(
          id === "ptero" ? 1.32 / (r - l) : 1.12 / Math.max(w, h),
          mass * Math.sqrt(0.5 / area),
        );
  return {
    crown: top / h,
    center: (l + r) / (2 * w),
    width: w * scale,
    height: h * scale,
    x: 0.5 - ((l + r) * scale) / 2,
    y: 1 - b * scale - lift * scenes[scene],
    left,
  };
}
export function useShortJourney() {
  const reduced = useReducedMotion(),
    paused = useGame((s) => s.pause);
  return !!reduced || paused;
}
export function SceneDino({
  id,
  scene,
  pose = "",
  name = "",
  direction,
  walking = false,
  arrival = false,
}: {
  id: string;
  scene: Scene;
  pose?: string;
  name?: string;
  direction?: number;
  walking?: boolean;
  arrival?: boolean;
}) {
  const asset = CharacterExpression(id, pose),
    box = geometry(id, asset, scene);
  const short = useShortJourney(),
    still = useStill();
  const frozen = scene === "river" || scene === "map" ? short : still;
  const fly = id === "ptero",
    bounce = arrival || (!!pose && scene === "lobby");
  const flip = direction && direction < 0 !== box.left;
  const percent = (v: number) => 100 * v + "%";
  return (
    <span
      className={"scene-dino " + (scene === "finale" ? "finale-dino" : scene)}
      data-species={id}
      data-move={bounce ? "cheer" : walking ? "walk" : "idle"}
    >
      <span className="foot-shadow" />
      <motion.span
        className="dino-art"
        style={{
          width: percent(box.width),
          height: percent(box.height),
          left: percent(box.x),
          top: percent(box.y),
        }}
        animate={
          frozen
            ? { x: 0, y: 0 }
            : bounce
              ? { y: ["0%", "-10%", "0%"] }
              : {
                  x: scene === "lobby" ? ["-4%", "4%", "-4%"] : 0,
                  y: ["0%", fly ? "-7%" : walking ? "-4%" : "-1%", "0%"],
                }
        }
        transition={{
          duration: frozen
            ? 0
            : bounce
              ? 0.44
              : fly
                ? 1.2
                : walking && scene !== "lobby"
                  ? 0.32
                  : 3,
          repeat: frozen || bounce ? 0 : Infinity,
        }}
      >
        {scene === "finale" && (
          <b
            className="nameplate"
            style={{
              left: percent(flip ? 1 - box.center : box.center),
              bottom: "calc(" + percent(1 - box.crown) + " + 10px)",
            }}
          >
            {name}
          </b>
        )}
        <Art
          id={asset}
          alt={scene === "finale" ? "" : name}
          className={flip ? "face-back" : ""}
        />
      </motion.span>
    </span>
  );
}
