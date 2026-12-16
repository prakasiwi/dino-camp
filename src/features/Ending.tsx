import { audio } from "../game/audio/manager";
import { useGame } from "../stores/game";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useMemo, useState, useId } from "react";
import { Art, useStill, AssetRegistry } from "../game/shared/scene";
import { SceneDino, useShortJourney } from "../game/characters/SceneDino";
import { appreciation, gathering, pages } from "../schemas/ending";
import type { PlayProps } from "./Rooms";
import "./ending.css";

function Fireworks({ low }: { low: boolean }) {
  const rays = low ? 8 : 18;
  return (
    <div className="fireworks" aria-hidden>
      {[13, 84, 36, 68].slice(0, low ? 2 : 4).map((left, i) => (
        <div
          key={left}
          style={{
            left: left + "%",
            top: (i % 2 ? 14 : 21) + "%",
            color: ["#ffe088", "#ffab8d", "#aefbe6", "#ffd878"][i],
          }}
        >
          {Array.from({ length: rays }, (_, j) => {
            const angle = (j * 2 * Math.PI) / rays;
            return (
              <i key={j} style={{ transform: "rotate(" + angle + "rad)" }}>
                <motion.b
                  animate={{
                    x: ["0vmin", "8vmin", "12vmin"],
                    opacity: [0, 1, 0],
                    scale: [0.6, 1, 0.35],
                  }}
                  transition={{
                    duration: 2.1,
                    delay: i * 0.94,
                    repeat: Infinity,
                    repeatDelay: 7.9,
                    ease: "easeOut",
                  }}
                />
              </i>
            );
          })}
        </div>
      ))}
    </div>
  );
}
export function Ending({ v, run }: PlayProps) {
  const medium = useGame((s) => s.quality === "Medium");
  const flameId = useId();
  const event = v.ending!,
    short = useShortJourney(),
    low = useStill();
  const [clock, set] = useState(() => v.now);
  const elapsed = Math.max(0, Math.max(clock, v.now) - event.start);
  const wishes = useMemo(
    () => pages(v.entries.filter((e) => e.kind === "My Wish for 2027")),
    [v.entries],
  );
  const persistent = v.phase === "ended";
  const cycle = (wishes.at(-1)?.to ?? gathering) - gathering + 10000;
  const moment = persistent
    ? gathering -
      10000 +
      (Math.max(0, elapsed - event.until + event.start) % cycle)
    : elapsed;
  const page = wishes.find((w) => moment >= w.from && moment < w.to);
  const final = !page && elapsed >= event.until - event.start - appreciation;
  const burst = Math.floor((elapsed - gathering) / 10000);
  useEffect(() => {
    const cue = (id: string, key = "") => audio.cue(id, event.id + id + key);
    if (!persistent && elapsed < 1300) cue("footsteps");
    if (!persistent && elapsed >= 4000 && elapsed < 4600) cue("celebration");
    if (!short && burst >= 0 && (elapsed - gathering) % 10000 < 350)
      cue("fireworks", String(burst));
    if (page && moment - page.from < 360)
      cue(
        "wish",
        String(page.from) +
          ":" +
          (persistent
            ? Math.floor((elapsed - event.until + event.start) / cycle)
            : "initial"),
      );
    if (
      !persistent &&
      final &&
      elapsed < event.until - event.start - appreciation + 400
    )
      cue("closing");
  }, [event.id, burst, elapsed, short, final, persistent, page?.from]);
  const stars = new Set(
    wishes.filter((w) => elapsed >= w.from).map((w) => w.id),
  );
  useEffect(() => {
    const offset = v.now - Date.now();
    const tick = setInterval(
      () => set((old) => Math.max(old, Date.now() + offset)),
      180,
    );
    return () => clearInterval(tick);
  }, [v.now]);
  useEffect(() => {
    if (persistent) return;
    const timer = setTimeout(
      () => void run({ op: "read" }),
      Math.max(250, event.until - v.now + 100),
    );
    return () => clearTimeout(timer);
  }, [event.until, run, v.now]);
  const [arriving] = useState(() => v.now - event.start < 1500);
  const fresh = !persistent && !short && arriving;
  return (
    <motion.section
      className="finale"
      aria-label="The Last Campfire"
      initial={fresh ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
    >
      {!short && !low && (
        <div className="forest-light" aria-hidden>
          <i />
          <i />
          <i />
          <i />
          {Array.from({ length: medium ? 7 : 14 }, (_, i) => (
            <b
              key={i}
              style={{
                left: ((i * 37) % 98) + "%",
                top: ((i * 17) % 67) + 5 + "%",
                animationDelay: -i * 0.7 + "s",
              }}
            />
          ))}
        </div>
      )}
      {elapsed >= gathering && !short && <Fireworks low={low || medium} />}
      <div className="night-sky" aria-live="polite" aria-atomic="true">
        <div className="starlight" aria-hidden>
          {[...stars].slice(-14).map((id) => (
            <Art key={id} id="props-star" />
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={final ? "thanks" : (page?.from ?? "gather")}
            className="wish-letter"
            initial={short ? false : { opacity: 0, y: 7 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: short ? 0 : 0.35 }}
          >
            {final ? (
              <>
                <h2>Thank You for the Adventure!</h2>
                <p>
                  Terima kasih telah menjadi bagian dari perjalanan QA 2026.
                </p>
                <strong>Our Little Journey, Our Next Adventure!</strong>
              </>
            ) : page ? (
              <>
                <strong>A Sky Full of Wishes</strong>
                <p>{page.text}</p>
                <b>{page.author}</b>
              </>
            ) : (
              <h2>
                {elapsed >= gathering
                  ? "Our Little Journey, Our Next Adventure!"
                  : "The Last Campfire"}
              </h2>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {/* Match the centered cover crop of the original 686 × 510 scene. Only flame pixels above the logs move. */}
      <svg
        className="fire-layer"
        viewBox="0 0 686 510"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <defs>
          <clipPath id={flameId}>
            <path d="M299 333 Q284 317 298 303 L305 308 Q293 283 313 270 Q310 285 319 288 Q316 279 327 273 Q323 251 345 240 Q337 251 351 265 Q365 272 358 294 Q378 281 371 275 Q388 284 382 304 Q397 318 378 334 L359 342 L339 326 L321 342 Z" />
          </clipPath>
        </defs>
        <g
          className="flame"
          clipPath={"url(#" + flameId + ")"}
          style={{ animationPlayState: short ? "paused" : "running" }}
        >
          <image
            href={AssetRegistry.get("late-environments-campfire")?.path}
            width="686"
            height="510"
          />
        </g>
      </svg>
      <motion.div
        className="hearth"
        aria-hidden
        animate={short ? {} : { opacity: [0.52, 0.95, 0.52] }}
        transition={{ duration: 2.4, repeat: Infinity }}
      >
        {!short &&
          Array.from({ length: low ? 3 : 9 }, (_, i) => (
            <motion.i
              style={{ left: "50%", top: "43%" }}
              key={i}
              animate={{
                y: [0, -85],
                x: [0, (i - 4) * 10],
                opacity: [0, 1, 0],
              }}
              transition={{ duration: 2.7, delay: i * 0.39, repeat: Infinity }}
            />
          ))}
      </motion.div>
      <div
        className="gathering"
        data-count={event.roster.length}
        data-crowd={event.roster.length > 8}
      >
        {[0, 1].map((side) => (
          <div className="bank" key={side}>
            {event.roster.map(
              ({ name, dino }, i) =>
                i % 2 === side && (
                  <motion.div
                    key={i}
                    className="camper"
                    initial={fresh ? { x: side ? 36 : -36, opacity: 0 } : false}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{
                      duration: fresh ? 1.55 : 0,
                      delay: fresh ? 0.55 + (i % 9) * 0.23 : 0,
                    }}
                  >
                    <motion.div
                      animate={
                        short || elapsed < gathering ? {} : { y: [0, -6, 0] }
                      }
                      transition={{
                        delay: (i % 6) * 0.36,
                        duration: 0.75,
                        repeat: Infinity,
                        repeatDelay: 4 + (i % 3),
                      }}
                    >
                      <SceneDino
                        id={dino}
                        scene="finale"
                        name={name}
                        pose={elapsed < gathering ? "sit" : "happy"}
                        direction={side ? -1 : 1}
                      />
                    </motion.div>
                  </motion.div>
                ),
            )}
          </div>
        ))}
      </div>
    </motion.section>
  );
}
