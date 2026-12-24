import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

const CANVAS_HEIGHT = 136;
const STEP_PX = 4;
const SETTLE_DELAY_MS = 2000;
const FULL_SETTLE_MS = 13500;

function buildTargetProfile(cols) {
  const profile = new Float32Array(cols);
  for (let i = 0; i < cols; i += 1) {
    const t = i / Math.max(1, cols - 1);
    const edgeLift = Math.pow(Math.abs(t - 0.5) * 2, 1.8) * 44;
    const waveA = Math.sin(t * Math.PI * 5 + 0.4) * 9;
    const waveB = Math.cos(t * Math.PI * 11 + 1.2) * 4.5;
    const waveC = Math.sin(t * Math.PI * 23) * 2;
    profile[i] = Math.max(20, 38 + edgeLift + waveA + waveB + waveC);
  }
  return profile;
}

/**
 * Interactive bottom snowdrift exclusively for Wrapped 2026.
 * Adapts rim lighting / shadow to dark vs light chapters, lets users wipe
 * snow away with mouse or touch, and offers a "Let it snow again" reset.
 */
export default function WrappedSnowDrift({ active = true, isDarkChapter = true }) {
  const canvasRef = useRef(null);
  const resetFnRef = useRef(null);
  const isDarkRef = useRef(isDarkChapter);

  const [showHint, setShowHint] = useState(false);
  const [hasWiped, setHasWiped] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [isTouchPrimary, setIsTouchPrimary] = useState(() =>
    typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)")?.matches),
  );

  useEffect(() => {
    isDarkRef.current = isDarkChapter;
  }, [isDarkChapter]);

  useEffect(() => {
    const mq = window.matchMedia?.("(pointer: coarse)");
    if (!mq) return undefined;
    const sync = () => setIsTouchPrimary(mq.matches);
    sync();
    if (mq.addEventListener) {
      mq.addEventListener("change", sync);
      return () => mq.removeEventListener("change", sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  const handleReset = useCallback(() => {
    setShowReset(false);
    setHasWiped(false);
    if (resetFnRef.current) resetFnRef.current();
    window.dispatchEvent(new CustomEvent("wrapped:let-it-snow"));
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let width = window.innerWidth;
    let height = CANVAS_HEIGHT;
    let cols = Math.ceil(width / STEP_PX) + 1;
    let heights = new Float32Array(cols);
    let targetProfile = buildTargetProfile(cols);
    let puffs = [];
    let raf = 0;
    let lastPointer = null;
    let hintShown = false;
    let resetVisible = false;
    let wipedAmount = 0;
    let startTime = performance.now();

    const resize = () => {
      const nextWidth = window.innerWidth;
      const nextCols = Math.ceil(nextWidth / STEP_PX) + 1;
      const nextHeights = new Float32Array(nextCols);
      const nextTarget = buildTargetProfile(nextCols);
      const ratio = cols > 1 ? (cols - 1) / Math.max(1, nextCols - 1) : 1;
      for (let i = 0; i < nextCols; i += 1) {
        const oldIdx = Math.min(cols - 1, Math.round(i * ratio));
        nextHeights[i] = heights[oldIdx] || 0;
      }
      width = nextWidth;
      cols = nextCols;
      heights = nextHeights;
      targetProfile = nextTarget;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    if (reducedMotion) {
      for (let i = 0; i < cols; i += 1) {
        heights[i] = targetProfile[i] * 0.85;
      }
      hintShown = true;
      setShowHint(true);
    }

    resetFnRef.current = () => {
      puffs = [];
      wipedAmount = 0;
      resetVisible = false;
      startTime = performance.now() - SETTLE_DELAY_MS;
      if (reducedMotion) {
        for (let i = 0; i < cols; i += 1) {
          heights[i] = targetProfile[i] * 0.85;
        }
      } else {
        // Gently seed a thin dusting that swells back up smoothly
        for (let i = 0; i < cols; i += 1) {
          heights[i] = Math.min(heights[i], 4);
        }
      }
    };

    const wipeAt = (clientX, clientY) => {
      const localY = clientY - (window.innerHeight - height);
      if (localY < -36 || localY > height + 32) {
        lastPointer = null;
        return;
      }

      const prevX = lastPointer ? lastPointer.x : clientX;
      const prevY = lastPointer ? lastPointer.y : localY;
      const dx = clientX - prevX;
      const dy = localY - prevY;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.min(10, Math.ceil(dist / 10)));
      const brushRadius = Math.min(58, Math.max(36, 36 + dist * 0.45));

      let removedAny = 0;

      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const px = prevX + dx * t;
        const py = prevY + dy * t;
        const centerCol = px / STEP_PX;
        const colRadius = Math.ceil(brushRadius / STEP_PX);
        const startCol = Math.max(0, Math.floor(centerCol - colRadius));
        const endCol = Math.min(cols - 1, Math.ceil(centerCol + colRadius));

        for (let i = startCol; i <= endCol; i += 1) {
          const x = i * STEP_PX;
          const xDist = Math.abs(x - px);
          if (xDist >= brushRadius) continue;

          const snowTopY = height - heights[i];
          if (py + brushRadius * 0.65 < snowTopY) continue;

          const falloff = Math.cos((xDist / brushRadius) * (Math.PI / 2));
          const carvedDepth = Math.max(0, py + falloff * 24 - snowTopY);
          const nextHeight = Math.max(0, heights[i] - Math.max(carvedDepth * 0.72, falloff * 14));
          const diff = heights[i] - nextHeight;

          if (diff > 0.2) {
            heights[i] = nextHeight;
            removedAny += diff;
          }
        }
      }

      if (removedAny > 1.5) {
        wipedAmount += removedAny;
        if (wipedAmount > 140) {
          setHasWiped(true);
        }
        if (!reducedMotion) {
          const count = Math.min(6, Math.max(2, Math.round(removedAny / 30)));
          const baseVx = Math.max(-5.5, Math.min(5.5, dx * 0.2));
          for (let k = 0; k < count; k += 1) {
            puffs.push({
              x: clientX + (Math.random() - 0.5) * 24,
              y: Math.max(10, Math.min(height - 6, localY + (Math.random() - 0.5) * 12)),
              vx: baseVx + (Math.random() - 0.5) * 2.4,
              vy: -1.5 - Math.random() * 2.4,
              r: 1.7 + Math.random() * 2.5,
              alpha: 0.72 + Math.random() * 0.25,
              life: 0,
              maxLife: 22 + Math.random() * 20,
            });
          }
          if (puffs.length > 72) {
            puffs = puffs.slice(puffs.length - 72);
          }
        }
      }

      lastPointer = { x: clientX, y: localY };
    };

    let activePointerId = null;

    const resetPointer = () => {
      if (activePointerId !== null && canvas.hasPointerCapture?.(activePointerId)) {
        try {
          canvas.releasePointerCapture(activePointerId);
        } catch {
          // Pointer capture may already be released by the browser.
        }
      }
      activePointerId = null;
      lastPointer = null;
    };

    const onPointerDown = (e) => {
      if (e.pointerType === "mouse") return;
      const localY = e.clientY - (window.innerHeight - height);
      if (localY < 0 || localY > height) return;
      activePointerId = e.pointerId;
      try {
        canvas.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore if capture is unsupported for synthetic events.
      }
      wipeAt(e.clientX, e.clientY);
    };

    const onPointerMove = (e) => {
      if (e.pointerType !== "mouse" && activePointerId !== null && e.pointerId !== activePointerId) {
        return;
      }
      wipeAt(e.clientX, e.clientY);
    };

    const onPointerEnd = (e) => {
      if (activePointerId === null || e.pointerId === activePointerId) {
        resetPointer();
      }
    };

    let frameCount = 0;
    const draw = (now) => {
      frameCount += 1;
      const elapsed = Math.max(0, now - startTime - SETTLE_DELAY_MS);
      const settleProgress = reducedMotion ? 1 : Math.min(1, elapsed / FULL_SETTLE_MS);
      const dark = isDarkRef.current;

      if (!hintShown && settleProgress >= 0.42) {
        hintShown = true;
        setShowHint(true);
      }

      if (!reducedMotion && elapsed > 0) {
        if (settleProgress < 1) {
          const refillRate = 0.095;
          for (let i = 0; i < cols; i += 1) {
            const goal = targetProfile[i] * settleProgress;
            if (heights[i] < goal) {
              heights[i] = Math.min(goal, heights[i] + refillRate + (goal - heights[i]) * 0.0028);
            }
          }
        }
        for (let i = 1; i < cols - 1; i += 1) {
          heights[i] = heights[i] * 0.94 + (heights[i - 1] + heights[i + 1]) * 0.03;
        }
      }

      // Check cleared ratio occasionally (every 18 frames) to toggle "Let it snow again"
      if (frameCount % 18 === 0 && settleProgress >= 0.5 && wipedAmount > 140) {
        let currentSum = 0;
        let goalSum = 0;
        for (let i = 0; i < cols; i += 1) {
          currentSum += heights[i];
          goalSum += targetProfile[i] * settleProgress;
        }
        const clearedRatio = goalSum > 0 ? 1 - currentSum / goalSum : 0;
        const shouldShow = clearedRatio >= 0.35;
        if (shouldShow !== resetVisible) {
          resetVisible = shouldShow;
          setShowReset(shouldShow);
        }
      }

      ctx.clearRect(0, 0, width, height);

      let maxH = 0;
      for (let i = 0; i < cols; i += 1) {
        if (heights[i] > maxH) maxH = heights[i];
      }

      if (maxH > 0.6) {
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, height - heights[0]);
        for (let i = 1; i < cols - 1; i += 1) {
          const x = i * STEP_PX;
          const y = height - heights[i];
          const nx = (i + 1) * STEP_PX;
          const ny = height - heights[i + 1];
          ctx.quadraticCurveTo(x, y, (x + nx) * 0.5, (y + ny) * 0.5);
        }
        ctx.lineTo(width, height - heights[cols - 1]);
        ctx.lineTo(width, height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, height - Math.max(40, maxH), 0, height);
        if (dark) {
          grad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
          grad.addColorStop(0.38, "rgba(229, 241, 255, 0.95)");
          grad.addColorStop(1, "rgba(186, 214, 250, 0.92)");
        } else {
          grad.addColorStop(0, "rgba(255, 255, 255, 0.99)");
          grad.addColorStop(0.45, "rgba(240, 247, 255, 0.97)");
          grad.addColorStop(1, "rgba(209, 227, 249, 0.95)");
        }
        ctx.fillStyle = grad;
        ctx.fill();

        // Adaptive rim light (dark chapter) or crisp ridge shadow (light chapter)
        ctx.beginPath();
        ctx.moveTo(0, height - heights[0]);
        for (let i = 1; i < cols - 1; i += 1) {
          const x = i * STEP_PX;
          const y = height - heights[i];
          const nx = (i + 1) * STEP_PX;
          const ny = height - heights[i + 1];
          ctx.quadraticCurveTo(x, y, (x + nx) * 0.5, (y + ny) * 0.5);
        }
        ctx.lineTo(width, height - heights[cols - 1]);
        ctx.strokeStyle = dark ? "rgba(147, 197, 253, 0.82)" : "rgba(100, 140, 195, 0.42)";
        ctx.lineWidth = dark ? 2.4 : 1.8;
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.98)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      if (puffs.length > 0) {
        const nextPuffs = [];
        for (let i = 0; i < puffs.length; i += 1) {
          const p = puffs[i];
          p.life += 1;
          if (p.life >= p.maxLife) continue;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.14;
          p.vx *= 0.97;
          const fade = 1 - p.life / p.maxLife;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (0.65 + fade * 0.35), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${(p.alpha * fade).toFixed(3)})`;
          ctx.fill();
          nextPuffs.push(p);
        }
        puffs = nextPuffs;
      }

      raf = window.requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerEnd, { passive: true });
    window.addEventListener("pointercancel", onPointerEnd, { passive: true });
    window.addEventListener("pointerleave", resetPointer, { passive: true });
    raf = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      window.removeEventListener("pointerleave", resetPointer);
      resetPointer();
      resetFnRef.current = null;
    };
  }, [active]);

  return (
    <div
      className={`wrapped-snowdrift-layer ${isDarkChapter ? "is-dark-bg" : "is-light-bg"}`}
      aria-hidden="false"
    >
      <canvas ref={canvasRef} className="wrapped-snowdrift-canvas" aria-hidden="true" />
      <span
        className={`wrapped-snowdrift-hint ${showHint && !hasWiped && !showReset ? "is-visible" : ""}`}
        aria-hidden="true"
      >
        {isTouchPrimary
          ? "Swipe along the bottom to clear the snow"
          : "Sweep your mouse along the bottom to clear the snow"}
      </span>
      {showReset && (
        <button
          type="button"
          className="wrapped-snowdrift-reset"
          onClick={handleReset}
          aria-label="Let it snow again"
        >
          <RotateCcw size={12} strokeWidth={2.4} aria-hidden="true" />
          <span>Let it snow again</span>
        </button>
      )}
    </div>
  );
}
