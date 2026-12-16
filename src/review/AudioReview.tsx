import { usage } from "../game/audio/usage";
import { useEffect, useState, useRef } from "react";
import {
  scenes,
  assets,
  audio,
  mix,
  update,
  useAudio,
  type Scene,
} from "../game/audio/manager";
import { weather } from "../schemas/game";
import "../app/adventure.css";
export function AudioReview() {
  const [playing, set] = useState("Stopped"),
    [volume, level] = useState(0.3),
    [loop, repeat] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const prefs = useAudio();
  const stop = () => {
    clearTimeout(timer.current);
    audio.stop();
    set("Stopped");
  };
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      audio.stop();
    },
    [],
  );
  function play(scene: Scene, w = "", mode?: boolean) {
    clearTimeout(timer.current);
    audio.unlock();
    audio.scene(scene, w, mode);
    set(scene + " " + w + " · " + mix(scene, w).join(" + "));
  }
  function demo(scene: Scene, w = "", mode?: boolean) {
    stop();
    play(scene, w, mode);
  }
  return (
    <main className="audio-review">
      <header>
        <h1>Dino Camp · Audio</h1>
        <output aria-live="polite">{playing}</output>
        <button onClick={stop}>Stop All</button>
        <button onClick={() => update({ muted: !prefs.muted })}>
          {prefs.muted ? "Unmute" : "Mute"}
        </button>
      </header>
      <h2>Stage mix</h2>
      <p>
        Switch stages to crossfade. Settings below affect individual previews.
      </p>
      {[...scenes, "map", "ending", "published-journal"].map((s) => (
        <button
          key={s}
          onClick={() => {
            if (playing.includes(".ogg")) stop();
            play(s === "published-journal" ? "ending" : (s as Scene));
          }}
        >
          {s === "published-journal" ? "Persistent Campfire" : s}
        </button>
      ))}
      <button onClick={() => demo("the-last-campfire", "", false)}>
        Normal
      </button>
      <button
        onClick={() => {
          update({ discussionMode: true });
          demo("the-last-campfire", "", true);
        }}
      >
        Discussion Mode
      </button>
      <button
        onClick={() => {
          demo("ending");
          audio.cue("celebration");
        }}
      >
        End Adventure
      </button>
      <button
        onClick={() => {
          demo("lobby");
          timer.current = window.setTimeout(() => play("map"), 4200);
        }}
      >
        Crossfade · Lobby → Map
      </button>
      <h2>Weather</h2>
      {weather.map((w) => (
        <button key={w} onClick={() => play("dino-arrival", w)}>
          {w}
        </button>
      ))}
      <p>
        <label>
          Volume{" "}
          <input
            type="range"
            value={volume}
            min="0"
            max="1"
            step=".01"
            onChange={(e) => level(+e.target.value)}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={loop}
            onChange={(e) => repeat(e.target.checked)}
          />{" "}
          Loop next preview
        </label>
      </p>
      {["bgm", "ambient", "sfx"].map((category, i) => (
        <section key={category}>
          <h2>
            {["Background Music", "Environmental Ambience", "Sound Effects"][i]}
          </h2>
          {assets
            .filter((x) => x.category === category)
            .map((a) => {
              const id = category + "/" + a.id;
              return (
                <article key={id}>
                  <button
                    onClick={() => {
                      stop();
                      set(a.id + ".ogg · Loading");
                      audio.listen(id, loop, volume, (s) =>
                        set(a.id + ".ogg · " + s),
                      );
                    }}
                  >
                    Play {a.id}.ogg
                  </button>{" "}
                  {a.duration}s · {a.description} {usage[id]}
                </article>
              );
            })}
        </section>
      ))}
    </main>
  );
}
