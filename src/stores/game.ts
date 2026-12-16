import { create } from "zustand";
import { type Quality } from "../game/engine/quality";
interface Preferences {
  quality: Quality;
  pause: boolean;
  low: boolean;
  set: (change: Partial<Omit<Preferences, "set">>) => void;
}
export const useGame = create<Preferences>((set) => ({
  quality: "Auto",
  pause: false,
  low: false,
  set,
}));
