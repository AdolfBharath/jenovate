import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import JenovateLogo from "../components/JenovateLogo.jsx";
import WrappedSnowDrift from "../components/WrappedSnowDrift.jsx";
import {
  WRAPPED_MONTH_META,
  fetchJenovateWrapped2026,
  formatWrappedMetric,
  getCuratedWrapped2026Data,
} from "../services/wrapped2026Service.js";
import "./Wrapped2026Page.css";

/**
 * Unseen 2025 style undulating ASCII character fluid wave canvas
 * using Jenovate brand characters: J E N O V A T E 2 6 + = * - .
 */
function UnseenAsciiWaveCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const chars = [" ", ".", "-", "*", "+", "=", "2", "6", "J", "E", "N", "O", "V", "A", "T"];
    let raf = 0;
    let t = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      w = canvas.width = canvas.offsetWidth || window.innerWidth;
      h = canvas.height = canvas.offsetHeight || window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const renderFrame = () => {
      ctx.clearRect(0, 0, w, h);
      const cellW = 16;
      const cellH = 20;
      const cols = Math.ceil(w / cellW);
      const rows = Math.ceil(h / cellH);
      ctx.font = '500 13px "DM Mono", ui-monospace, monospace';
      ctx.textBaseline = "top";

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const nx = c / cols;
          const ny = r / rows;
          const wave =
            Math.sin(nx * 5.2 + t * 0.9) * 0.24 +
            Math.cos(nx * 3.1 - t * 0.6) * 0.14 +
            0.52;
          const dist = Math.abs(ny - wave);
          if (dist < 0.23) {
            const intensity = 1 - dist / 0.23;
            const charIdx = Math.min(
              chars.length - 1,
              Math.max(1, Math.floor(intensity * (chars.length - 1))),
            );
            const ch = chars[charIdx];
            ctx.fillStyle =
              intensity > 0.72
                ? `rgba(3, 115, 255, ${(intensity * 0.52).toFixed(2)})`
                : `rgba(147, 197, 253, ${(intensity * 0.28).toFixed(2)})`;
            ctx.fillText(ch, c * cellW, r * cellH);
          }
        }
      }

      if (!reduced) {
        t += 0.022;
        raf = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="unseen-ascii-canvas" aria-hidden="true" />;
}

function AnimatedCounter({ value }) {
  const [display, setDisplay] = useState(typeof value === "number" ? 0 : null);
  const elRef = useRef(null);

  useEffect(() => {
    if (typeof value !== "number") {
      setDisplay(null);
      return undefined;
    }
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced || value === 0) {
      setDisplay(value);
      return undefined;
    }
    let raf = 0;
    let started = false;
    const run = () => {
      if (started) return;
      started = true;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / 850);
        const eased = 1 - Math.pow(1 - p, 3);
        setDisplay(Math.round(value * eased));
        if (p < 1) raf = window.requestAnimationFrame(tick);
      };
      raf = window.requestAnimationFrame(tick);
    };
    const node = elRef.current;
    if (!node || !("IntersectionObserver" in window)) {
      run();
      return () => raf && window.cancelAnimationFrame(raf);
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          run();
          obs.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    obs.observe(node);
    return () => {
      obs.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [value]);

  if (value === null || value === undefined) {
    return <span ref={elRef} className="unseen-stat-na">Data not available</span>;
  }
  return (
    <span ref={elRef} className="unseen-stat-val">
      {(display ?? value).toLocaleString("en-IN")}
    </span>
  );
}

const JENOVATE_CHAPTER_THEMES = [
  "is-ice",      // Jan: crisp #F4F8FF + #0373FF
  "is-navy",     // Feb: deep #0B1B3A + #60A5FA
  "is-sky",      // Mar: soft #E8F2FF + #086BD8
  "is-indigo",   // Apr: deep #141B4D + #818CF8
  "is-ice",      // May: crisp #F4F8FF + #0373FF
  "is-cobalt",   // Jun: rich #0E3A8A + #93C5FD
  "is-navy",     // Jul: deep #0B1B3A + #38BDF8
  "is-sky",      // Aug: soft #E8F2FF + #4F46E5
  "is-ice",      // Sep: crisp #F4F8FF + #0373FF
  "is-midnight", // Oct: deep #07142B + #60A5FA
  "is-sky",      // Nov: soft #E8F2FF + #0373FF
  "is-cosmos",   // Dec: deep #071029 + #6D4AFF / #0373FF
];

