import type { ReactNode } from "react";
import { Pencil } from "lucide-react";
import { team } from "../config/team-members";
import {
  backgrounds,
  forms,
  weather,
  type Entry,
  type Member,
  type Values,
  type View,
} from "../schemas/game";
import {
  fields,
  groups,
  label,
  subtitles,
  titles,
  volcanoIcons,
  weatherIcon,
} from "../schemas/journal";
import { Art } from "../game/shared/scene";

export function Fields({
  kind,
  data,
  members,
}: {
  kind: string;
  data: Values;
  members?: Member[];
}) {
  const values = { ...data };
  if (members && values.recipients)
    values.recipients =
      values.recipients === "all"
        ? "Semua Orang"
        : [...team, ...members]
            .filter((m) => values.recipients.split(",").includes(m.id))
            .map((m) => m.name)
            .join(", ");
  return (
    <dl className="answers">
      {fields(kind, values).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
function icon(kind: string, mood?: string) {
  return mood && weather.includes(mood)
    ? weatherIcon(mood)
    : (volcanoIcons[kind] ??
        forms.find((f) => f.name === kind)?.prop ??
        "props-star");
}
export function ResponseCard({
  kind,
  data,
  author,
  dino,
  edit,
  status,
  members,
  children,
}: {
  kind: string;
  data: Values;
  author?: string;
  dino?: string;
  edit?: () => void;
  status?: string;
  members?: Member[];
  children?: ReactNode;
}) {
  return (
    <article
      className="response-card"
      aria-label={kind + (author ? " · " + author : "")}
    >
      <div className="response-heading">
        <Art id={icon(kind, data.weather)} />
        <div>
          <h3>{kind}</h3>
          {author && (
            <div className="byline">
              {dino && <Art id={dino} />}
              {author}
            </div>
          )}
        </div>
        {edit && (
          <button type="button" onClick={edit} aria-label={"Edit " + kind}>
            <Pencil size={19} />
          </button>
        )}
      </div>
      {!data.decline && <Fields kind={kind} data={data} members={members} />}
      {children}
      {status && <small>{status}</small>}
    </article>
  );
}

export function Results({
  v,
  tab,
  controls,
  bulk,
}: {
  v: View;
  tab: number;
  controls?: (e: Entry) => ReactNode;
  bulk?: (name: string) => ReactNode;
}) {
  const entries = v.owner
    ? (v.prep?.sources ?? [])
    : v.entries.filter((e) => e.kind !== "My Wish for 2027");
  const categories = groups(entries, tab),
    metrics = (v.owner ? (v.prep?.metrics ?? []) : v.metrics).filter(
      (m) => Number(m.tab) === tab,
    ),
    note = v.notes?.[tab + 1];
  const reserved = !v.owner && tab === 5 && v.wishesPending;
  const completedWishes = !v.owner && tab === 5 && v.phase === "ended" &&
    v.entries.some(e => e.kind === "My Wish for 2027");
  const wishesOnly = !v.owner && !v.opened.includes(tab);
  return (
    <section className="results" key={tab}>
      <div className="chapter-title">
        <Art id={backgrounds[tab + 1]} />
        <div>
          <h2>{titles[tab]}</h2>
          <p>{subtitles[tab]}</p>
        </div>
      </div>
      {tab === 2 && (
        <p>
          Dengarkan dengan empati. Jangan menebak penulis atau menilai cerita.
        </p>
      )}
      {tab === 4 && <Art className="guide" id="props-tree" />}
      {tab === 0 && (
        <div className="weather-counts">
          {weather.map((w) => (
            <div key={w}>
              <Art id={weatherIcon(w)} />
              <b>{w}</b>
              <span>{metrics.find((m) => m.label === w)?.n ?? 0} peserta</span>
            </div>
          ))}
        </div>
      )}
      {metrics
        .filter((m) => m.average)
        .map((m) => (
          <p key={m.label}>
            <b>{label(m.label) || m.label}</b> {m.average}/5 ({m.n})
          </p>
        ))}
      {!categories.length && !metrics.length && !reserved && !completedWishes && (
        <p>Belum ada hasil yang ditampilkan.</p>
      )}
      {categories.map(([name, items]) => (
        <details key={name} open={categories.length === 1 || wishesOnly}>
          <summary>
            <Art id={icon(items[0].kind, items[0].weather)} />
            {name} ({items.length})
          </summary>
          {tab !== 2 && bulk?.(name)}
          {items.map((e) => (
            <ResponseCard
              key={e.id}
              kind={e.kind}
              dino={e.dino}
              author={e.author}
              data={e.weather ? { ...e.data, weather: e.weather } : e.data}
            >
              {controls?.(e)}
            </ResponseCard>
          ))}
        </details>
      ))}
      {reserved && (
        <article className="response-card">
          <div className="response-heading">
            <Art id="props-star" />
            <div>
              <h3>My Wish for 2027</h3>
              <p>Harapan kita menanti di penghujung petualangan.</p>
              <strong>Akan dibuka saat End Adventure.</strong>
            </div>
          </div>
        </article>
      )}
      {!v.owner && note?.shared && note.text && (
        <article>
          <h3>Hasil Diskusi Bersama</h3>
          <p>{note.text}</p>
        </article>
      )}
    </section>
  );
}
