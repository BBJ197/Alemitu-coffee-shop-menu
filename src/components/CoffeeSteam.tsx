import { useEffect, useRef } from "react";

// Smooth, repeating air currents. Interpolate one small noise grid so there
// are no random jumps between frames or per-frame texture allocations.
function makeNoise() {
  const grid = Float32Array.from(
    { length: 64 * 64 },
    () => Math.random() * 2 - 1,
  );
  const at = (x: number, y: number) => grid[(x & 63) + (y & 63) * 64];
  const smooth = (v: number) => v * v * (3 - 2 * v);

  return (x: number, y: number) => {
    const col = Math.floor(x);
    const row = Math.floor(y);
    const u = smooth(x - col);
    const v = smooth(y - row);
    const top = at(col, row) * (1 - u) + at(col + 1, row) * u;
    const bottom = at(col, row + 1) * (1 - u) + at(col + 1, row + 1) * u;
    return top * (1 - v) + bottom * v;
  };
}

function createPlume(ctx: CanvasRenderingContext2D) {
  const { width, height } = ctx.canvas;
  const frame = ctx.createImageData(width, height);
  const noise = makeNoise();
  for (let i = 0; i < frame.data.length; i += 4) {
    frame.data[i] = 255;
    frame.data[i + 1] = 245;
    frame.data[i + 2] = 230;
  }

  return (seconds: number) => {
    for (let row = 0; row < height; row++) {
      // Travel from the surface towards the top, thinning as the air cools.
      const rise = 1 - row / (height - 1);
      const flow = rise - seconds * 0.24;
      const fade = Math.min(1, rise * 12) * (1 - rise) ** 1.5;
      const drift = rise * (0.13 * noise(seconds * 0.4, flow * 4) - 0.08);
      const spread = 0.025 + rise * 0.24;

      for (let col = 0; col < width; col++) {
        const x = col / width - 0.5;
        // Larger eddies carry smaller folds upward at slightly different speeds.
        const curl = noise(x * 5 + seconds * 0.25, flow * 5);
        const fold = noise(x * 13 + curl, flow * 10 + seconds * 0.36);
        const wisp = noise(x * 28 + fold, flow * 18 + curl);
        const u = x - drift + spread * (curl + 0.48 * fold + 0.16 * wisp);
        const density = noise(20 + u * 16, flow * 3.1 + 0.4 * fold);
        const veil = Math.max(0, 1 - 13 * u * u);
        // A diffuse veil surrounds the fine streaks that catch the window light.
        const mist = (1 - Math.abs(density)) * (0.48 + 0.2 * fold);
        const light =
          0.13 + mist + 0.47 * Math.max(0, 1 - 3.4 * Math.abs(density));
        const edge = Math.min(1, (0.5 - Math.abs(x)) * 10);
        frame.data[(row * width + col) * 4 + 3] =
          96 * fade * edge * veil * veil * light * (1 + 0.26 * wisp);
      }
    }
    ctx.putImageData(frame, 0, 0);
  };
}

export default function CoffeeSteam() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !window.matchMedia) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const draw = createPlume(ctx);
    let visible = typeof IntersectionObserver === "undefined";
    let frameId = 0;
    let last = 0;

    function tick(now: number) {
      if (now - last >= 1000 / 30 - 1) {
        draw(now / 1000);
        last = now;
      }
      frameId = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frameId);
      if (visible && !document.hidden && !reduced.matches) {
        frameId = requestAnimationFrame(tick);
      }
    }

    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            sync();
          });
    observer?.observe(canvas);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      cancelAnimationFrame(frameId);
      observer?.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      width={152}
      height={160}
      aria-hidden="true"
      className="coffee-steam"
    />
  );
}
