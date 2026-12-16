import { useEffect, useState, type CSSProperties } from "react";
import { motion } from "motion/react";
import type { Asset } from "../scenes/layout";
const names: Record<string, string> = {
  rex: "Rex",
  brachio: "Brachio",
  "baby-dino": "Baby Dino",
  stego: "Stego",
  trico: "Trico",
  ptero: "Ptero",
};
export function Character({
  asset: a,
  style,
  quiet,
  reaction,
  blink,
}: {
  asset: Asset;
  style: CSSProperties;
  quiet: boolean;
  reaction: number;
  blink?: Asset;
}) {
  const [click, setClick] = useState(0);
  const [eyes, setEyes] = useState(false);
  const delay = (a.layer % 6) * 0.12;
  useEffect(() => {
    if (!blink || quiet) {
      setEyes(false);
      return;
    }
    let reopen: number;
    const blinkOnce = () => {
      setEyes(true);
      reopen = window.setTimeout(
        () => setEyes(false),
        blink.animation.closedMs,
      );
    };
    const repeat = window.setInterval(blinkOnce, 4160);
    return () => {
      clearInterval(repeat);
      clearTimeout(reopen);
    };
  }, [blink, quiet]);
  const [jump, setJump] = useState(false);
  useEffect(() => {
    if (quiet || (!click && !reaction)) {
      setJump(false);
      return;
    }
    setJump(true);
    const reset = window.setTimeout(() => setJump(false), 600);
    return () => clearTimeout(reset);
  }, [click, reaction, quiet]);
  const amount = a.animation.type === "glide" ? 7 : 2;
  return (
    <motion.button
      type="button"
      aria-label={names[a.id]}
      data-character={a.id}
      data-jump={jump}
      className={"piece actor " + a.id}
      style={style}
      initial={quiet ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: quiet ? 0 : 0.48,
        delay: quiet ? 0 : delay * 0.5,
      }}
      onClick={() => {
        if (!quiet) setClick((n) => n + 1);
      }}
    >
      <motion.span
        className="pose"
        animate={jump ? { y: [0, -14, 0, -3, 0] } : { y: 0 }}
        transition={{ duration: jump ? 0.49 : 0, ease: "easeOut" }}
      >
        <motion.span
          className="pose"
          animate={
            quiet
              ? { y: 0, scaleY: 1 }
              : { y: [0, -amount, 0], scaleY: [1, 1.006, 1] }
          }
          transition={
            quiet
              ? { duration: 0 }
              : {
                  duration: a.animation.duration,
                  delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
          }
        >
          <img draggable={false} src={a.path} alt="" />
          {blink && (
            <img
              alt=""
              src={blink.path}
              className="eyelid"
              data-closed={eyes}
              style={{
                left: (blink.position[0] / a.width) * 100 + "%",
                top: (blink.position[1] / a.height) * 100 + "%",
                width: (blink.width / a.width) * 100 + "%",
                height: (blink.height / a.height) * 100 + "%",
              }}
            />
          )}
        </motion.span>
      </motion.span>
    </motion.button>
  );
}
