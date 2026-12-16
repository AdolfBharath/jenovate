import { useEffect, useRef } from "react";

export default function FestiveSnowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let raf = 0;
    let w, h, flakes;
    const palettes = [
      ["#ffffff", "#ffffffed", "#ffffff77", "#ffffff00"],
      ["#acdaff", "#8ec5faed", "#74aff577", "#94caff00"],
    ];
    const sprites = palettes.map(colors => [0.28, 0.48, 0.08].map(core => {
      const sprite = document.createElement("canvas");
      sprite.width = sprite.height = 48;
      const brush = sprite.getContext("2d");
      const glow = brush.createRadialGradient(24, 24, 0, 24, 24, 24);
      glow.addColorStop(0, colors[0]);
      glow.addColorStop(0.22 + core * 0.5, colors[1]);
      glow.addColorStop(0.68, colors[2]);
      glow.addColorStop(1, colors[3]);
      brush.fillStyle = glow;
      brush.fillRect(0, 0, 48, 48);
      return sprite;
    }));

    const onResize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(210, Math.max(48, Math.round(w * h / 6600)));
      flakes = Array.from({ length: count }, (_, index) => {
        const depth = Math.random() ** 2;
        return {
          x: Math.random() * w, y: Math.random() * h,
          radius: 1.6 + depth * (4 + Math.random() * 4),
          speed: 18 + depth * 58 + Math.random() * 14,
          phase: Math.random() * Math.PI * 2,
          sway: 0.6 + Math.random() * 1.3,
          opacity: 0.48 + Math.random() * 0.5,
          sprite: sprites[index % 2][depth < 0.3 ? 0 : depth < 0.82 ? 1 : 2],
        };
      });
    };
    onResize();
    window.addEventListener("resize", onResize, { passive: true });

    let last = performance.now();
    const tick = now => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const time = now / 1000;
      const wind = 0.14 + 0.27 * Math.sin(time * 0.54) + 0.12 * Math.sin(time * 1.27);
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        const flutter = time * f.sway + f.phase;
        f.y += dt * f.speed * (1 + 0.09 * Math.cos(flutter));
        f.x += dt * f.speed * (wind + 0.3 * Math.sin(flutter));
        if (f.y > h + 10) {
          f.y = -10;
          f.x = Math.random() * w;
        }
        if (f.x > w + 10) f.x = -10;
        if (f.x < -10) f.x = w + 10;
        const edge = Math.min(1, Math.abs(f.x / w - 0.5) * 2.6);
        ctx.globalAlpha = f.opacity * (0.12 + 0.88 * edge ** 2) * Math.min(1, f.y / 155 + 0.07);
        const r = f.radius;
        ctx.drawImage(f.sprite, f.x - r, f.y - r, 2 * r, 2 * r);
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
      aria-hidden="true"
    />
  );
}
