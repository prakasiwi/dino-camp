export interface Asset {
  id: string;
  width: number;
  height: number;
  path: string;
  category: string;
  position: number[];
  size: number[];
  anchor: number[];
  layer: number;
  animation: { type?: string; duration?: number; closedMs?: number };
}
export function position(a: Asset, w: number, h: number) {
  const [x, y] = a.position,
    [width, height] = a.size;
  const scale = Math.min(w / 1104, h / 960);
  const frame = (left: number, top: number, s: number) => ({
    left,
    top,
    width: width * s,
    height: height * s,
  });
  const centered = (cx: number, cy: number, desired: number) =>
    frame(
      cx - desired / 2,
      cy - (desired * height) / width / 2,
      desired / width,
    );
  if (a.layer < 40) {
    const s = Math.max((w + 22) / width, (h + 8) / height);
    return frame(
      Math.min(
        -11,
        Math.max(
          w - width * s + 11,
          Math.min((w - width * s) / 2, w * 0.87 - width * s * 0.76),
        ),
      ),
      (h - height * s) * 0.56,
      s,
    );
  }
  if (a.animation.type === "control") {
    const d = Math.max(44, Math.min(64, w * 0.038));
    return frame(w - 12 - (a.id === "settings" ? d : 2 * d + 8), 10, d / width);
  }
  const vertical = w / h < 1.05;
  if (vertical) {
    const logoWidth = Math.min(w * 0.74, h * 0.393);
    const logoY = Math.max(60, h * 0.105);
    if (a.id === "logo")
      return centered(w * 0.5, logoY + logoWidth * 0.356, logoWidth);
    if (a.id === "welcome")
      return centered(
        w * (w / h < 0.6 ? 0.445 : 0.55),
        logoY + logoWidth * 0.83,
        Math.min(w * 0.48, h * 0.235),
      );
    if (a.id === "start")
      return centered(w / 2, h * 0.915, Math.min(w * 0.64, h * 0.34));
    const s = Math.min(w / 1104, h / 1280);
    if (a.id === "ptero") return frame(w - 312 * s, h * 0.69 - 463 * s, s);
    const center = (x + width / 2) / 1092;
    const feet = h * 0.827 + (y + height - 872) * s;
    return frame(
      Math.max(1, Math.min(w - width * s - 1, w * center - (width * s) / 2)),
      feet - height * s,
      s,
    );
  }
  const spread = Math.min(0.1 * h, Math.max(0, (w - 1104 * scale) * 0.22));
  const delta: Record<string, number> = {
    brachio: -1,
    rex: -0.55,

    stego: 0.54,
    trico: 1,
    ptero: 1,
  };
  const dx = (delta[a.id] ?? 0) * spread;
  const baseX = w / 2 + (x - 546) * scale + dx;
  const baseY = (h - 960 * scale) * 0.5 + y * scale;
  if (a.id === "start" && height * scale < 44)
    return centered(w / 2, h - 28, (44 * width) / height);
  return frame(
    Math.max(1, Math.min(w - width * scale - 1, baseX)),
    baseY,
    scale,
  );
}