const DARK_CHAPTER_INDICES = new Set([1, 3, 5, 6, 9, 11]); // Feb, Apr, Jun, Jul, Oct, Dec

function MonthStorySection({ month, idx, allMonths, onJumpChapter }) {
  const themeClass = JENOVATE_CHAPTER_THEMES[idx] || "is-ice";
  const monthUpper = month.name.split(" ")[0].toUpperCase();
  const monthTitle = month.name.split(" ")[0];
  const swashChar = monthTitle.slice(0, 1);
  const restTitle = monthTitle.slice(1);
  const code = `[JNV_${String(month.index).padStart(2, "0")}_26]`;

  const chartValues = allMonths.map((m) => m.courseEnrollments ?? m.newRegistrations ?? 0);
  const maxChart = Math.max(1, ...chartValues);
  const isLightSurface = themeClass === "is-ice" || themeClass === "is-sky";

  return (
    <section
      id={`month-${month.slug}`}
      data-chapter-idx={idx + 1}
      className={`unseen-chapter ${themeClass}`}
      aria-labelledby={`unseen-title-${month.slug}`}
    >
      {isLightSurface && (
        <svg className="unseen-guiding-thread" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0,120 C240,20 420,210 660,110 C890,15 1040,180 1200,95"
            fill="none"
            stroke="#0373FF"
            strokeWidth="1.8"
            strokeDasharray="6 8"
          />
        </svg>
      )}

      <div className="unseen-chapter-grid">
        {/* Left Editorial Title Column (Layered Condensed Watermark + Serif/Swash Foreground) */}
        <div className="unseen-chapter-lead">
          <span className="unseen-mono-tag">{code} · [{month.shortName}_26]</span>

          <div className="unseen-layered-heading">
            <span className="unseen-watermark-word" aria-hidden="true">{monthUpper}</span>
            <h2 id={`unseen-title-${month.slug}`} className="unseen-serif-title">
              <span className="unseen-swash">{swashChar}</span>
              {restTitle}
            </h2>
          </div>

          <p className="unseen-chapter-kicker">{month.chapterTitle}</p>
          <p className="unseen-chapter-statement">&ldquo;{month.tagline}&rdquo;</p>

          <div className="unseen-top-course-box">
            <span className="unseen-mono-tag">[TOP_COURSE]</span>
            <strong>{month.topCourseTitle || "Data not available"}</strong>
            <small>
              {month.topCourseTitle
                ? `${formatWrappedMetric(month.topCourseEnrollments)} enrollments this month`
                : "No enrollments recorded"}
            </small>
          </div>

          <div className="unseen-pulse-strip" aria-label="2026 Monthly Trend">
            {allMonths.map((m, mIdx) => {
              const hPct = Math.max(15, Math.round((chartValues[mIdx] / maxChart) * 100));
              return (
                <button
                  key={m.slug}
                  type="button"
                  className={`unseen-pulse-bar ${m.index === month.index ? "is-current" : ""}`}
                  onClick={() => onJumpChapter(`month-${m.slug}`)}
                  title={`${m.name}: ${formatWrappedMetric(chartValues[mIdx])}`}
                  aria-label={`Jump to ${m.name}`}
                >
                  <span style={{ height: `${hPct}%` }} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Staggered Editorial Stat Cards */}
        <div className="unseen-chapter-cards">
          <article className="unseen-stat-card is-offset-1">
            <div className="unseen-card-tags">
              <span>[GROWTH]</span>
              <span>[{month.shortName}_26]</span>
            </div>
            <div className="unseen-hero-stat">
              <small>New Registrations</small>
              <AnimatedCounter value={month.newRegistrations} />
            </div>
            <div className="unseen-stat-pairs">
              <div><small>Active Students</small><AnimatedCounter value={month.activeStudents} /></div>
              <div><small>Active Mentors</small><AnimatedCounter value={month.activeMentors} /></div>
              <div><small>New Batches</small><AnimatedCounter value={month.newBatches} /></div>
              <div><small>Active Batches</small><AnimatedCounter value={month.activeBatches} /></div>
            </div>
          </article>

          <article className="unseen-stat-card is-offset-2">
            <div className="unseen-card-tags">
              <span>[COURSES]</span>
              <span>[HIGHLIGHTS]</span>
            </div>
            <div className="unseen-stat-pairs">
              <div><small>Course Enrollments</small><AnimatedCounter value={month.courseEnrollments} /></div>
              <div><small>New Launched</small><AnimatedCounter value={month.newCoursesLaunched} /></div>
              <div><small>Total Available</small><AnimatedCounter value={month.totalCoursesAvailable} /></div>
              <div><small>Top Course Enrolls</small><AnimatedCounter value={month.topCourseTitle ? month.topCourseEnrollments : null} /></div>
            </div>
          </article>

          <article className="unseen-stat-card is-offset-3">
            <div className="unseen-card-tags">
              <span>[SESSIONS]</span>
              <span>[MENTORSHIP]</span>
            </div>
            <div className="unseen-stat-pairs">
              <div><small>Conducted</small><AnimatedCounter value={month.sessionsConducted} /></div>
              <div><small>Completed</small><AnimatedCounter value={month.sessionsCompleted} /></div>
              <div><small>Active Mentors</small><AnimatedCounter value={month.activeMentors} /></div>
              <div><small>Participation</small><AnimatedCounter value={month.activeStudents} /></div>
              <div><small>Activities</small><AnimatedCounter value={month.mentorshipActivities} /></div>
            </div>
          </article>

          <article className="unseen-stat-card is-offset-4">
            <div className="unseen-card-tags">
              <span>[LEARNING]</span>
              <span>[ACTIVITY]</span>
            </div>
            <div className="unseen-stat-pairs">
              <div><small>Learning Hours</small><AnimatedCounter value={month.learningHours} /></div>
              <div><small>Lessons Done</small><AnimatedCounter value={month.lessonsCompleted} /></div>
              <div><small>Modules Done</small><AnimatedCounter value={month.modulesCompleted} /></div>
              <div><small>Assignments</small><AnimatedCounter value={month.assignmentsSubmitted} /></div>
              <div><small>Quizzes</small><AnimatedCounter value={month.quizzesAttempted} /></div>
            </div>
          </article>

          <article className="unseen-stat-card is-offset-5">
            <div className="unseen-card-tags">
              <span>[COMMUNITY]</span>
              <span>[ACHIEVEMENTS]</span>
            </div>
            <div className="unseen-stat-pairs">
              <div><small>Certificates</small><AnimatedCounter value={month.certificatesIssued} /></div>
              <div><small>Badges Awarded</small><AnimatedCounter value={month.badgesAwarded} /></div>
              <div><small>Announcements</small><AnimatedCounter value={month.announcementsPublished} /></div>
              <div><small>Milestones</small><AnimatedCounter value={month.milestonesCount} /></div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default function Wrapped2026Page() {
  const [wrappedData, setWrappedData] = useState(() => getCuratedWrapped2026Data());
  const [loadPct, setLoadPct] = useState(0);
  const [loaderDone, setLoaderDone] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0); // 0 = Intro, 1..12 = Jan..Dec, 13 = Finale
  const [isDesktopHoriz, setIsDesktopHoriz] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 1024px) and (hover: hover)").matches : false,
  );

  const holderRef = useRef(null);
  const scrollPosRef = useRef({ current: 0, target: 0, max: 0 });
  const thumbRef = useRef(null);

  const chapterIds = useMemo(
    () => ["wrapped-intro", ...WRAPPED_MONTH_META.map((m) => `month-${m.slug}`), "wrapped-finale"],
    [],
  );

  // Authentic Unseen 2025 stepped percentage preloader [ 00% ] -> [ 100% ]
  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) {
      setLoadPct(100);
      setLoaderDone(true);
      return undefined;
    }
    const steps = [18, 36, 58, 74, 89, 100];
    let stepIdx = 0;
    const interval = window.setInterval(() => {
      setLoadPct(steps[stepIdx]);
      stepIdx += 1;
      if (stepIdx >= steps.length) {
        window.clearInterval(interval);
        window.setTimeout(() => setLoaderDone(true), 280);
      }
    }, 240);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let active = true;
    fetchJenovateWrapped2026().then((res) => {
      if (active && res) setWrappedData(res);
    });
    return () => {
      active = false;
    };
  }, []);

  // Track desktop horizontal media query (>=1024px with fine pointer)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (hover: hover)");
    const update = () => setIsDesktopHoriz(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Lenis-style smooth horizontal inertia scroll on desktop (>=1024px)
  useEffect(() => {
    const holder = holderRef.current;
    if (!holder) return undefined;

    if (!isDesktopHoriz) {
      holder.style.transform = "";
      return undefined;
    }

    let raf = 0;
    const state = scrollPosRef.current;

    const recalcMax = () => {
      state.max = Math.max(0, holder.scrollWidth - window.innerWidth);
      state.target = Math.max(0, Math.min(state.max, state.target));
      state.current = Math.max(0, Math.min(state.max, state.current));
    };
    recalcMax();

    const onWheel = (e) => {
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (delta === 0) return;
      e.preventDefault();
      state.target = Math.max(0, Math.min(state.max, state.target + delta * 1.15));
    };

    const tick = () => {
      state.current += (state.target - state.current) * 0.095;
      if (Math.abs(state.target - state.current) < 0.2) state.current = state.target;

      holder.style.transform = `translate3d(${-state.current.toFixed(2)}px, 0, 0)`;

      if (thumbRef.current && state.max > 0) {
        const pct = state.current / state.max;
        thumbRef.current.style.transform = `scaleX(${Math.max(0.04, pct).toFixed(4)})`;
      }

      // Determine active chapter index from horizontal scroll position
      const children = Array.from(holder.children);
      const centerX = state.current + window.innerWidth * 0.42;
      let foundIdx = 0;
      for (let i = 0; i < children.length; i += 1) {
        const child = children[i];
        const left = child.offsetLeft;
        const right = left + child.offsetWidth;
        if (centerX >= left && centerX < right) {
          foundIdx = i;
          break;
        }
      }
      setActiveIdx((prev) => (prev === foundIdx ? prev : foundIdx));

      raf = window.requestAnimationFrame(tick);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", recalcMax, { passive: true });
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", recalcMax);
      holder.style.transform = "";
    };
  }, [isDesktopHoriz, wrappedData]);

  // Vertical IntersectionObserver fallback for mobile/tablet (<1024px)
  useEffect(() => {
    if (isDesktopHoriz) return undefined;
    const sections = chapterIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length || !("IntersectionObserver" in window)) return undefined;

    const obs = new IntersectionObserver(
      (entries) => {
        const best = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (best?.target?.id) {
          const idx = chapterIds.indexOf(best.target.id);
          if (idx >= 0) setActiveIdx(idx);
        }
      },
      { threshold: [0.25, 0.55] },
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, [isDesktopHoriz, chapterIds]);

  const jumpToChapter = useCallback(
    (id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const idx = chapterIds.indexOf(id);
      if (idx >= 0) setActiveIdx(idx);

      if (isDesktopHoriz && holderRef.current) {
        const state = scrollPosRef.current;
        state.target = Math.max(0, Math.min(state.max, el.offsetLeft));
      } else {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [chapterIds, isDesktopHoriz],
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        if (activeIdx < chapterIds.length - 1) {
          e.preventDefault();
          jumpToChapter(chapterIds[activeIdx + 1]);
        }
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        if (activeIdx > 0) {
          e.preventDefault();
          jumpToChapter(chapterIds[activeIdx - 1]);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIdx, chapterIds, jumpToChapter]);

  // Adaptive header contrast (light text on Intro, Finale, Feb, Jul, Dec; dark ink on Stone/Lilac/Ochre/Pink)
  const isLightHeader = activeIdx === 0 || activeIdx === 13 || DARK_CHAPTER_INDICES.has(activeIdx - 1);
  const totals = wrappedData.totals || {};
  const maxReg = Math.max(1, ...wrappedData.months.map((m) => m.newRegistrations ?? m.courseEnrollments ?? 0));

  return (
    <div className={`unseen-wrapped-root ${isDesktopHoriz ? "is-horizontal-mode" : "is-vertical-mode"}`}>
      {/* 1. JENOVATE PRELOADER */}
      <div className={`unseen-loader ${loaderDone ? "is-done" : ""}`} aria-hidden={loaderDone}>
        <div className="unseen-loader-brand">
          <JenovateLogo className="wrapped-loader-logo" loading="eager" />
        </div>
        <div className="unseen-loader-center">
          <div className="jenovate-loader-emblem" aria-hidden="true">
            <span className="jenovate-loader-ring" />
            <span className="jenovate-loader-core">
              <Sparkles size={28} />
            </span>
          </div>
          <div className="jenovate-loader-title">WRAPPED 2026</div>
          <div className="unseen-loader-counter">[ {String(loadPct).padStart(2, "0")}% ]</div>
        </div>
      </div>

      {/* 2. ADAPTIVE FIXED 3-COLUMN HEADER */}
      <header className={`unseen-header ${isLightHeader ? "is-light" : "is-dark"}`}>
        <Link to="/" className="unseen-header-link" aria-label="Return to Jenovate home">
          <ArrowLeft size={16} aria-hidden="true" /> <span>Back to home</span>
        </Link>
        <div className="unseen-header-wordmark">
          <JenovateLogo surface="light" className="wrapped-header-logo" loading="eager" />
        </div>
        <div className="unseen-header-meta">
          <span>[2026]</span>
          <span>[WRAPPED]</span>
        </div>
      </header>

      {/* 3. BOTTOM CHAPTER INDEX BAR (Direct navigation to any month) */}
      <nav className={`unseen-chapter-dock ${isLightHeader ? "is-light" : "is-dark"}`} aria-label="2026 chapters">
        <button
          type="button"
          className={activeIdx === 0 ? "is-active" : ""}
          onClick={() => jumpToChapter("wrapped-intro")}
        >
          [INTRO]
        </button>
        {wrappedData.months.map((m, idx) => (
          <button
            key={m.slug}
            type="button"
            className={activeIdx === idx + 1 ? "is-active" : ""}
            onClick={() => jumpToChapter(`month-${m.slug}`)}
          >
            [{m.shortName}]
          </button>
        ))}
        <button
          type="button"
          className={activeIdx === 13 ? "is-active" : ""}
          onClick={() => jumpToChapter("wrapped-finale")}
        >
          [2026]
        </button>
        {isDesktopHoriz && (
          <div className="unseen-dock-progress" aria-hidden="true">
            <span ref={thumbRef} />
          </div>
        )}
      </nav>

      {/* 4. STORY HOLDER (Horizontal on Desktop >=1024px, Vertical on Mobile/Tablet) */}
      <div ref={holderRef} className={`unseen-story-holder ${loaderDone ? "is-entered" : ""}`}>
        {/* INTRO HERO */}
        <section id="wrapped-intro" className="unseen-intro">
          <UnseenAsciiWaveCanvas />
          <div className="unseen-intro-inner">
            <p className="unseen-intro-serif">
              <span className="unseen-swash">Y</span>ear <span className="unseen-swash">I</span>n{" "}
              <span className="unseen-swash">R</span>eview
            </p>
            <h1 className="unseen-intro-stack" aria-label="Twenty Twenty Six">
              <span>TWENTY</span>
              <span>TWENTY</span>
              <span>SIX</span>
            </h1>
            <div className="unseen-intro-pills">
              <span>[2026]</span>
              <span>[WRAPPED]</span>
              <span>[JENOVATE]</span>
            </div>
            <h2 className="unseen-intro-headline">ONE YEAR. 12 MONTHS. COUNTLESS POSSIBILITIES.</h2>
            <p className="unseen-intro-sub">
              2026 was more than just another year. It was a year of learning, growing, connecting and achieving
              together.
            </p>
            <div className="unseen-intro-actions">
              <button
                type="button"
                className="unseen-explore-btn"
                onClick={() => jumpToChapter("month-january")}
              >
                <span>[ EXPLORE YOUR YEAR ]</span>
                {isDesktopHoriz ? <ArrowRight size={16} /> : <ArrowDown size={16} />}
              </button>
            </div>
          </div>
          <div className="unseen-scroll-cue" aria-hidden="true">
            <span>[SCROLL]</span>
            <strong>This way {isDesktopHoriz ? "→" : "↓"}</strong>
            <small>To see the year we built.</small>
          </div>
        </section>

        {/* 12 MONTHLY CHAPTERS */}
        {wrappedData.months.map((month, idx) => (
          <MonthStorySection
            key={month.slug}
            month={month}
            idx={idx}
            allMonths={wrappedData.months}
            onJumpChapter={jumpToChapter}
          />
        ))}

        {/* YEAR-END FINALE */}
        <section id="wrapped-finale" className="unseen-outro" aria-labelledby="wrapped-finale-title">
          <UnseenAsciiWaveCanvas />
          <div className="unseen-outro-inner">
            <span className="unseen-mono-tag is-yellow">[2026_ANNUAL_FINALE]</span>
            <h2 id="wrapped-finale-title" className="unseen-outro-title">
              2026 WAS OUR YEAR.
            </h2>

            <div className="unseen-outro-stats">
              <div><small>Total Registrations</small><AnimatedCounter value={totals.totalRegistrations} /></div>
              <div><small>Active Students</small><AnimatedCounter value={totals.totalActiveStudents} /></div>
              <div><small>Active Mentors</small><AnimatedCounter value={totals.totalActiveMentors} /></div>
              <div><small>Courses Launched</small><AnimatedCounter value={totals.totalCoursesLaunched} /></div>
              <div><small>Course Enrollments</small><AnimatedCounter value={totals.totalCourseEnrollments} /></div>
              <div><small>Batches Created</small><AnimatedCounter value={totals.totalBatchesCreated} /></div>
              <div><small>Sessions Conducted</small><AnimatedCounter value={totals.totalSessionsConducted} /></div>
              <div><small>Learning Hours</small><AnimatedCounter value={totals.totalLearningHours} /></div>
              <div><small>Certificates Issued</small><AnimatedCounter value={totals.totalCertificatesIssued} /></div>
              <div><small>Achievements</small><AnimatedCounter value={totals.totalAchievements} /></div>
            </div>

            <div className="unseen-outro-chart" aria-label="2026 Annual Monthly Growth">
              {wrappedData.months.map((m) => {
                const val = m.newRegistrations ?? m.courseEnrollments ?? 0;
                const hPct = Math.max(10, Math.round((val / maxReg) * 100));
                return (
                  <button
                    key={m.slug}
                    type="button"
                    onClick={() => jumpToChapter(`month-${m.slug}`)}
                    className="unseen-outro-bar-btn"
                  >
                    <span className="unseen-outro-bar-val">{val}</span>
                    <div className="unseen-outro-bar-track">
                      <span style={{ height: `${hPct}%` }} />
                    </div>
                    <span className="unseen-outro-bar-lbl">{m.shortName}</span>
                  </button>
                );
              })}
            </div>

            <div className="unseen-outro-closing">
              <p className="unseen-outro-stay">
                <span className="unseen-swash">S</span>tay <span className="unseen-swash">T</span>uned
              </p>
              <h3>AND WE&apos;RE JUST GETTING STARTED.</h3>
              <p>
                Thank you to every student, mentor and team member who made 2026 unforgettable. Here&apos;s to
                learning, growing and achieving more together.
              </p>
              <div className="unseen-outro-brand">
                <JenovateLogo surface="light" className="wrapped-finale-logo" />
                <span>LET&apos;S LAND YOUR DREAM JOB TOGETHER.</span>
              </div>
              <div className="unseen-outro-ctas">
                <Link to="/courses" className="unseen-explore-btn">
                  [START LEARNING WITH US] <ArrowRight size={15} />
                </Link>
                <Link to="/" className="unseen-outline-btn">
                  [BACK TO HOMEPAGE]
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 5. INTERACTIVE BOTTOM SNOWDRIFT (Wrapped-only, wipeable with mouse/touch) */}
      <WrappedSnowDrift active={loaderDone} isDarkChapter={isLightHeader} />
    </div>
  );
}
