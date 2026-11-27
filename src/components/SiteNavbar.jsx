import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  ChevronRight,
  FileText,
  GraduationCap,
  Home,
  Info,
  Mail,
  Menu,
  MessageSquareQuote,
  Rocket,
  UsersRound,
  X,
} from "lucide-react";
import { createPortal } from "react-dom";
import { Link, NavLink } from "react-router-dom";
import brandAssets from "../data/brandAssets.js";
import { getWhatsAppUrl } from "../data/jenovateData.js";
import "./SiteNavbar.css";

const desktopLinks = [
  { label: "Courses", to: "/courses" },
  { label: "Launchpad", to: "/launchpad" },
  { label: "Mentors", to: "/mentors" },
  { label: "Campus Ambassador", to: "/campus-ambassador" },
  { label: "About Us", to: "/about" },
  { label: "Contact", to: "/contact" },
];

function SiteNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    closeButtonRef.current?.focus();
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      menuButtonRef.current?.focus();
    };
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <header className="site-navbar">
        <Link to="/" className="site-navbar-brand" aria-label="Jenovate home">
          <img
            src={brandAssets.logo}
            alt={brandAssets.logoAlt}
            width={brandAssets.logoWidth}
            height={brandAssets.logoHeight}
            className="site-navbar-logo"
          />
        </Link>

        <nav className="site-navbar-desktop-links" aria-label="Primary navigation">
          {desktopLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `site-navbar-link ${isActive ? "is-active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="site-navbar-actions">
          <Link to="/launchpad" className="site-navbar-cta-pill">
            <span>Join Launchpad</span>
            <ArrowRight size={14} />
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            className="site-navbar-menu-btn"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-controls="site-navigation-drawer"
            aria-label="Open navigation menu"
          >
            <Menu size={17} />
            <span>Menu</span>
          </button>
        </div>
      </header>

      {menuOpen && createPortal(
        <div className="site-drawer-layer">
          <button className="site-drawer-backdrop" type="button" onClick={closeMenu} aria-label="Close navigation menu" />
          <aside id="site-navigation-drawer" className="site-drawer-panel navigation-drawer-panel" role="dialog" aria-modal="true" aria-label="Jenovate navigation">
            <div className="site-drawer-topline">
              <Link to="/" onClick={closeMenu} className="site-navbar-brand" aria-label="Jenovate home">
                <img
                  src={brandAssets.logo}
                  alt={brandAssets.logoAlt}
                  width={brandAssets.logoWidth}
                  height={brandAssets.logoHeight}
                  className="site-navbar-logo"
                />
              </Link>
              <button ref={closeButtonRef} className="site-drawer-close" type="button" onClick={closeMenu} aria-label="Close navigation menu">
                <X size={18} />
              </button>
            </div>

            <div className="site-drawer-intro">
              <span>Jenovate / NAVIGATION</span>
              <h2>Built for Gen Z.<br />Designed for Growth.</h2>
            </div>

            <nav className="site-drawer-links" aria-label="Main navigation">
              <Link onClick={closeMenu} to="/" className="site-drawer-link">
                <span className="site-drawer-icon is-lilac"><Home size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Home</strong><small>Discover Jenovate</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/courses" className="site-drawer-link">
                <span className="site-drawer-icon is-green"><BookOpen size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Courses</strong><small>Explore outcome-driven programs</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/launchpad" className="site-drawer-link">
                <span className="site-drawer-icon is-amber"><Rocket size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Launchpad</strong><small>Basics, Pro &amp; Advanced career bundles</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/mentors" className="site-drawer-link">
                <span className="site-drawer-icon is-blue"><UsersRound size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Mentors</strong><small>Learn from 120+ industry practitioners</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/career-packs" className="site-drawer-link">
                <span className="site-drawer-icon is-amber"><BriefcaseBusiness size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Career Packs</strong><small>Choose a guided path or build your own</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/resume-builder" className="site-drawer-link">
                <span className="site-drawer-icon is-green"><FileText size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Resume Builder</strong><small>Create and download an ATS-friendly resume</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/campus-ambassador" className="site-drawer-link">
                <span className="site-drawer-icon is-lilac"><GraduationCap size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Campus Ambassador</strong><small>Lead your campus with Jenovate</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/testimonials" className="site-drawer-link">
                <span className="site-drawer-icon is-blue"><MessageSquareQuote size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Testimonials</strong><small>Words from our learners</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/about" className="site-drawer-link">
                <span className="site-drawer-icon is-blue"><Info size={18} /></span>
                <span className="site-drawer-link-copy"><strong>About Us</strong><small>Turning curiosity into capability</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/contact" className="site-drawer-link">
                <span className="site-drawer-icon is-lilac"><Mail size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Contact Us</strong><small>Bengaluru office &amp; WhatsApp support</small></span>
                <ChevronRight size={17} />
              </Link>
            </nav>

            <div className="site-drawer-bottom">
              <div className="site-drawer-support"><BriefcaseBusiness size={17} /><span>Support for your next career move</span></div>
              <a
                href={getWhatsAppUrl("Hi Jenovate team, I want to book free career counseling.")}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMenu}
                className="site-drawer-cta"
              >
                Book Free Counseling <ArrowRight size={17} />
              </a>
            </div>
          </aside>
        </div>,
        document.body,
      )}
    </>
  );
}

export default SiteNavbar;
