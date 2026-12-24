import { useEffect, useRef } from "react";

export default function FestiveSnowfall({ autoStopAfterMs = 0 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let raf = 0;
    let running = true;
    let startTime = performance.now();
    let w, h, flakes;

    const createFlake = (index, randomY = false) => {
      const depth = Math.random() ** 2;
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -10 - Math.random() * 60,
        radius: 0.9 + depth * (1.8 + Math.random() * 1.8),
        speed: 16 + depth * 42 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2,
        sway: 0.6 + Math.random() * 1.3,
        opacity: 0.48 + Math.random() * 0.38,
        color: index % 4 === 0 ? "rgba(106, 145, 193, 0.72)" : "rgba(255, 255, 255, 0.96)",
        active: true,
      };
    };

    const onResize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(240, Math.max(72, Math.round(w * h / 5400)));
      flakes = Array.from({ length: count }, (_, index) => createFlake(index, true));
    };
    onResize();
    window.addEventListener("resize", onResize, { passive: true });

    let last = performance.now();
    const tick = now => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const time = now / 1000;
      const stopSpawning = autoStopAfterMs > 0 && now - startTime >= autoStopAfterMs;
      const wind = 0.14 + 0.27 * Math.sin(time * 0.54) + 0.12 * Math.sin(time * 1.27);
      ctx.clearRect(0, 0, w, h);

      let activeCount = 0;
      for (const f of flakes) {
        if (!f.active) continue;
        const flutter = time * f.sway + f.phase;
        f.y += dt * f.speed * (1 + 0.09 * Math.cos(flutter));
        f.x += dt * f.speed * (wind + 0.3 * Math.sin(flutter));
        if (f.y > h + 10) {
          if (stopSpawning) {
            f.active = false;
            continue;
          }
          f.y = -10;
          f.x = Math.random() * w;
        }
        if (f.x > w + 10) f.x = -10;
        if (f.x < -10) f.x = w + 10;
        activeCount += 1;
        ctx.globalAlpha = f.opacity * Math.min(1, f.y / 80 + 0.18);
        const r = f.radius;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, r, r * (0.88 + 0.12 * Math.sin(flutter)), 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (stopSpawning && activeCount === 0) {
        running = false;
        raf = 0;
        return;
      }
      raf = window.requestAnimationFrame(tick);
    };

    const onRestart = () => {
      startTime = performance.now();
      last = startTime;
      flakes = flakes.map((_, index) => createFlake(index, false));
      if (!running) {
        running = true;
        raf = window.requestAnimationFrame(tick);
      }
    };

    if (autoStopAfterMs > 0) {
      window.addEventListener("wrapped:let-it-snow", onRestart);
    }

    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      if (autoStopAfterMs > 0) {
        window.removeEventListener("wrapped:let-it-snow", onRestart);
      }
    };
  }, [autoStopAfterMs]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
      aria-hidden="true"
    />
  );
}
