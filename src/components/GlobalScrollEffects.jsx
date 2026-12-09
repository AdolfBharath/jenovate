import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useLocation } from "react-router-dom";

function GlobalScrollEffects() {
  const { pathname } = useLocation();
  const progressBarRef = useRef(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [showTopBtn, setShowTopBtn] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    let rafId = 0;

    const parallaxNodes = Array.from(
      document.querySelectorAll(
        ".community-inner, .uncap-ai-showcase-visual, .uncap-featured-device, .career-steps-grid, .alumni-logo-row",
      ),
    );

    const updateScrollMetrics = () => {
      rafId = 0;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.max(0, Math.min(1, scrollY / docHeight)) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
      document.documentElement.style.setProperty("--page-scroll", progress.toFixed(4));
      document.documentElement.style.setProperty("--hero-parallax", `${Math.min(72, scrollY * 0.14).toFixed(1)}px`);
      document.documentElement.style.setProperty("--hero-scale", `${(1 + Math.min(0.06, scrollY * 0.00012)).toFixed(4)}`);

      const pct = Math.round(progress * 100);
      setScrollPct((prev) => (prev === pct ? prev : pct));
      setShowTopBtn((prev) => {
        const next = scrollY > 360;
        return prev === next ? prev : next;
      });

      if (!reducedMotion) {
        const vh = window.innerHeight || 800;
        parallaxNodes.forEach((node) => {
          const rect = node.getBoundingClientRect();
          const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
          const clamped = Math.max(-1, Math.min(1, centerOffset));
          node.style.setProperty("--scroll-shift", `${(clamped * -18).toFixed(1)}px`);
        });
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScrollMetrics);
    };

    updateScrollMetrics();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    if (reducedMotion || !("IntersectionObserver" in window)) {
      return () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        if (rafId) window.cancelAnimationFrame(rafId);
      };
    }

    const selector = [
      "main > section",
      "main > article",
      "main section",
      "footer",
      ".career-pack-card",
      ".mentor-card",
      ".testimonial-card",
      ".faq-item",
    ].join(", ");

    const targets = Array.from(document.querySelectorAll(selector)).filter((el) => {
      if (el.closest(".scroll-reveal")) return false;
      if (el.closest(".learning-journey-section")) return false;
      if (el.closest(".hero-shell")) return false;
      if (el.classList.contains("hero-shell")) return false;
      return true;
    });

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.88) {
        el.classList.add("unlox-scroll-target", "is-revealed");
      } else {
        el.classList.add("unlox-scroll-target");
        el.classList.remove("is-revealed");
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    targets.forEach((el) => {
      if (!el.classList.contains("is-revealed")) {
        observer.observe(el);
      }
    });

    const safetyTimer = window.setTimeout(() => {
      targets.forEach((el) => el.classList.add("is-revealed"));
    }, 2400);

    return () => {
      window.clearTimeout(safetyTimer);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="site-scroll-progress-track" aria-hidden="true">
        <span ref={progressBarRef} className="site-scroll-progress-bar" />
      </div>
      <button
        type="button"
        onClick={scrollToTop}
        className={`site-scroll-top-pill ${showTopBtn ? "is-visible" : ""}`}
        aria-label={`Scroll back to top (${scrollPct}% read)`}
      >
        <span className="site-scroll-top-pct">{scrollPct}%</span>
        <span className="site-scroll-top-icon">
          <ArrowUp size={15} />
        </span>
      </button>
    </>
  );
}

export default GlobalScrollEffects;
