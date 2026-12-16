import { it, vi, expect } from "vitest";
it("runs actual Motion timelines on a synthetic 60 Hz frame clock and cancels interrupted playback", async () => {
  vi.useFakeTimers({
    toFake: ["performance", "Date", "setTimeout", "clearTimeout"],
  });
  vi.stubGlobal("HTMLElement", class {});
  vi.stubGlobal("SVGElement", class {});
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) =>
    setTimeout(() => cb(performance.now()), 16),
  );
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
  try {
    const { playPath } = await import("../../src/features/playPath");
    const map = vi.fn(),
      river = vi.fn(),
      cancelled = vi.fn();
    const walk = vi.fn(),
      cross = vi.fn();
    const cancel = playPath("bridge", 8, () => {}, cancelled);
    playPath("map", 7, walk, map);
    playPath("bridge", 8, cross, river);
    await vi.advanceTimersByTimeAsync(400);
    expect(walk.mock.calls.every(([t]) => t === 0)).toBe(true);
    cancel.stop();
    await vi.advanceTimersByTimeAsync(1350);
    expect(cross.mock.lastCall![0]).toBeCloseTo(3.5, 1);
    expect(walk.mock.lastCall![0]).toBeCloseTo(3, 1);
    await vi.advanceTimersByTimeAsync(1350);
    expect(map).toHaveBeenCalledOnce();
    expect(river).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(500);
    expect(river).toHaveBeenCalledOnce();
    expect(cross).toHaveBeenLastCalledWith(7);
    expect(cancelled).not.toHaveBeenCalled();
  } finally {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
