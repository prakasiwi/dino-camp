import { motion, MotionConfig, useReducedMotion } from "motion/react";
import {
  useEffect,
  useState,
  type ReactNode,
  type ComponentProps,
} from "react";
import { Button } from "../../components/ui/button";
import { Controls as AudioController } from "../../components/game-ui/Controls";
import { adapt } from "../engine/quality";
import { useGame } from "../../stores/game";

type Picture = { id: string; path: string; review?: string; anchor?: number[] };
export const AssetRegistry = new Map<string, Picture>();
export function register(images: Picture[]) {
  for (const pic of images)
    if (pic.review !== "check-edge") AssetRegistry.set(pic.id, pic);
}
export function Art({
  id,
  alt = "",
  className = "",
}: {
  id: string;
  alt?: string;
  className?: string;
}) {
  const [broken, set] = useState("");
  const a = AssetRegistry.get(id);
  return !a || broken === id ? (
    <span role="alert">Gambar tidak tersedia ({id})</span>
  ) : (
    <img
      draggable={false}
      className={className}
      alt={alt}
      src={a.path}
      onError={() => set(id)}
    />
  );
}
type Children = { children: ReactNode };
export function useStill() {
  const reduced = useReducedMotion(),
    { pause, low, quality } = useGame();
  return !!reduced || pause || quality === "Low" || (quality === "Auto" && low);
}
export function ParallaxLayer({ children }: Children) {
  const still = useStill();
  return (
    <motion.div
      className="vista"
      animate={still ? { x: 0 } : { x: ["-0.5%", "0.5%", "-0.5%"] }}
      transition={still ? { duration: 0 } : { duration: 32, repeat: Infinity }}
    >
      {children}
    </motion.div>
  );
}
export function SceneBackground({ id }: { id: string }) {
  return (
    <ParallaxLayer>
      <Art id={id} />
    </ParallaxLayer>
  );
}
export function SceneTransition({ children }: Children) {
  const still = useStill();
  return (
    <motion.section
      className="scene-body"
      initial={still ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {children}
    </motion.section>
  );
}
export function GameScene({
  background,
  children,
  scene,
  sceneKey,
  music,
  sfx,
}: {
  background: string;
  scene: string;
  sceneKey?: string;
  music?: boolean;
  sfx?: boolean;
} & Children) {
  const reduced = useReducedMotion();
  const { pause, quality, set } = useGame();
  useEffect(() => {
    if (reduced || pause || quality !== "Auto") return;
    let count = 0,
      mark = performance.now(),
      frame: number;
    function measure(now: number) {
      count++;
      if (now - mark >= 3000) {
        if (!document.hidden)
          set({
            low: adapt((count * 1000) / (now - mark), useGame.getState().low),
          });
        mark = now;
        count = 0;
      }
      frame = requestAnimationFrame(measure);
    }
    frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [reduced, pause, quality, set]);
  return (
    <MotionConfig reducedMotion={useStill() ? "always" : "user"}>
      <main className="adventure" aria-label={scene}>
        <SceneBackground id={background} />
        <SceneTransition key={sceneKey ?? scene}>{children}</SceneTransition>
        <AudioController
          music={music}
          sfx={sfx}
          reduced={!!reduced}
          settings={AssetRegistry.get("settings")!.path}
          sound={AssetRegistry.get("sound")!.path}
        />
      </main>
    </MotionConfig>
  );
}
export function CharacterExpression(id: string, pose: string) {
  return (
    [id + "-" + pose, "expression-" + id + "-" + pose, id].find((key) =>
      AssetRegistry.has(key),
    ) ?? id
  );
}
export function CharacterAnimation(move: string) {
  if (move === "walk") return { x: [-8, 9, -8], y: [0, -4, 0, -4, 0] };
  if (move === "cheer") return { y: [0, -15, 0, -6, 0] };
  return { y: [0, -3, 0] };
}
export function DinoCharacter({
  id,
  pose = "",
  move = "idle",
  name = "",
}: {
  id: string;
  pose?: string;
  move?: string;
  name?: string;
}) {
  const still = useStill();
  return (
    <motion.span
      className="dino"
      data-move={move}
      animate={still ? { x: 0, y: 0 } : CharacterAnimation(move)}
      transition={
        still
          ? { duration: 0 }
          : {
              duration: move === "cheer" ? 0.8 : 4,
              repeat: move === "cheer" ? 0 : Infinity,
            }
      }
    >
      <Art id={CharacterExpression(id, pose)} alt={name} />
    </motion.span>
  );
}
export function AnimatedProp({
  id,
  action = "",
}: {
  id: string;
  action?: string;
}) {
  const still = useStill();
  return (
    <motion.span
      className="prop"
      initial={still ? false : { scale: 0.6 }}
      animate={
        still
          ? {}
          : action === "fold"
            ? { scale: [1, 0.4, 1], rotate: [0, 12, 0], y: [0, -28, 0] }
            : action === "drop"
              ? { scale: 1, y: [-32, 0, -6, 0], rotate: [-10, 8, 0] }
              : action === "cross"
                ? { scale: 1, x: [-40, 26, 0], y: [0, -15, 0] }
                : {
                    scale: 1,
                    y: action === "dig" ? [0, 12, -5, 9, 0] : [0, -8, 0],
                    rotate: action === "water" ? [0, -36, 0] : [0, 6, 0],
                  }
      }
    >
      <Art id={id} />
    </motion.span>
  );
}
export function GamePanel({ children }: Children) {
  return <section className="parchment">{children}</section>;
}
export function GameButton(props: ComponentProps<"button">) {
  return (
    <Button
      type="button"
      variant="gold"
      {...props}
      className={"game-btn " + (props.className ?? "")}
    />
  );
}
export function WoodenSign({ children }: Children) {
  return (
    <h1
      style={{
        backgroundImage:
          "url(" + AssetRegistry.get("facilitator-wood")?.path + ")",
      }}
    >
      {children}
    </h1>
  );
}
export function StonePanel({ children }: Children) {
  return <div className="stone">{children}</div>;
}
export function StageTimer({
  until,
  remaining,
  offset,
}: {
  until: number;
  remaining: number;
  offset: number;
}) {
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(id);
  }, []);
  const s = Math.max(
    0,
    Math.ceil((until ? until - now - offset : remaining) / 1000),
  );
  return (
    <strong role="timer">
      {Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}
    </strong>
  );
}
export const rewards = [
  "",
  "props-sun",
  "props-backpack",
  "props-purple",
  "fossil-shell",
  "props-seeds",
  "props-leave",
  "lobby-journal",
];
export function CollectibleReward({ stage }: { stage: number }) {
  return <AnimatedProp id={rewards[stage]} />;
}
