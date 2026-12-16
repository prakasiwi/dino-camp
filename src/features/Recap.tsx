import { useState, useEffect } from "react";
import { titles } from "../schemas/journal";
import { Results, ResponseCard } from "./JournalResults";
import { AnimatedProp, GameButton as B } from "../game/shared/scene";
import type { PlayProps } from "./Rooms";
export function Recap({ v }: PlayProps) {
  const completed = v.phase === "ended";
  const published = [...v.opened];
  const key = "camp-journal:" + v.id + ":" + v.me;
  const [choice, set] = useState(() => {
    try {
      const [page, event] = JSON.parse(sessionStorage.getItem(key) ?? "[]");
      if (event === (v.publicationEvent ?? 0) && published.includes(page))
        return { page, event: v.publicationEvent };
    } catch {
      /* Storage can be disabled. */
    }
    return { page: v.tab, event: v.publicationEvent };
  });
  const tab =
    choice.event === v.publicationEvent && published.includes(choice.page)
      ? choice.page
      : v.tab;
  if (choice.event !== v.publicationEvent || choice.page !== tab)
    set({ page: tab, event: v.publicationEvent });
  useEffect(() => {
    try {
      sessionStorage.setItem(
        key,
        JSON.stringify([tab, v.publicationEvent ?? 0]),
      );
    } catch {
      /* Retain in memory. */
    }
  }, [key, tab, v.publicationEvent]);
  if (!completed && !published.length)
    return (
      <div className="arrival-wait">
        <AnimatedProp id="props-fire" />
        <p>
          Kita sudah sampai di akhir perjalanan. Tunggu Camp Master membuka
          hasil retro kita.
        </p>
      </div>
    );
  return (
    <>
      <h2>Our 2026 Journal</h2>
      {published.length > 0 && (
        <nav aria-label="Published stages">
          {published.map((i) => (
            <B
              key={i}
              aria-pressed={tab === i}
              onClick={() => set({ page: i, event: v.publicationEvent })}
            >
              {titles[i]}
            </B>
          ))}
        </nav>
      )}
      {tab !== undefined && tab >= 0 && tab < 6 ? (
        <Results v={v} tab={tab} />
      ) : (
        <p>Belum ada hasil yang ditampilkan.</p>
      )}
      {completed && v.entries.some((e) => e.kind === "My Wish for 2027") && (
        <section>
          <h2>A Sky Full of Wishes</h2>
          {v.entries
            .filter((e) => e.kind === "My Wish for 2027")
            .map((e) => (
              <ResponseCard
                key={e.id}
                kind={e.kind}
                author={e.author}
                data={e.data}
                dino={e.shared ? e.dino : undefined}
              />
            ))}
        </section>
      )}
    </>
  );
}
