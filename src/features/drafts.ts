import type { Draft, View } from "../schemas/game";
export type LocalEntry = {
  pending?: boolean;
  saved?: Draft;
  draft?: Draft;
  deleted?: boolean;
  source?: string;
};
export function newDraft(kind: string, token: string): Draft {
  return { kind, token, revision: 0, shared: true, data: {} };
}
export function discard(e: LocalEntry): LocalEntry | undefined {
  if (e.saved) return { saved: e.saved, source: e.source, deleted: e.deleted };
  if (e.draft?.revision)
    return { saved: { ...e.draft, data: {} }, deleted: true };
}
export function changed(e: LocalEntry, d: Draft): LocalEntry | undefined {
  const saved = e.saved;
  const keys = Object.keys({ ...saved?.data, ...d.data });
  if (
    !keys.some((k) => d.data[k]?.trim()) ||
    (saved &&
      d.shared === saved.shared &&
      keys.every(
        (k) => (d.data[k] ?? "").trim() === (saved.data[k] ?? "").trim(),
      ))
  )
    return discard(e);
  return { ...e, draft: d, deleted: false };
}
export function canEdit(v: View, n: number) {
  return (
    !v.archived &&
    !v.locked &&
    n > 0 &&
    n < 7 &&
    n === v.stage &&
    !v.mine.includes(n)
  );
}

// Older clients created records just by opening a form. Keep withdrawal revisions for later reuse.
export function meaningfulEntries(items: LocalEntry[]): LocalEntry[] {
  return items.flatMap((item) => {
    const clean =
      item.draft && !item.pending ? changed(item, item.draft) : item;
    return clean ? [clean] : [];
  });
}
