import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import step1Image from "../assets/Small Lessons · Big Momentum.webp";
import step2Image from "../assets/Find Your Focus · Go Further.webp";
import step3Image from "../assets/Stay Curious · Keep Growing.webp";
import step4Image from "../assets/Build Skills That Move You.webp";
import "./LearningJourneySection.css";

const steps = [
  {
    tag: "Foundation",
    headline: "Start with clarity",
    image: step1Image,
    alt: "Short lessons that build learning momentum",
    description: "Follow a guided step-by-step learning journey designed to take you from beginner to confident learner.",
    benefits: ["Guided learning path", "Real project-based learning", "Completion certificate"],
  },
  {
    tag: "Mastery",
    headline: "Learn on your schedule",
    image: step2Image,
    alt: "Focused lessons built around your goals and schedule",
    description: "Learn practical skills through focused lessons that fit your goals and your schedule.",
    benefits: ["Short, focused lessons", "Learn at your own pace", "Track your progress"],
  },
  {
    tag: "Projects",
    headline: "Build proof of skill",
    image: step3Image,
    alt: "Hands-on projects to build real-world confidence",
    description: "Put new ideas into practice with projects made to build real-world confidence.",
    benefits: ["Hands-on projects", "Useful feedback", "Portfolio-ready work"],
  },
  {
    tag: "Launch",
    headline: "Step into your career",
    image: step4Image,
    alt: "Career-ready skills and recognized certificate",
    description: "Finish with skills you can show, share, and take into your next opportunity.",
    benefits: ["Recognized certificate", "Share your achievement", "Plan your next step"],
  },
];

function LearningJourneySection() {
  const sectionRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      if (window.innerWidth < 980) return;

      const rect = section.getBoundingClientRect();
      const scrollableDistance = section.offsetHeight - window.innerHeight;
      if (scrollableDistance <= 40) return;

      const raw = -rect.top / scrollableDistance;
      const clamped = Math.max(0, Math.min(1, raw));
      setScrollProgress(clamped);

      const nextStep = Math.min(steps.length - 1, Math.floor(clamped * steps.length));
      setActiveStep((prev) => (prev === nextStep ? prev : nextStep));
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleSelectStep = (index) => {
    const bounded = Math.max(0, Math.min(steps.length - 1, index));
    setActiveStep(bounded);
    const section = sectionRef.current;
    if (!section || window.innerWidth < 980) return;

    const scrollableDistance = section.offsetHeight - window.innerHeight;
    if (scrollableDistance <= 40) return;

    const sectionTop = window.scrollY + section.getBoundingClientRect().top;
    const targetProgress = (bounded + 0.15) / steps.length;
    window.scrollTo({
      top: sectionTop + scrollableDistance * Math.min(0.95, targetProgress),
      behavior: "smooth",
    });
  };

  const step = steps[activeStep];

  return (
    <section
      ref={sectionRef}
      className="learning-journey-section"
      id="learning-journey"
      aria-label="Learning journey"
      style={{ "--journey-progress": scrollProgress }}
    >
      <div className="learning-journey-sticky">
        <div className="journey-section-intro">
          <span className="journey-eyebrow">
            <Sparkles size={13} /> GUIDED LEARNING EXPERIENCE
          </span>
          <h2 className="journey-section-title">How Jenovate Takes You From Zero to Hired</h2>
        </div>

        <div className="learning-journey-layout">
          <div className="journey-visual">
            {steps.map((item, idx) => (
              <img
                key={idx}
                className={`journey-image ${activeStep === idx ? "is-active" : ""}`}
                src={item.image}
                alt={item.alt}
                loading={idx === 0 ? "eager" : "lazy"}
              />
            ))}
            <div className="journey-visual-overlay" aria-hidden="true" />
            <div className="journey-visual-badge">
              <span>STEP {String(activeStep + 1).padStart(2, "0")} / 0{steps.length}</span>
              <strong>{step.tag}</strong>
            </div>
            <div className="journey-visual-bottom">
              <div>
                <p className="journey-visual-kicker">Jenovate Experience</p>
                <h3 className="journey-visual-heading">{step.headline}</h3>
              </div>
              <button
                type="button"
                className="journey-visual-next-btn"
                onClick={() => handleSelectStep((activeStep + 1) % steps.length)}
                aria-label="Next learning step"
              >
                <ArrowRight size={20} />
              </button>
            </div>
          </div>

          <div className="journey-content">
            <div className="journey-header-row">
              <nav className="journey-steps" aria-label="Learning journey steps">
                {steps.map((item, index) => (
                  <button
                    className={`journey-step-pill ${activeStep === index ? "is-active" : ""}`}
                    key={item.tag}
                    type="button"
                    onClick={() => handleSelectStep(index)}
                    aria-label={`Step ${index + 1}: ${item.tag}`}
                    aria-current={activeStep === index ? "step" : undefined}
                  >
                    <span className="journey-step-num">{String(index + 1).padStart(2, "0")}</span>
                    <span className="journey-step-label">{item.tag}</span>
                  </button>
                ))}
              </nav>
            </div>

            <div className="journey-progress-track" aria-hidden="true">
              <span
                className="journey-progress-fill"
                style={{ width: `${((activeStep + 1) / steps.length) * 100}%` }}
              />
            </div>

            <div className="journey-copy-mask">
              <h3 className="journey-description" key={activeStep}>{step.description}</h3>
            </div>

            <ul className="journey-benefit-cards" key={`benefits-${activeStep}`}>
              {step.benefits.map((benefit, idx) => (
                <li className="journey-benefit-card" key={benefit} style={{ animationDelay: `${idx * 65}ms` }}>
                  <span className="journey-benefit-icon">
                    <CheckCircle2 size={17} />
                  </span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="journey-footer-actions">
              <div className="journey-nav-arrows">
                <button
                  type="button"
                  className="journey-arrow-btn"
                  onClick={() => handleSelectStep(activeStep - 1)}
                  disabled={activeStep === 0}
                  aria-label="Previous step"
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  type="button"
                  className="journey-arrow-btn"
                  onClick={() => handleSelectStep(activeStep + 1)}
                  disabled={activeStep === steps.length - 1}
                  aria-label="Next step"
                >
                  <ArrowRight size={16} />
                </button>
              </div>
              <Link className="journey-cta" to="/courses">
                Get a free counselling <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LearningJourneySection;
