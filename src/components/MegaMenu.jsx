import { useEffect } from "react";
import {
  ArrowRight,
  Bot,
  Code2,
  Briefcase,
  Compass,
  Cpu,
  Gauge,
  GraduationCap,
  HardHat,
  Home,
  MessageSquare,
  PanelsTopLeft,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import brandLogo from "../../logo/logonew.png";
import { programGroups } from "../data/programs.js";
import "./MegaMenu.css";

const domainIcons = {
  "Computer Science & IT": Code2,
  "Electronics & Communication Engineering": Cpu,
  "Mech & Civil Eng": Gauge,
  "Business & Finance Programs": TrendingUp,
  "Creative & Design Programs": PanelsTopLeft,
  "Life Sciences": GraduationCap,
};

function MegaMenu({ isOpen, onClose }) {
  const navigate = useNavigate();

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    }
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleNavigateCategory(catName) {
    onClose();
    navigate(`/courses?category=${encodeURIComponent(catName)}`);
  }

  function handleAnchorClick(path) {
    onClose();
    if (path.startsWith("/#")) {
      const hash = path.replace("/#", "");
      if (window.location.pathname !== "/") {
        navigate(`/${path.substring(1)}`);
      } else {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
    }
  }

  return (
    <>
      <div
        className="mega-menu-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="mega-menu-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation Menu"
      >
        {/* Header */}
        <header className="mega-menu-header">
          <div className="mega-menu-brand">
            <Link to="/" onClick={onClose} aria-label="Jenovate Home">
              <img src={brandLogo} alt="Jenovate" className="mega-menu-logo" />
            </Link>
            <span className="mega-menu-badge">
              <Sparkles size={12} fill="currentColor" />
              Portal
            </span>
          </div>
          <button
            type="button"
            className="mega-menu-close"
            onClick={onClose}
            aria-label="Close menu (Esc)"
            title="Close menu"
          >
            <X size={18} />
          </button>
        </header>

        {/* Content Body */}
        <div className="mega-menu-body">
          {/* Quick Page Links */}
          <section aria-labelledby="mega-nav-title">
            <h3 id="mega-nav-title" className="mega-section-title">
              Main Exploration
            </h3>
            <div className="mega-nav-grid">
              <Link to="/" className="mega-nav-card" onClick={onClose}>
                <span className="mega-nav-icon">
                  <Home size={18} />
                </span>
                <div className="mega-nav-text">
                  <span className="mega-nav-title">Home</span>
                  <span className="mega-nav-desc">Front page &amp; highlights</span>
                </div>
              </Link>

              <Link to="/courses" className="mega-nav-card" onClick={onClose}>
                <span className="mega-nav-icon">
                  <GraduationCap size={18} />
                </span>
                <div className="mega-nav-text">
                  <span className="mega-nav-title">
                    All Courses <span className="mega-nav-count-badge">28</span>
                  </span>
                  <span className="mega-nav-desc">Complete catalog</span>
                </div>
              </Link>

              <a
                href="#learning-journey"
                className="mega-nav-card"
                onClick={() => handleAnchorClick("/#learning-journey")}
              >
                <span className="mega-nav-icon">
                  <Compass size={18} />
                </span>
                <div className="mega-nav-text">
                  <span className="mega-nav-title">Learning Journey</span>
                  <span className="mega-nav-desc">4-step milestone path</span>
                </div>
              </a>

              <a
                href="#career-steps"
                className="mega-nav-card"
                onClick={() => handleAnchorClick("/#career-steps")}
              >
                <span className="mega-nav-icon">
                  <Briefcase size={18} />
                </span>
                <div className="mega-nav-text">
                  <span className="mega-nav-title">Career Roadmap</span>
                  <span className="mega-nav-desc">Placement blueprint</span>
                </div>
              </a>

              <a
                href="#learner-stories"
                className="mega-nav-card"
                onClick={() => handleAnchorClick("/#learner-stories")}
              >
                <span className="mega-nav-icon">
                  <MessageSquare size={18} />
                </span>
                <div className="mega-nav-text">
                  <span className="mega-nav-title">Learner Stories</span>
                  <span className="mega-nav-desc">Placement reviews</span>
                </div>
              </a>

              <a
                href="#community-title"
                className="mega-nav-card"
                onClick={() => handleAnchorClick("/#community-title")}
              >
                <span className="mega-nav-icon">
                  <Users size={18} />
                </span>
                <div className="mega-nav-text">
                  <span className="mega-nav-title">Community</span>
                  <span className="mega-nav-desc">25,000+ learners</span>
                </div>
              </a>
            </div>
          </section>

          {/* 4 Program Domains */}
          <section aria-labelledby="mega-domains-title">
            <h3 id="mega-domains-title" className="mega-section-title">
              Programs By Learning Field (28 Courses)
            </h3>
            <div className="mega-domains-grid">
              {programGroups.map((group) => {
                const DomainIcon = domainIcons[group.name] || Bot;
                const sampleCourses = group.programs.slice(0, 3).map((p) => p.title).join(", ");
                return (
                  <button
                    type="button"
                    key={group.name}
                    className={`mega-domain-card tone-${group.tone}`}
                    onClick={() => handleNavigateCategory(group.name)}
                  >
                    <div className="mega-domain-top">
                      <span className="mega-domain-icon">
                        <DomainIcon size={16} strokeWidth={1.8} />
                      </span>
                      <span className="mega-domain-count">
                        {group.programs.length} Courses →
                      </span>
                    </div>
                    <p className="mega-domain-name">{group.name}</p>
                    <p className="mega-domain-samples">
                      {sampleCourses}, &amp; more
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Talk to Mentor Banner */}
          <div className="mega-advisor-banner">
            <div className="mega-advisor-copy">
              <h4>Talk to Our Career Mentors</h4>
              <p>Get personalized advice on which course fits your ambitions.</p>
            </div>
            <a
              href="https://wa.me/919579598632?text=Hi%20Jenovate%20team%2C%20I%27d%20like%20advice%20on%20which%20course%20fits%20my%20goals."
              target="_blank"
              rel="noopener noreferrer"
              className="mega-advisor-btn"
              onClick={onClose}
            >
              Get Guidance <ArrowRight size={14} />
            </a>
          </div>

          {/* Trust Highlights */}
          <div className="mega-highlights">
            <span>
              <Star size={13} fill="currentColor" className="text-[#e29933]" />
              4.9/5 Rating
            </span>
            <span>50,000+ Students</span>
            <span>100% Placement Support</span>
          </div>
        </div>

        {/* Footer */}
        <footer className="mega-menu-footer">
          <span>Skill-focused learning for real careers</span>
          <Link to="/courses" onClick={onClose}>
            View Catalog →
          </Link>
        </footer>
      </aside>
    </>
  );
}

export default MegaMenu;
