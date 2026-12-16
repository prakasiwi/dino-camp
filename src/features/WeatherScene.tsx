import { motion } from "motion/react";
import { Art, DinoCharacter } from "../game/shared/scene";
import { weather } from "../schemas/game";
import { useShortJourney } from "../game/characters/SceneDino";
import { useGame } from "../stores/game";
export function WeatherScene({
  value,
  dino,
  expression,
  small = false,
  intensity = 1,
  reduced = false,
  low = false,
}: {
  value: string;
  dino?: string;
  expression?: string;
  small?: boolean;
  intensity?: number;
  reduced?: boolean;
  low?: boolean;
}) {
  const index = weather.indexOf(value),
    still = useShortJourney() || reduced,
    simple = useGame((s) => s.quality === "Low" || s.low) || low;
  if (index < 0) return null;
  const wet = index === 2 || index === 3,
    fog = index === 5,
    bright = index === 0 || index === 4;
  const loop = { repeat: Infinity, duration: 8 };
  return (
    <div
      className={"forecast sky" + index + (small ? " compact" : "")}
      role="img"
      aria-label={value}
      key={value}
    >
      <Art id="early-environments-arrival" className="horizon" />
      <motion.div
        className="atmosphere"
        animate={
          still
            ? {}
            : {
                opacity: [0.45, 0.8, 0.45],
                backgroundPosition:
                  index === 0 ? ["0% 50%", "80% 50%", "0% 50%"] : "center",
              }
        }
        transition={loop}
      />
      <motion.div
        className="sky-art"
        initial={still ? false : { scale: index === 4 ? 0.7 : 0.95 }}
        animate={
          still
            ? { opacity: 1 }
            : {
                scale: 1,
                opacity: 1,
                y: [0, -5, 0],
                rotate: index === 0 ? [0, 15, 0] : 0,
              }
        }
        transition={
          still ? { duration: 0 } : { ...loop, scale: { duration: 0.65 } }
        }
      >
        <Art id={"arrival-" + value.toLowerCase().replaceAll(" ", "-")} />
      </motion.div>
      {!bright &&
        [0, 1].map((i) => (
          <motion.div
            key={i}
            className="cloudbank"
            style={{
              left: i * 48 + "%",
              top: (fog ? 36 + i * 23 : i * 10) + "%",
            }}
            animate={still ? {} : { x: ["-20%", "20%", "-20%"] }}
            transition={{ ...loop, duration: 12 + i * 4 }}
          >
            <Art id="props-cloud" />
          </motion.div>
        ))}
      {dino && (
        <div className="forecast-dino">
          <DinoCharacter
            id={dino}
            pose={
              expression ??
              ["happy", "calm", "sad", "tired", "excited", "surprised"][index]
            }
          />
        </div>
      )}
      {(wet || bright) &&
        Array.from({ length: simple ? 4 : 15 }, (_, i) => (
          <motion.i
            key={i}
            style={{
              left: ((i * 37) % 98) + "%",
              top: (still || bright ? (i * 29) % 83 : 0) + "%",
            }}
            animate={
              still
                ? {}
                : wet
                  ? { y: ["0cqh", "96cqh"], opacity: [0, intensity, 0] }
                  : { y: [0, -12, 0], opacity: [0, intensity, 0] }
            }
            transition={{
              repeat: Infinity,
              delay: i * 0.13,
              duration: wet ? 1.1 : 3,
            }}
          />
        ))}
    </div>
  );
}
