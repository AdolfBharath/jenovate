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
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const count = Math.min(16, Math.max(8, Math.floor(w / 95)));
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: 9 + Math.random() * 5,
      vy: 0.45 + Math.random() * 0.65,
      vx: (Math.random() - 0.5) * 0.28,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.012,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.3,
    }));

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize, { passive: true });

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.phase += 0.016;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.32;
        f.rot += f.vrot;
        if (f.y > h + 16) {
          f.y = -16;
          f.x = Math.random() * w;
        }
        if (f.x > w + 16) f.x = -16;
        if (f.x < -16) f.x = w + 16;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.font = `${Math.round(f.size)}px system-ui, sans-serif`;
        ctx.strokeStyle = `rgba(3, 115, 255, ${(f.alpha * 0.45).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.strokeText("❄", 0, 0);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha.toFixed(2)})`;
        ctx.fillText("❄", 0, 0);
        ctx.restore();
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
