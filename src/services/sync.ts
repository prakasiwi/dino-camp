import type { View } from "../schemas/game";

// Request start order can differ from commit order. Do not expose the private
// aggregate revision (private writes also increment it) to sort public snapshots.
export function newest(prev: View | undefined, next: View) {
  if (!prev || prev.id !== next.id) return next;
  if (prev.version !== next.version) return prev.version > next.version ? prev : next;
  const prep = (prev.prep?.revision ?? 0) - (next.prep?.revision ?? 0);
  if (prep) return prep > 0 ? prev : next;
  return prev.now > next.now ? prev : next;
}
