import { useState, useEffect, useRef, type ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Art } from "../game/shared/scene";
import { useShortJourney } from "../game/characters/SceneDino";
export function Notice({
  text,
  id,
  ms,
}: {
  text: string;
  id: string;
  ms: number;
}) {
  const still = useShortJourney();
  const [duration] = useState(Math.min(ms, 5000)),
    [hidden, hide] = useState(
      () => ms <= 0 || globalThis.sessionStorage?.getItem(id) === "dismissed",
    );
  useEffect(() => {
    if (hidden) return;
    const timer = setTimeout(() => hide(true), duration);
    return () => clearTimeout(timer);
  }, [duration, hidden]);
  return (
    <AnimatePresence>
      {!hidden && (
        <motion.aside
          className="camp-notice"
          initial={{ opacity: 0, x: still ? 0 : 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div animate={still ? {} : { rotate: [0, -8, 6, 0] }}>
            <Art id="facilitator-master" />
          </motion.div>
          <div role="status">
            <strong>Camp Master</strong>
            <div>{text}</div>
          </div>
          <button
            type="button"
            aria-label="Dismiss announcement"
            onClick={() => {
              hide(true);
              sessionStorage.setItem(id, "dismissed");
            }}
          >
            ×
          </button>
          <motion.span
            aria-hidden
            initial={{ scaleX: duration / 5000 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: duration / 1000, ease: "linear" }}
          />
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

// Keep the stack outside scrolling/animated stage content. Prefer the right gutter
// and move below or above focused controls when the viewport has no gutter.
export function Announcements({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const stack = ref.current!;
    function position() {
      if (!stack.childElementCount) return;
      const toolbar = document
        .querySelector(".toolbar")
        ?.getBoundingClientRect();
      const top = Math.max(76, (toolbar?.bottom ?? 0) + 8);
      const space = window.innerHeight - stack.offsetHeight - 10;
      const rect = stack.getBoundingClientRect();
      const occupied = Array.from(
        document.querySelectorAll(
          ".stage-scroll :is(textarea,input,.camp-select,.finish,.green),.toolbar",
        ),
      )
        .map((e) => e.getBoundingClientRect())
        .filter(
          (x) =>
            x.width &&
            x.right > rect.left &&
            x.left < rect.right &&
            x.bottom > top &&
            x.top < innerHeight,
        );
      const focus = document.activeElement?.getBoundingClientRect();
      const candidates = [
        top,
        ...occupied.map((x) => x.bottom + 6),
        space,
      ].filter((y) => y >= top && y <= space);
      const score = (y: number) =>
        [
          ...occupied,
          ...(focus?.width && focus.right > rect.left
            ? (Array(10).fill(focus) as DOMRect[])
            : []),
        ].reduce(
          (n, x) =>
            n +
            Math.max(
              0,
              Math.min(y + rect.height, x.bottom) - Math.max(y, x.top),
            ),
          0,
        );
      stack.style.top =
        (candidates.sort((a, b) => score(a) - score(b))[0] ?? top) + "px";
    }
    const observer = new ResizeObserver(position);
    observer.observe(stack);
    window.addEventListener("resize", position);
    document.addEventListener("focusin", position);
    document.addEventListener("scroll", position, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
      document.removeEventListener("focusin", position);
      document.removeEventListener("scroll", position, true);
    };
  }, []);
  return (
    <aside ref={ref} className="notices">
      {children}
    </aside>
  );
}
