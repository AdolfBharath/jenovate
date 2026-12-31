import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, RotateCcw, Share2, Play, Pause, LayoutGrid, X } from "lucide-react";
import { Link } from "react-router-dom";
import { story } from "../services/wrappedStory.js";
import { shareOrDownloadWrapped2026 } from "../utils/wrappedShareCard.js";
import "./Wrapped2026Page.css";

const last = story.length - 1;
const clamp = i => Math.max(0, Math.min(last, i));

export default function Wrapped2026Page() {
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState("");
  const touch = useRef(null);
  const wheelLock = useRef(0);
  const slide = story[index];
  const finale = index === last;
  const [playing, setPlaying] = useState(false);
  const gallery = useRef(null);
  const stageRef = useRef(null);
  const partyCanvasRef = useRef(null);
  const number = i => String(i + 1).padStart(2, "0");

  // Refined cinematic golden bokeh + gentle shimmer for finale (Slide 12)
  useEffect(() => {
    if (!finale) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return undefined;
    const canvas = partyCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    // Soft floating golden & white bokeh orbs + tiny twinkling stars in the outer frame
    const orbs = Array.from({ length: 28 }, (_, i) => {
      const side = i % 2 === 0 ? Math.random() * 0.24 : 0.76 + Math.random() * 0.24;
      return {
        x: side * w,
        y: Math.random() * h,
        r: 2.5 + Math.random() * 5.5,
        vy: -0.25 - Math.random() * 0.45,
        vx: (Math.random() - 0.5) * 0.18,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.02,
        gold: i % 3 !== 0,
      };
    });

    let raf = 0;
    let t = 0;
    function frame() {
      ctx.clearRect(0, 0, w, h);
      t += 1;

      for (const o of orbs) {
        o.y += o.vy;
        o.x += o.vx + Math.sin(t * 0.015 + o.phase) * 0.18;
        if (o.y < -20) {
          o.y = h + 20;
        }
        const twinkle = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * o.speed + o.phase), 2);

        ctx.save();
        const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r * 3.2);
        if (o.gold) {
          grad.addColorStop(0, `rgba(255, 224, 102, ${(twinkle * 0.95).toFixed(3)})`);
          grad.addColorStop(0.4, `rgba(255, 210, 76, ${(twinkle * 0.35).toFixed(3)})`);
          grad.addColorStop(1, "rgba(255, 210, 76, 0)");
        } else {
          grad.addColorStop(0, `rgba(255, 255, 255, ${(twinkle * 0.95).toFixed(3)})`);
          grad.addColorStop(0.4, `rgba(147, 197, 253, ${(twinkle * 0.35).toFixed(3)})`);
          grad.addColorStop(1, "rgba(147, 197, 253, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      raf = window.requestAnimationFrame(frame);
    }

    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, [finale]);

  function handleTilt(e) {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    stage.style.setProperty("--wr-rx", (-ny * 9).toFixed(2) + "deg");
    stage.style.setProperty("--wr-ry", (nx * 11).toFixed(2) + "deg");
    stage.style.setProperty("--wr-gx", ((nx + 0.5) * 100).toFixed(1) + "%");
    stage.style.setProperty("--wr-gy", ((ny + 0.5) * 100).toFixed(1) + "%");
    stage.style.setProperty("--wr-glint", "1");
  }

  function resetTilt() {
    const stage = stageRef.current;
    if (!stage) return;
    stage.style.setProperty("--wr-rx", "0deg");
    stage.style.setProperty("--wr-ry", "0deg");
    stage.style.setProperty("--wr-glint", "0");
  }

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (index === last - 1) setPlaying(false);
      setIndex(i => clamp(i + 1));
    }, 6500);
    return () => clearTimeout(timer);
  }, [index, playing]);

  function go(i) {
    setPlaying(false);
    setIndex(i);
  }

  useEffect(() => {
    const previous = document.title;
    document.title = "Jenovate Wrapped 2026";
    function navigate(e) {
      if (gallery.current?.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const delta = { ArrowRight: 1, ArrowLeft: -1, Home: -last, End: last }[e.key];
      if (!delta) return;
      e.preventDefault();
      setPlaying(false);
      setIndex(i => clamp(i + delta));
    }
    window.addEventListener("keydown", navigate);
    return () => {
      document.title = previous;
      window.removeEventListener("keydown", navigate);
    };
  }, []);

  useEffect(() => {
    if (index < last) {
      const next = new Image();
      next.fetchPriority = "low";
      next.src = story[index + 1].src;
    }
  }, [index]);

  useEffect(() => {
    if (!status || status === "Preparing…") return;
    const timer = setTimeout(() => setStatus(""), 3000);
    return () => clearTimeout(timer);
  }, [status]);

  async function share() {
    setPlaying(false);
    setStatus("Preparing…");
    try {
      const { mode } = await shareOrDownloadWrapped2026();
      setStatus(({ shared: "Shared", downloaded: "Card downloaded" })[mode] || "");
    } catch {
      setStatus("Couldn’t save card. Try again.");
    }
  }

  function swipe(e) {
    const start = touch.current;
    touch.current = null;
    if (!start || e.touches.length) return;
    const dx = start.clientX - e.changedTouches[0].clientX;
    const dy = start.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > Math.max(42, Math.abs(dy))) go(clamp(index + Math.sign(dx)));
  }

  function wheel(e) {
    if (gallery.current.open || e.ctrlKey || e.currentTarget.scrollHeight > e.currentTarget.clientHeight + 2) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 15 || performance.now() < wheelLock.current) return;
    wheelLock.current = performance.now() + 650;
    go(clamp(index + Math.sign(delta)));
  }

  return (
    <main className={`wr-book${finale ? " is-finale" : ""}`} onWheel={wheel} data-chapter={index % 4}>
      <div className="wr-top-glow" aria-hidden="true">
        <span style={{ transform: `scaleX(${(index + 1) / story.length})` }} />
      </div>
      <div className="wr-aurora" aria-hidden="true">
        <i className="wr-orb-1" />
        <i className="wr-orb-2" />
        <i className="wr-orb-3" />
      </div>
      <div className="wr-sparkles" aria-hidden="true">
        <span className="s1" /><span className="s2" /><span className="s3" />
        <span className="s4" /><span className="s5" /><span className="s6" />
        <span className="s7" /><span className="s8" />
      </div>
      <header>
        <Link to="/" aria-label="Back to Jenovate home"><ArrowLeft size={19}/> <span>Jenovate</span></Link>
        <button className="wr-gallery" onClick={() => { setPlaying(false); gallery.current.showModal(); }}>
          <LayoutGrid size={17}/> Chapters
        </button>
        <button className="wr-share" onClick={share} aria-label="Share or download Wrapped card" disabled={status === "Preparing…"}>
          <Share2 size={17}/> Share
        </button>
        <output>{status}</output>
      </header>
      <section ref={stageRef} className="wr-stage" aria-label="Jenovate Wrapped 2026"
        onMouseMove={handleTilt}
        onMouseLeave={resetTilt}
        onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0] : null; }}
        onTouchEnd={swipe}>
        {[-1, 0, 1].map(offset => {
          const i = (index + offset + story.length) % story.length;
          const page = story[i];

          return (
            <div key={page.src} className="wr-sheet" data-offset={offset}>
              <img src={page.src} alt={offset ? "" : page.alt} draggable="false" fetchPriority={offset ? "low" : "high"}/>
              {offset === 0 && <span className="wr-foil" aria-hidden="true" />}
              {offset !== 0 && <button tabIndex={-1} aria-label={"Go to " + page.label} onClick={() => go(i)}/>}
            </div>
          );
        })}
        <button className="wr-prev" aria-label="Previous chapter" onClick={() => go(index ? index-1 : last)}><ChevronLeft/></button>
        <button className="wr-next" aria-label={finale ? "Replay story" : "Next chapter"} onClick={() => go(finale ? 0 : index+1)}>
          {finale ? <RotateCcw/> : <ChevronRight/>}
        </button>
        {finale && <canvas ref={partyCanvasRef} className="wr-party-canvas" aria-hidden="true" />}
      </section>
      <nav aria-label="Wrapped chapters">
        {!finale && <button className="wr-play" aria-label={playing ? "Pause story" : "Play story"} onClick={() => {

          setPlaying(!playing);
        }}>{playing ? <Pause size={18} fill="currentColor"/> : <Play size={18} fill="currentColor"/>}</button>}
        <div className="wr-progress">
          <div className="wr-caption" aria-live="polite">
            <strong>{slide.label}</strong>
            <span><b>{number(index)}</b> / {story.length}</span>
          </div>
          <div className="wr-bars">
            {story.map((item, i) => <button key={item.label} aria-label={item.label} title={item.label}
              className={i < index ? "past" : ""} aria-current={i === index ? "step" : undefined}
              onClick={() => go(i)}><i className={playing && index === i ? "running" : ""}/></button>)}
          </div>
        </div>
        {finale && <Link className="wr-cta" to="/courses">Explore programs <ArrowRight size={16}/></Link>}
      </nav>
      <dialog ref={gallery} aria-label="All chapters" onClick={e => { if (e.target === gallery.current) gallery.current.close(); }}>
        <div>
          <h2>Wrapped <em>2026</em></h2>
          <button aria-label="Close chapters" onClick={() => gallery.current.close()}><X/></button>
          {story.map((item,i) => <button key={item.src} aria-current={index === i ? "step" : undefined}
            onClick={() => { go(i); gallery.current.close(); }}>
            <img src={item.src} alt="" loading="lazy"/>{number(i)} · {item.label}
          </button>)}
        </div>
      </dialog>
    </main>
  );
}
