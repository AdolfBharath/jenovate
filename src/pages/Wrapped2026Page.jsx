import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Share2,
} from "lucide-react";
import { Link } from "react-router-dom";
import JenovateLogo from "../components/JenovateLogo.jsx";
import {
  fetchJenovateWrapped2026,
  getCuratedWrapped2026Data,
} from "../services/wrapped2026Service.js";
import { shareOrDownloadWrapped2026 } from "../utils/wrappedShareCard.js";
import "./Wrapped2026Page.css";

const WRAPPED_SLIDES = [
  {
    id: "slide-cover",
    label: "Cover",
    src: "/images/wrapped/slides/slide-01.jpg?v=2",
    alt: "Jenovate Wrapped 2026 — 365 days of learning, building & growing together. Featuring Our vibe and The Jenovate Crew.",
  },
  {
    id: "slide-journey",
    label: "Journey",
    src: "/images/wrapped/slides/slide-02.jpg?v=2",
    alt: "Our Journey — It all started here. We started with no fancy office. No huge team.",
  },
  {
    id: "slide-community",
    label: "Learners",
    src: "/images/wrapped/slides/slide-03.jpg?v=2",
    alt: "Our Community — 1,280 learners. One shared curiosity. A growing community.",
  },
  {
    id: "slide-time",
    label: "Hours",
    src: "/images/wrapped/slides/slide-04.jpg?v=2",
    alt: "Time Invested — 8,640 hours spent learning, practicing & building. Consistency wins.",
  },
  {
    id: "slide-skills",
    label: "Courses",
    src: "/images/wrapped/slides/slide-05.jpg?v=2",
    alt: "Skills Built — 18 courses. Countless new skills. Real-world learning across AI, Full Stack, IoT, Data, Design, and Business.",
  },
  {
    id: "slide-live",
    label: "Sessions",
    src: "/images/wrapped/slides/slide-06.jpg?v=2",
    alt: "Live Moments — 420 sessions. Thousands of aha moments. Packed rooms & energy.",
  },
  {
    id: "slide-mentors",
    label: "Mentors",
    src: "/images/wrapped/slides/slide-07.jpg?v=2",
    alt: "The People — 60+ mentors. They guided, pushed, and made it happen.",
  },
  {
    id: "slide-batches",
    label: "Batches",
    src: "/images/wrapped/slides/slide-08.jpg?v=2",
    alt: "One Community — 16 batches. Different journeys. Shared ambitions. Every cohort left its mark.",
  },
  {
    id: "slide-certificates",
    label: "Certs",
    src: "/images/wrapped/slides/slide-09.jpg?v=2",
    alt: "Real Milestones — 620+ certificates. Effort turned into achievement. Earned with grit.",
  },
  {
    id: "slide-milestone",
    label: "1,000+",
    src: "/images/wrapped/slides/slide-10.jpg?v=2",
    alt: "Biggest Milestone — 1,000+ learners reached. One became many. And we're just getting started.",
  },
  {
    id: "slide-bts",
    label: "BTS",
    src: "/images/wrapped/slides/slide-11.jpg?v=2",
    alt: "Behind The Scenes — We celebrated the people. Laughs, cake & late nights, pizza breaks, game nights, and festive days.",
  },
  {
    id: "slide-2027",
    label: "2027",
    src: "/images/wrapped/slides/slide-12.jpg?v=2",
    alt: "2027, We're Coming. The next chapter starts now. Thank you for building with us. jenovate.in",
  },
];

