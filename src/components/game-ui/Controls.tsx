import "./settings.css";
import { useAudio, defaults, update } from "../../game/audio/manager";
import { CampSelect } from "../ui/camp-select";
import { useRef } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/button";
import { useCampSound } from "../../game/audio/useCampSound";
import { useGame } from "../../stores/game";
import { qualities } from "../../game/engine/quality";
export function Controls({
  reduced,
  sound,
  settings,
}: {
  reduced: boolean;
  sound: string;
  settings: string;
  music?: boolean;
  sfx?: boolean;
}) {
  const audio = useCampSound(),
    prefs = useAudio();
  const ref = useRef<HTMLDialogElement>(null);
  const { quality, pause, set } = useGame();
  return (
    <div className="controls flex gap-2">
      <Button aria-label="Sound" aria-pressed={audio.on} onClick={audio.toggle}>
        <img src={sound} alt="" />
      </Button>
      <Button
        aria-label="Settings"
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
      >
        <img src={settings} alt="" />
      </Button>
      <dialog
        className="camp-settings"
        ref={ref}
        aria-labelledby="settings-title"
      >
        <div className="flex items-center justify-between">
          <h2 id="settings-title">Settings</h2>
          <Button aria-label="Close" onClick={() => ref.current?.close()}>
            <X />
          </Button>
        </div>
        <section aria-labelledby="graphics-title">
          <h3 id="graphics-title">Graphics</h3>
          <CampSelect
            label="Graphics"
            value={quality}
            options={qualities}
            onValueChange={(value) =>
              set({ quality: qualities.find((q) => q === value)! })
            }
          />
          <label className="check-row">
            <input
              type="checkbox"
              checked={pause || reduced}
              disabled={reduced}
              onChange={(e) => set({ pause: e.target.checked })}
            />
            <span>Pause Motion</span>
          </label>
          {reduced && <p>Reduced motion aktif di perangkat ini.</p>}
        </section>
        <section aria-labelledby="audio-title">
          <h3 id="audio-title">Audio</h3>
          {(["master", "bgm", "ambient", "sfx"] as const).map((key, i) => {
            const value = Math.round(prefs[key] * 100);
            const title = [
              "Master Volume",
              "Background Music",
              "Environment Sound",
              "Sound Effects",
            ][i];
            return (
              <label className="volume-row" key={key}>
                <span>{title}</span>
                <span aria-hidden="true">{value}%</span>
                <input
                  aria-label={title}
                  aria-valuetext={value + "%"}
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={value}
                  style={{
                    backgroundImage:
                      "linear-gradient(to right,#48822b " +
                      value +
                      "%,#d6b07a " +
                      value +
                      "%)",
                  }}
                  onChange={(e) =>
                    update({ [key]: e.target.valueAsNumber / 100 })
                  }
                />
              </label>
            );
          })}
          <label className="check-row">
            <input
              type="checkbox"
              checked={prefs.discussionMode}
              onChange={(e) => update({ discussionMode: e.target.checked })}
            />
            <span>Turunkan suara saat diskusi Campfire</span>
          </label>
          <Button
            type="button"
            variant="gold"
            className="reset-mix"
            onClick={() => update(defaults)}
          >
            Reset Audio to Default
          </Button>
        </section>
      </dialog>
    </div>
  );
}
