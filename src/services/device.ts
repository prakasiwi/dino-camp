import { createContext, useContext } from "react";
import type { Command, Result } from "../schemas/game";
export interface Device {
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">;
  readOwn: (c: Command) => Promise<Result>;
}
export const DeviceContext = createContext<Device | null>(null);
export function useDevice() {
  return useContext(DeviceContext);
}