export default function Wrapped2026Page() {
  const [wrappedData, setWrappedData] = useState(() => getCuratedWrapped2026Data());
  const [activeIdx, setActiveIdx] = useState(0);
  const [shareState, setShareState] = useState("idle");
  const [isDesktopHoriz, setIsDesktopHoriz] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 1024px)").matches
      : false,
  );

  const trackRef = useRef(null);
  const scrollRef = useRef({
    current: 0,
    target: 0,
    max: 0,
    velocity: 0,
    dragging: false,
    startX: 0,
    startTarget: 0,
  });
  const progressBarRef = useRef(null);
  const topProgressRef = useRef(null);
  const confettiCanvasRef = useRef(null);
  const confettiFiredRef = useRef(false);
  const [pointerPos, setPointerPos] = useState({ x: 50, y: 50, active: false });

  useEffect(() => {
    let active = true;
    fetchJenovateWrapped2026().then((res) => {
      if (active && res) setWrappedData(res);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktopHoriz(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Seamless horizontal wheel + drag scrolling on desktop
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    if (!isDesktopHoriz) {
      track.style.transform = "";
      return undefined;
    }

    let raf = 0;
    const s = scrollRef.current;

    const recalc = () => {
      s.max = Math.max(0, track.scrollWidth - window.innerWidth);
      s.target = Math.max(0, Math.min(s.max, s.target));
      s.current = Math.max(0, Math.min(s.max, s.current));
    };
    recalc();

    const onWheel = (e) => {
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (delta === 0) return;
      e.preventDefault();
      s.target = Math.max(0, Math.min(s.max, s.target + delta * 1.15));
    };

    const onPointerDown = (e) => {
      if (e.target.closest("a, button")) return;
      s.dragging = true;
      s.startX = e.clientX;
      s.startTarget = s.target;
      track.classList.add("is-dragging");
    };
    const onPointerMove = (e) => {
      if (!s.dragging) return;
      const dx = e.clientX - s.startX;
      s.target = Math.max(0, Math.min(s.max, s.startTarget - dx * 1.35));
    };
    const onPointerUp = () => {
      if (!s.dragging) return;
      s.dragging = false;
      track.classList.remove("is-dragging");
    };

    const tick = () => {
      recalc();
      const prev = s.current;
      s.current += (s.target - s.current) * 0.11;
      if (Math.abs(s.target - s.current) < 0.25) s.current = s.target;
      const rawVel = s.current - prev;
      s.velocity += (rawVel - s.velocity) * 0.22;

      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      const skew = reduced ? 0 : Math.max(-2.6, Math.min(2.6, -s.velocity * 0.055));

      track.style.transform = `translate3d(${-s.current.toFixed(2)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;

      const pct = s.max > 0 ? s.current / s.max : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, pct).toFixed(4)})`;
      }
      if (topProgressRef.current) {
        topProgressRef.current.style.transform = `scaleX(${Math.max(0.01, pct).toFixed(4)})`;
      }

      const children = Array.from(track.children);
      const viewportCenter = s.current + window.innerWidth * 0.5;
      let idx = 0;
      for (let i = 0; i < children.length; i += 1) {
        const child = children[i];
        const left = child.offsetLeft;
        const width = child.offsetWidth;
        const right = left + width;
        const childCenter = left + width / 2;

        // Subtle focus brightness without shrinking panels (keeps torn edges 100% seamless)
        if (!reduced) {
          const dist = (childCenter - viewportCenter) / Math.max(1, window.innerWidth * 0.85);
          const absDist = Math.abs(Math.max(-1.2, Math.min(1.2, dist)));
          const brightness = Math.max(0.92, 1 - absDist * 0.08);
          child.style.setProperty("--ws-panel-bright", brightness.toFixed(3));
        }

        if (viewportCenter >= left && viewportCenter < right) {
          idx = i;
        }
      }
      setActiveIdx((prevIdx) => (prevIdx === idx ? prevIdx : idx));
      raf = window.requestAnimationFrame(tick);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", recalc, { passive: true });
    track.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", recalc);
      track.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      track.classList.remove("is-dragging");
      track.style.transform = "";
    };
  }, [isDesktopHoriz]);

  // Mobile vertical active slide tracking
  useEffect(() => {
    if (isDesktopHoriz) return undefined;
    const els = WRAPPED_SLIDES.map((s) => document.getElementById(s.id)).filter(Boolean);
    if (!els.length || !("IntersectionObserver" in window)) return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        const best = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (best?.target?.id) {
          const i = WRAPPED_SLIDES.findIndex((s) => s.id === best.target.id);
          if (i >= 0) setActiveIdx(i);
        }
      },
      { threshold: [0.3, 0.6] },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [isDesktopHoriz]);

  const jumpToSlide = useCallback(
    (idx) => {
      const clamped = Math.max(0, Math.min(WRAPPED_SLIDES.length - 1, idx));
      const el = document.getElementById(WRAPPED_SLIDES[clamped].id);
      if (!el) return;
      setActiveIdx(clamped);
      if (isDesktopHoriz && trackRef.current) {
        const s = scrollRef.current;
        const centerOffset = (window.innerWidth - el.offsetWidth) / 2;
        s.target = Math.max(0, Math.min(s.max, el.offsetLeft - Math.max(0, centerOffset)));
      } else {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [isDesktopHoriz],
  );

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON" || tag === "A") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        jumpToSlide(activeIdx + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        jumpToSlide(activeIdx - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, jumpToSlide]);

  const handleShare = useCallback(async () => {
    if (shareState === "working") return;
    setShareState("working");
    try {
      const result = await shareOrDownloadWrapped2026(wrappedData);
      setShareState(
        result.mode === "shared"
          ? "shared"
          : result.mode === "downloaded"
            ? "downloaded"
            : "idle",
      );
      window.setTimeout(() => setShareState("idle"), 3000);
    } catch {
      setShareState("error");
      window.setTimeout(() => setShareState("idle"), 3000);
    }
  }, [shareState, wrappedData]);

  // Trigger celebratory confetti burst once when reaching Slide 12 (2027)
  useEffect(() => {
    if (activeIdx !== WRAPPED_SLIDES.length - 1 || confettiFiredRef.current) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return undefined;
    const canvas = confettiCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    confettiFiredRef.current = true;
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    const colors = ["#F7C948", "#FFFFFF", "#0B63F6", "#60A5FA", "#FDE68A", "#93C5FD"];
    const pieces = Array.from({ length: 110 }, () => ({
      x: Math.random() * w,
      y: -20 - Math.random() * h * 0.35,
      vx: (Math.random() - 0.5) * 4.2,
      vy: 3.2 + Math.random() * 4.5,
      size: 6 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
    }));

    let raf = 0;
    let frames = 0;
    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      frames += 1;
      let alive = 0;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045;
        p.rot += p.vrot;
        if (frames > 110) p.alpha = Math.max(0, p.alpha - 0.018);
        if (p.alpha > 0.02 && p.y < h + 40) {
          alive += 1;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
          ctx.restore();
        }
      }
      if (alive > 0 && frames < 240) {
        raf = window.requestAnimationFrame(loop);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [activeIdx]);

  const handleRootMouseMove = useCallback((e) => {
    setPointerPos({
      x: (e.clientX / Math.max(1, window.innerWidth)) * 100,
      y: (e.clientY / Math.max(1, window.innerHeight)) * 100,
      active: true,
    });
  }, []);

  const handleRootMouseLeave = useCallback(() => {
    setPointerPos((p) => ({ ...p, active: false }));
  }, []);

  return (
    <div
      className={`ws-root ${isDesktopHoriz ? "is-horiz" : "is-vert"}`}
      onMouseMove={isDesktopHoriz ? handleRootMouseMove : undefined}
      onMouseLeave={isDesktopHoriz ? handleRootMouseLeave : undefined}
    >
      {/* Top Glowing Scroll Progress Ribbon */}
      <div className="ws-top-progress" aria-hidden="true">
        <span ref={topProgressRef} />
      </div>

      {/* Subtle Ambient Sparkles */}
      <div className="ws-ambient-sparkles" aria-hidden="true">
        <span className="ws-amb-star s1" />
        <span className="ws-amb-star s2" />
        <span className="ws-amb-star s3" />
        <span className="ws-amb-star s4" />
        <span className="ws-amb-star s5" />
        <span className="ws-amb-star s6" />
      </div>

      {/* Soft Glossy Pointer Sheen */}
      {isDesktopHoriz && (
        <div
          className={`ws-glint ${pointerPos.active ? "is-on" : ""}`}
          style={{
            background: `radial-gradient(520px circle at ${pointerPos.x.toFixed(1)}% ${pointerPos.y.toFixed(1)}%, rgba(255, 255, 255, 0.14), rgba(247, 201, 72, 0.05) 38%, transparent 72%)`,
          }}
          aria-hidden="true"
        />
      )}

      {/* Celebratory Confetti Canvas (fires on final 2027 slide) */}
      <canvas ref={confettiCanvasRef} className="ws-confetti-canvas" aria-hidden="true" />

      {/* Floating Top Bar */}
      <header className="ws-topbar">
        <Link to="/" className="ws-back-btn" aria-label="Back to Jenovate home">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to home</span>
        </Link>

        <Link to="/" className="ws-topbar-title" aria-label="Jenovate Wrapped 2026">
          <JenovateLogo surface="light" className="ws-topbar-logo" loading="eager" />
          <span className="ws-topbar-pill">WRAPPED 2026</span>
        </Link>

        <button
          type="button"
          className="ws-share-top-btn"
          onClick={handleShare}
          disabled={shareState === "working"}
        >
          <Share2 size={14} aria-hidden="true" />
          <span>
            {shareState === "working"
              ? "Creating…"
              : shareState === "shared"
                ? "Shared!"
                : shareState === "downloaded"
                  ? "Saved PNG!"
                  : shareState === "error"
                    ? "Retry"
                    : "Share Card"}
          </span>
        </button>
      </header>

      {/* Desktop Left / Right Navigation Arrows */}
      {isDesktopHoriz && (
        <>
          <button
            type="button"
            className="ws-arrow is-prev"
            onClick={() => jumpToSlide(activeIdx - 1)}
            disabled={activeIdx === 0}
            aria-label="Previous slide"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            className="ws-arrow is-next"
            onClick={() => jumpToSlide(activeIdx + 1)}
            disabled={activeIdx === WRAPPED_SLIDES.length - 1}
            aria-label="Next slide"
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}

      {/* Seamless 12-Panel Exact Artwork Track */}
      <main
        ref={trackRef}
        className="ws-track"
        aria-label="Jenovate Wrapped 2026 Story"
      >
        {WRAPPED_SLIDES.map((slide) => (
          <section key={slide.id} id={slide.id} className="ws-art-panel">
            <img
              src={slide.src}
              alt={slide.alt}
              className="ws-art-img"
              loading="eager"
              decoding="async"
              draggable={false}
            />
          </section>
        ))}
      </main>

      {/* Bottom Slide Dock */}
      <nav className="ws-dock" aria-label="Wrapped 2026 slides">
        {WRAPPED_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            className={`ws-dock-btn ${activeIdx === idx ? "is-active" : ""}`}
            onClick={() => jumpToSlide(idx)}
          >
            {slide.label}
          </button>
        ))}
        {isDesktopHoriz && (
          <div className="ws-dock-progress" aria-hidden="true">
            <span ref={progressBarRef} />
          </div>
        )}
      </nav>
    </div>
  );
}
