export const qualities = ["Auto", "High", "Medium", "Low"] as const;
export type Quality = (typeof qualities)[number];
export function adapt(fps: number, low: boolean) {
  return fps < 32 || (low && fps < 55);
}
