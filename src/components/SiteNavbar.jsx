import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, BriefcaseBusiness, ChevronRight, FileText, GraduationCap, Home, Info, Menu, X } from "lucide-react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import brandLogo from "../../logo/logonew.png";
import "./SiteNavbar.css";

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
          <img src={brandLogo} alt="Jenovate" className="site-navbar-logo" />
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
      </header>

      {menuOpen && createPortal(
        <div className="site-drawer-layer">
          <button className="site-drawer-backdrop" type="button" onClick={closeMenu} aria-label="Close navigation menu" />
          <aside id="site-navigation-drawer" className="site-drawer-panel navigation-drawer-panel" role="dialog" aria-modal="true" aria-label="Jenovate navigation">
            <div className="site-drawer-topline">
              <Link to="/" onClick={closeMenu} className="site-navbar-brand" aria-label="Jenovate home">
                <img src={brandLogo} alt="Jenovate" className="site-navbar-logo" />
              </Link>
              <button ref={closeButtonRef} className="site-drawer-close" type="button" onClick={closeMenu} aria-label="Close navigation menu">
                <X size={18} />
              </button>
            </div>

            <div className="site-drawer-intro">
              <span>Jenovate / NAVIGATION</span>
              <h2>Make room to grow.</h2>
            </div>

            <nav className="site-drawer-links" aria-label="Main navigation">
              <Link onClick={closeMenu} to="/" className="site-drawer-link">
                <span className="site-drawer-icon is-lilac"><Home size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Home</strong><small>Discover Jenovate</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/career-packs" className="site-drawer-link">
                <span className="site-drawer-icon is-amber"><BriefcaseBusiness size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Career Packs</strong><small>Choose a guided path or build your own</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/courses" className="site-drawer-link">
                <span className="site-drawer-icon is-green"><BookOpen size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Explore Programs</strong><small>Find your next skill</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/resume-builder" className="site-drawer-link">
                <span className="site-drawer-icon is-amber"><FileText size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Resume Builder</strong><small>Create and download an ATS-friendly resume</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/campus-ambassador" className="site-drawer-link">
                <span className="site-drawer-icon is-lilac"><GraduationCap size={18} /></span>
                <span className="site-drawer-link-copy"><strong>Campus Ambassador</strong><small>Bring career learning to your campus</small></span>
                <ChevronRight size={17} />
              </Link>
              <Link onClick={closeMenu} to="/about" className="site-drawer-link">
                <span className="site-drawer-icon is-blue"><Info size={18} /></span>
                <span className="site-drawer-link-copy"><strong>About Us</strong><small>Our learning community</small></span>
                <ChevronRight size={17} />
              </Link>
            </nav>

            <div className="site-drawer-bottom">
              <div className="site-drawer-support"><BriefcaseBusiness size={17} /><span>Support for your next career move</span></div>
              <a href="https://wa.me/918904626494" target="_blank" rel="noopener noreferrer" onClick={closeMenu} className="site-drawer-cta">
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
