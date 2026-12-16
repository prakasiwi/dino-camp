import {
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useGame } from "../../stores/game";
import { adapt } from "../engine/quality";
import { Button } from "../../components/ui/button";
import { Controls } from "../../components/game-ui/Controls";
import { position, type Asset } from "./layout";

import { Character } from "../characters/Character";
const labels: Record<string, string> = {
  logo: "Dino Camp — QA Retro 2026",
  welcome: "Our Little Journey, Our Next Adventure!",
};
const preference = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
function listenMotion(update: () => void) {
  preference?.addEventListener("change", update);
  return () => preference?.removeEventListener("change", update);
}
const still =
  import.meta.env.DEV &&
  new URLSearchParams(globalThis.location?.search).has("still");
type LayerProps = {
  asset: Asset;
  style: CSSProperties;
  quiet: boolean;
  simple: boolean;
  pointer: MotionValue<number>;
  reaction: number;
  celebrate: () => void;
  blink?: Asset;
};
function Layer({
  asset: a,
  style,
  quiet,
  simple,
  pointer,
  reaction,
  celebrate,
  blink,
}: LayerProps) {
  const dx = useTransform(pointer, [-1, 1], [7, -7]);
  if (a.category === "characters")
    return <Character asset={a} {...{ style, quiet, reaction, blink }} />;
  if (a.id === "background")
    return (
      <motion.div
        aria-hidden="true"
        className="piece"
        style={{ ...style, x: quiet || simple ? 0 : dx }}
      >
        <img src={a.path} alt="" />
        {!quiet && !simple && (
          <>
            <div className="flow water">
              <motion.img
                alt=""
                src={a.path}
                animate={{ y: ["-1%", "1.4%"], opacity: [0, 0.62, 0] }}
                transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
              />
            </div>
            <div className="flow cloud">
              <motion.img
                alt=""
                src={a.path}
                animate={{ x: [0, 12, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 22,
                  ease: "easeInOut",
                }}
              />
            </div>
            <div className="flow leaves">
              <motion.img
                alt=""
                src={a.path}
                animate={{ x: [0, 3, 0, -2, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 6,
                  ease: "easeInOut",
                }}
              />
            </div>
          </>
        )}
      </motion.div>
    );
  const img = <img draggable={false} src={a.path} alt={labels[a.id] ?? ""} />;
  if (a.id === "start")
    return (
      <Button asChild variant="gold">
        <motion.button
          aria-label="Start Adventure"
          className="piece start"
          style={style}
          whileHover={quiet ? {} : { scale: 1.03 }}
          whileTap={quiet ? {} : { scale: 0.975, y: 3 }}
          onClick={celebrate}
        >
          {img}
        </motion.button>
      </Button>
    );
  return (
    <motion.div
      className={"piece " + a.id}
      style={style}
      initial={quiet ? false : { opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: quiet ? 0 : 0.55 }}
    >
      {img}
    </motion.div>
  );
}
function viewport() {
  return {
    width: globalThis.innerWidth ?? 1092,
    height: globalThis.innerHeight ?? 960,
  };
}
export function Landing({
  assets,
  onStart,
}: {
  assets: Asset[];
  onStart?: () => void;
}) {
  const [{ width, height }, resize] = useState(viewport);
  const [reaction, react] = useState(0);
  const reduced = useSyncExternalStore(
    listenMotion,
    () => !!preference?.matches,
    () => true,
  );
  const { quality, pause, low, set } = useGame();
  const quiet = still || pause || reduced;
  const simple = quality === "Low" || (quality === "Auto" && low);
  const x = useMotionValue(0);
  const pointer = useSpring(x, { damping: 26, stiffness: 74 });

  useEffect(() => {
    const update = () => resize(viewport());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  useEffect(() => {
    if (quiet || quality !== "Auto") return;
    let frame = 0,
      last = performance.now(),
      count = 0;
    function sample(now: number) {
      count++;
      if (now - last >= 2500) {
        if (!document.hidden)
          set({
            low: adapt((count * 1000) / (now - last), useGame.getState().low),
          });
        count = 0;
        last = now;
      }
      frame = requestAnimationFrame(sample);
    }
    frame = requestAnimationFrame(sample);
    return () => cancelAnimationFrame(frame);
  }, [quiet, quality, set]);
  const blink = assets.find((a) => a.id === "rex-blink");
  return (
    <main
      aria-label="Dino Camp"
      data-motion={quiet ? "off" : "on"}
      onPointerMove={(e) => {
        if (!quiet && !simple && e.pointerType === "mouse")
          x.set((e.clientX / width) * 2 - 1);
      }}
      onPointerLeave={() => x.set(0)}
    >
      {assets
        .filter((a) => a.id !== "rex-blink" && a.animation.type !== "control")
        .map((a) => (
          <Layer
            key={a.id}
            asset={a}
            style={{
              ...position(a, width, height),
              zIndex: a.layer,
              transformOrigin: a.anchor.map((n) => n * 100 + "%").join(" "),
            }}
            pointer={pointer}
            simple={simple}
            quiet={quiet}
            reaction={reaction}
            celebrate={() => {
              if (!quiet) react((n) => n + 1);
              if (onStart && location.protocol !== "file:")
                window.setTimeout(onStart, quiet ? 0 : 500);
            }}
            blink={a.id === "rex" ? blink : undefined}
          />
        ))}
      <Controls
        sound={assets.find((a) => a.id === "sound")!.path}
        settings={assets.find((a) => a.id === "settings")!.path}
        reduced={reduced}
      />
    </main>
  );
}
