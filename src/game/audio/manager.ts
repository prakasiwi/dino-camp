import { Howl, Howler } from "howler";
import pack from "../../../public/assets/audio/audio-manifest.json";
import { create } from "zustand";
export const defaults = { ...pack.defaults, muted: false };
type Prefs = typeof defaults;
type Channel = "bgm" | "ambient" | "sfx";
const key = "dino-audio-v1";
export function restore(input: unknown) {
  const p = { ...defaults };
  if (input && typeof input === "object")
    for (const k of Object.keys(p) as (keyof Prefs)[]) {
      const v = (input as Record<string, unknown>)[k];
      if (
        typeof v === typeof p[k] &&
        (typeof v === "boolean" || (typeof v === "number" && v >= 0 && v <= 1))
      )
        Object.assign(p, { [k]: v });
    }
  return p;
}
function initial() {
  try {
    return restore(JSON.parse(localStorage.getItem(key) ?? "{}"));
  } catch {
    return defaults;
  }
}
export const useAudio = create<Prefs>(() => initial());
export function update(change: Partial<Prefs>) {
  useAudio.setState(restore({ ...useAudio.getState(), ...change }));
  try {
    localStorage.setItem(key, JSON.stringify(useAudio.getState()));
  } catch {
    /* session only */
  }
}
export function gain(c: Channel, p: Prefs, discussion: boolean) {
  return p.muted
    ? 0
    : p.master *
        p[c] *
        (discussion && p.discussionMode ? pack.discussionMultipliers[c] : 1);
}
export const assets = pack.assets;
export type Scene = keyof typeof pack.stageMapping;
export const scenes: Scene[] = [
  "lobby",
  "dino-arrival",
  "volcano-valley",
  "whispering-cave",
  "fossil-hunt",
  "tree-of-wisdom",
  "crossing-the-river",
  "the-last-campfire",
];
export function mix(scene: Scene, weather = "") {
  const base = pack.stageMapping[scene];
  let layers = [...base.ambient];
  const w = weather
    .toLowerCase()
    .replaceAll(" ", "-") as keyof typeof pack.weatherMapping;
  if (scene === "dino-arrival" && Object.hasOwn(pack.weatherMapping, w))
    layers = [...pack.weatherMapping[w]];
  if (scene === "tree-of-wisdom") layers.push("forest", "birds");
  if (scene === "whispering-cave") layers.push("waterfall");
  return ["bgm/" + base.bgm, ...layers.map((a) => "ambient/" + a)];
}
type Voice = {
  sound: Howl;
  target: number;
  timer?: ReturnType<typeof setTimeout>;
};
export class AudioManager {
  private unlocked = false;
  private loops = new Map<string, Voice>();
  private shots = new Map<Howl, string>();
  private rainbowTimer?: ReturnType<typeof setTimeout>;
  private recent = new Map<string, number>();
  private events = new Set<string>();
  private wanted: string[] = [];
  private discuss = false;
  private warmed = new Set<string>();
  private warm() {
    if (typeof document === "undefined") return;
    const next = (
      {
        lobby: "exploration",
        exploration: "adventure",
        adventure: "reflection",
        reflection: "adventure",
        forest: "campfire",
      } as Record<string, string>
    )[this.wanted[0]?.slice(4)];
    for (const id of [
      "sfx/click",
      "sfx/select",
      ...(next ? ["bgm/" + next] : []),
      ...(this.wanted[0] === "bgm/campfire"
        ? ["sfx/celebration", "sfx/fireworks", "sfx/wish"]
        : []),
    ]) {
      if (this.warmed.has(id)) continue;
      this.warmed.add(id);
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.as = "audio";
      link.href =
        import.meta.env.BASE_URL +
        "assets/audio/" +
        id +
        (Howler.codecs("ogg") ? ".ogg" : ".wav");
      link.onload = link.onerror = () => link.remove();
      document.head.append(link);
    }
  }
  private sample?: Howl;
  private failures = new Set<string>();
  private create(id: string, loop: boolean, volume: number) {
    const a = assets.find((x) => x.category + "/" + x.id === id);
    if (!a || this.failures.has(id)) return;
    const url = import.meta.env.BASE_URL + a.path.slice(1);
    const sound = new Howl({
      src: [url, url.replace(".ogg", ".wav")],
      loop,
      volume,
      preload: true,
      onloaderror: () => {
        console.warn("Camp audio unavailable", id);
        this.failures.add(id);
        this.dispose(sound);
      },
      onplayerror: () => {
        this.dispose(sound);
        this.unlocked = false;
      },
    });
    return sound;
  }
  private dispose(sound: Howl) {
    for (const [id, v] of this.loops)
      if (v.sound === sound) {
        clearTimeout(v.timer);
        this.loops.delete(id);
      }
    this.shots.delete(sound);
    if (this.sample === sound) this.sample = undefined;
    sound.unload();
  }
  unlock() {
    if (this.unlocked && Howler.ctx?.state !== "suspended") return;
    this.unlocked = true;
    if (Howler.ctx?.state === "suspended")
      void Howler.ctx.resume().catch(() => {
        this.unlocked = false;
      });
    this.sync();
  }
  scene(
    scene: Scene,
    weather = "",
    discussion = scene === "the-last-campfire",
  ) {
    if (this.sample) this.dispose(this.sample);
    this.wanted = mix(scene, weather);
    clearTimeout(this.rainbowTimer);
    if (scene === "dino-arrival" && weather === "Rainbow") {
      this.rainbowTimer = setTimeout(() => {
        this.wanted = this.wanted.filter((x) => x !== "ambient/rain");
        this.sync();
      }, 2500);
    }
    this.discuss = discussion;
    this.sync();
  }
  sync() {
    if (!this.unlocked) return;
    const p = useAudio.getState();
    this.warm();
    Howler.mute(p.muted);
    if (p.muted) for (const shot of this.shots.keys()) this.dispose(shot);
    for (const sound of this.shots.keys())
      sound.volume(gain("sfx", p, this.discuss));
    for (const id of new Set([...this.wanted, ...this.loops.keys()])) {
      const c = id.startsWith("bgm/") ? "bgm" : "ambient";
      const active = this.wanted.includes(id);
      const level =
        gain(c, { ...p, muted: false }, this.discuss) /
        (c === "ambient" ? Math.sqrt(this.wanted.length - 1 || 1) : 1);
      const target = active ? level : 0;
      let voice = this.loops.get(id);
      const ms = c === "bgm" ? pack.crossfadeMs : 900;
      if (!voice) {
        const sound = this.create(id, true, 0);
        if (!sound) continue;
        voice = { sound, target };
        this.loops.set(id, voice);
        sound.once("play", () => {
          if (
            voice &&
            this.loops.get(id) === voice &&
            !voice.timer &&
            voice.target > 0
          )
            sound.fade(0, voice.target, ms);
        });
        sound.play();
        continue;
      }
      if (voice.target === target && active === !voice.timer) continue;
      clearTimeout(voice.timer);
      voice.timer = undefined;
      voice.target = target;
      const sound = voice.sound;
      if (sound.playing()) {
        const from = sound.volume();
        sound.volume(from);
        if (from !== target) sound.fade(from, target, active ? 700 : ms);
      }
      if (!active) voice.timer = setTimeout(() => this.dispose(sound), ms + 50);
    }
  }
  cue(id: string, event?: string) {
    if (id === "hover") return;
    if (event) {
      if (this.events.has(event)) return;
      this.events.add(event);
      if (this.events.size > 256)
        this.events.delete(this.events.values().next().value!);
    }
    const vol = gain("sfx", useAudio.getState(), this.discuss);
    const now = Date.now();
    if (
      !this.unlocked ||
      !vol ||
      this.shots.size >= 4 ||
      now - (this.recent.get(id) ?? 0) < 220
    )
      return;
    this.recent.set(id, now);
    const sound = this.create("sfx/" + id, false, vol);
    if (!sound) return;
    this.shots.set(sound, id);
    sound.once("end", () => this.dispose(sound));
    sound.play();
  }
  stop() {
    clearTimeout(this.rainbowTimer);
    for (const v of this.loops.values()) this.dispose(v.sound);
    for (const s of this.shots.keys()) this.dispose(s);
    if (this.sample) this.dispose(this.sample);
    this.wanted = [];
    this.discuss = false;
    this.recent.clear();
  }
  listen(
    id: string,
    loop: boolean,
    volume: number,
    state: (s: string) => void,
  ) {
    this.stop();
    this.unlock();
    const sound = this.create(id, loop, volume);
    if (!sound) {
      state("Unavailable");
      return;
    }
    this.sample = sound;
    sound.once("play", () => state("Playing"));
    sound.once("end", () => {
      if (!loop) {
        this.dispose(sound);
        state("Stopped");
      }
    });
    sound.once("loaderror", () => state("Unavailable"));
    sound.once("playerror", () => state("Blocked"));
    sound.play();
  }
}
export const audio = new AudioManager();
useAudio.subscribe(() => audio.sync());
