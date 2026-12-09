import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  ChevronDown,
  FileText,
  Grid2X2,
  GraduationCap,
  Home,
  Info,
  Code2,
  Cpu,
  Gauge,
  HardHat,
  TrendingUp,
  PanelsTopLeft,
  Menu,
  Search,
  Star,
  X,
} from "lucide-react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import JenovateLogo from "./JenovateLogo.jsx";
import OptimizedImage from "./OptimizedImage.jsx";
import heroPoster from "../assets/Build Skills That Move You.webp";
import heroLoopVideo from "../assets/uncap-hero-loop.mp4";
import { allCourses, courseCategories } from "../data/programs.js";
import { homepageHeroContent } from "../data/heroSlides.js";
import { getWhatsAppUrl } from "../data/jenovateData.js";
import "./LandingHero.css";
import { LandingSky } from "./SiteWeather.jsx";
import AllCoursesMegaMenu from "./AllCoursesMegaMenu.jsx";

const categories = courseCategories;
const categoryIcons = {
  "All Courses": Grid2X2,
  "Computer Science & IT": Code2,
  "Electronics & Communication Engineering": Cpu,
  "Mech & Civil Eng": Gauge,
  "Business & Finance Programs": TrendingUp,
  "Creative & Design Programs": PanelsTopLeft,
  "Life Sciences": GraduationCap,
};

function HeroSection() {
  const navigate = useNavigate();
  const [category, setCategory] = useState(categories[0]);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const menuCloseButtonRef = useRef(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeSearchIndex, setActiveSearchIndex] = useState(-1);
  const [playPreviewVideo, setPlayPreviewVideo] = useState(false);
  const courses = allCourses;
  const slide = homepageHeroContent;

  const allSearchOptions = [
    ...courseCategories.slice(1).map((cat) => ({ type: "category", label: cat, value: cat })),
    ...courses.map((c) => ({ type: "course", label: c.title, category: c.category, value: c.title })),
  ];

  const popularSuggestions = ["artificial-intelligence", "data-science", "python-programming", "ui-ux-design"]
    .map((id) => courses.find((course) => course.id === id))
    .filter(Boolean)
    .map((course) => ({ type: "course", label: course.title, category: course.category, value: course.title }));
  const suggestions = query.trim()
    ? allSearchOptions
        .filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()))
        .slice(0, 6)
    : popularSuggestions;

  useEffect(() => {
    if (!menuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleMenuKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    menuCloseButtonRef.current?.focus();
    window.addEventListener("keydown", handleMenuKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleMenuKeyDown);
      menuButtonRef.current?.focus();
    };
  }, [menuOpen]);

  function handleSelectSuggestion(item) {
    setSearchOpen(false);
    setActiveSearchIndex(-1);
    if (item.type === "category") {
      navigate(`/courses?category=${encodeURIComponent(item.value)}`);
    } else {
      navigate(`/courses?search=${encodeURIComponent(item.value)}`);
    }
  }

  function handleSearchSubmit() {
    setSearchOpen(false);
    setActiveSearchIndex(-1);
    if (query.trim()) {
      navigate(`/courses?search=${encodeURIComponent(query.trim())}`);
    } else if (category && category !== categories[0]) {
      navigate(`/courses?category=${encodeURIComponent(category)}`);
    } else {
      navigate("/courses");
    }
  }

  return (
    <div className="hero-shell mx-auto overflow-hidden" id="home">
      <LandingSky />
      <section className="visual-panel relative overflow-hidden" aria-label="Jenovate learning media">
        <div className="absolute inset-0 visual-grain" aria-hidden="true" />
        <div
          className="slide-photo-container slide-image-motion"
        >
          {playPreviewVideo ? (
            <video
              className="slide-photo-img hero-loop-video"
              src={heroLoopVideo}
              poster={heroPoster}
              aria-label="Jenovate learning program preview video"
              muted
              autoPlay
              loop
              playsInline
              preload="none"
            />
          ) : (
            <OptimizedImage
              className="slide-photo-img"
              src={heroPoster}
              alt="Students building practical career skills with Jenovate"
              width={1200}
              height={900}
              priority
              decoding="sync"
            />
          )}
          <button
            type="button"
            onClick={() => setPlayPreviewVideo((current) => !current)}
            className="absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#0f2342]/75 px-3.5 py-1.5 text-[11px] font-bold text-white backdrop-blur-md transition hover:bg-[#086bd8]"
            aria-pressed={playPreviewVideo}
          >
            {playPreviewVideo ? "Show image" : "Play preview"}
          </button>
          <div className="hero-visual-note" aria-hidden="true">
          <span className="hero-visual-note-kicker">JENOVATE / LEARNING IN ACTION</span>
          <span className="hero-visual-note-title">Learn by doing.<br />Build with <em>purpose.</em></span>
            <span className="hero-visual-note-meta"><span /> Guided lessons <i /> Hands-on projects</span>
          </div>
        </div>
      </section>

      <section className="content-panel relative flex min-h-[650px] flex-col px-5 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-6 xl:px-10">
        <header className="topbar flex items-center justify-between gap-3">
          <Link className="brand-lockup inline-flex shrink-0 items-center" to="/" aria-label="Jenovate home">
            <JenovateLogo className="h-12 w-auto max-w-[190px] object-contain object-left" />
          </Link>
          <div
            className="search-control relative flex min-w-0 flex-1 items-center rounded-xl border border-[#dfe4ea] bg-white"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setSearchOpen(false);
              }
            }}
          >
            <AllCoursesMegaMenu
              currentCategory={category}
              onSelectCategory={(catName) => {
                setCategory(catName);
                if (catName !== "All Courses") {
                  setQuery(catName);
                }
              }}
            />
            <span className="search-divider" />
            <Search size={16} className="ml-3 shrink-0 text-[#596d86]" aria-hidden="true" />
            <input
              id="home-course-search"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setActiveSearchIndex(-1); setSearchOpen(true); }}
              onFocus={() => { setSearchOpen(true); }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown" && suggestions.length) {
                  event.preventDefault();
                  setActiveSearchIndex((current) => (current + 1) % suggestions.length);
                }
                if (event.key === "ArrowUp" && suggestions.length) {
                  event.preventDefault();
                  setActiveSearchIndex((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
                }
                if (event.key === "Enter") {
                  const selected = activeSearchIndex >= 0 ? suggestions[activeSearchIndex] : query.trim() ? suggestions[0] : null;
                  if (selected) {
                    handleSelectSuggestion(selected);
                  } else {
                    handleSearchSubmit();
                  }
                }
                if (event.key === "Escape") setSearchOpen(false);
              }}
              placeholder="Search courses or skills..."
              aria-label="Search for a course"
              aria-autocomplete="list"
              aria-expanded={searchOpen}
              aria-controls="home-search-results"
              aria-activedescendant={activeSearchIndex >= 0 ? `home-search-option-${activeSearchIndex}` : undefined}
              className="min-w-0 flex-1 bg-transparent px-3 py-3 text-[14px] outline-none placeholder:text-[#687a90]"
            />
            {query && <button type="button" className="search-clear-button" onClick={() => { setQuery(""); setActiveSearchIndex(-1); setSearchOpen(true); }} aria-label="Clear course search"><X size={15} /></button>}
            <button type="button" className="search-submit-button" onClick={handleSearchSubmit} aria-label="Search courses"><ArrowRight size={17} /></button>
            {searchOpen && (
              <div id="home-search-results" className="search-suggestions absolute left-0 right-0 top-[calc(100%+8px)] z-30 rounded-2xl border border-[#dfe4ea] bg-white p-2.5 shadow-2xl" role="listbox" aria-label={query ? "Search suggestions" : "Popular searches"}>
                <p className="search-suggestions-heading">{query ? "Suggested matches" : "Popular searches"}</p>
                {suggestions.length ? suggestions.map((item, index) => (
                  <button
                    id={`home-search-option-${index}`}
                    key={`${item.type}-${item.label}`}
                    type="button"
                    role="option"
                    aria-selected={activeSearchIndex === index}
                    className={`search-suggestion ${activeSearchIndex === index ? "is-active" : ""}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveSearchIndex(index)}
                    onClick={() => handleSelectSuggestion(item)}
                  >
                    <span className="search-suggestion-copy"><strong>{item.label}</strong><small>{item.type === "category" ? "Browse learning field" : item.category.replace(/ Programs$/, "")}</small></span>
                    <ArrowRight size={15} />
                  </button>
                )) : <p className="search-no-results">No matches yet. Try a course title or learning field.</p>}
                <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={handleSearchSubmit} className="search-all-results">
                  {query.trim() ? `Search all programs for “${query.trim()}”` : "Browse all programs"}<ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
          <div className="relative flex items-center gap-2.5">
            <Link
              to="/lms/login"
              className="hidden sm:inline-flex min-h-[44px] shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-[#c5d6ec] bg-white px-4 text-[13px] font-bold text-[#086bd8] transition hover:border-[#0373FF] hover:bg-[#edf4ff]"
            >
              LMS Login
            </Link>
            <button ref={menuButtonRef} className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="main-navigation-drawer" aria-label={menuOpen ? "Close menu" : "Open menu"}>
              <span>Menu</span>{menuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </header>

        {menuOpen && createPortal(
          <div className="fixed inset-0 z-[100]">
            <button
              className="menu-drawer-backdrop absolute inset-0 bg-[#132744]/45 backdrop-blur-[2px]"
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
            />
            <aside
              id="main-navigation-drawer"
              className="menu-drawer-panel navigation-drawer-panel absolute inset-y-0 right-0 z-10 flex h-dvh w-[min(440px,92vw)] flex-col overflow-x-hidden overflow-y-auto overscroll-contain border-l border-[#e1e6ee] bg-[#fbfdff] px-6 pb-6 pt-5 shadow-2xl sm:px-8 sm:pb-8 sm:pt-7"
              role="dialog"
              aria-modal="true"
              aria-label="Jenovate navigation"
            >
              <div className="flex items-center justify-between border-b border-[#e1e6ee] pb-5">
                <Link to="/" onClick={() => setMenuOpen(false)} aria-label="Jenovate home" className="inline-flex items-center">
                  <JenovateLogo className="h-12 w-auto max-w-[190px] object-contain object-left" />
                </Link>
                <button
                  ref={menuCloseButtonRef}
                  className="grid size-11 place-items-center rounded-full border border-[#dfe4ea] bg-white text-[#272f3b] transition hover:border-[#086bd8] hover:text-[#086bd8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8]"
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="px-2 pb-1 pt-6">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7185a0]">Jenovate / NAVIGATION</span>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#10254a]">Make room to grow.</h2>
              </div>
              <p className="mb-3 mt-8 px-2 text-[12px] font-bold uppercase tracking-[0.16em] text-[#7185a0]">Explore Jenovate</p>
              <nav className="grid gap-2" aria-label="Main navigation">
                <Link onClick={() => setMenuOpen(false)} to="/lms/login" className="group flex min-h-16 items-center gap-3.5 rounded-2xl border border-[#dce6f4] bg-[#edf4ff]/60 px-3.5 transition hover:border-[#086bd8] hover:bg-[#edf4ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8]">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#086bd8] text-white"><GraduationCap size={20} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-bold text-[#10254a]">LMS Portal Login</span>
                    <span className="mt-0.5 block text-[13px] text-[#596d86]">Student, Mentor &amp; Admin Portal</span>
                  </span>
                  <ChevronRight size={18} className="text-[#086bd8] transition group-hover:translate-x-0.5" />
                </Link>
                <Link onClick={() => setMenuOpen(false)} to="/" className="group flex min-h-16 items-center gap-3.5 rounded-2xl border border-transparent px-3.5 transition hover:border-[#e1e6ee] hover:bg-[#f0f3f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8]">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#ebf3fd] text-[#086bd8]"><Home size={20} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-bold text-[#10254a]">Home</span>
                    <span className="mt-0.5 block text-[13px] text-[#596d86]">Discover Jenovate ecosystem</span>
                  </span>
                  <ChevronRight size={18} className="text-[#687a90] transition group-hover:translate-x-0.5 group-hover:text-[#086bd8]" />
                </Link>
                <Link onClick={() => setMenuOpen(false)} to="/career-packs" className="group flex min-h-16 items-center gap-3.5 rounded-2xl border border-transparent px-3.5 transition hover:border-[#e1e6ee] hover:bg-[#f0f3f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8]">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e3ebf7] text-[#8a5a25]"><BriefcaseBusiness size={20} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-bold text-[#10254a]">Career Packs</span>
                    <span className="mt-0.5 block text-[13px] text-[#596d86]">Choose a guided path or build your own</span>
                  </span>
                  <ChevronRight size={18} className="text-[#687a90] transition group-hover:translate-x-0.5 group-hover:text-[#086bd8]" />
                </Link>
                <Link onClick={() => setMenuOpen(false)} to="/courses" className="group flex min-h-16 items-center gap-3.5 rounded-2xl border border-transparent px-3.5 transition hover:border-[#e1e6ee] hover:bg-[#f0f3f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8]">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#ebf3ff] text-[#275887]"><BookOpen size={20} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-bold text-[#10254a]">Explore Courses</span>
                    <span className="mt-0.5 block text-[13px] text-[#596d86]">Find your next career skill</span>
                  </span>
                  <ChevronRight size={18} className="text-[#687a90] transition group-hover:translate-x-0.5 group-hover:text-[#086bd8]" />
                </Link>
                <Link onClick={() => setMenuOpen(false)} to="/launchpad" className="group flex min-h-16 items-center gap-3.5 rounded-2xl border border-transparent px-3.5 transition hover:border-[#e1e6ee] hover:bg-[#f0f3f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8]">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e3ebf7] text-[#8a5a25]"><Star size={20} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-bold text-[#10254a]">Launchpad</span>
                    <span className="mt-0.5 block text-[13px] text-[#596d86]">Basics, Pro &amp; Advanced career bundles</span>
                  </span>
                  <ChevronRight size={18} className="text-[#687a90] transition group-hover:translate-x-0.5 group-hover:text-[#086bd8]" />
                </Link>
                <Link onClick={() => setMenuOpen(false)} to="/mentors" className="group flex min-h-16 items-center gap-3.5 rounded-2xl border border-transparent px-3.5 transition hover:border-[#e1e6ee] hover:bg-[#f0f3f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8]">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#ebf3fd] text-[#086bd8]"><GraduationCap size={20} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-bold text-[#10254a]">Mentors</span>
                    <span className="mt-0.5 block text-[13px] text-[#596d86]">Learn from 120+ industry practitioners</span>
                  </span>
                  <ChevronRight size={18} className="text-[#687a90] transition group-hover:translate-x-0.5 group-hover:text-[#086bd8]" />
                </Link>
                <Link onClick={() => setMenuOpen(false)} to="/resume-builder" className="group flex min-h-16 items-center gap-3.5 rounded-2xl border border-transparent px-3.5 transition hover:border-[#e1e6ee] hover:bg-[#f0f3f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8]">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e3ebf7] text-[#8a5a25]"><FileText size={20} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-bold text-[#10254a]">Resume Builder</span>
                    <span className="mt-0.5 block text-[13px] text-[#596d86]">Create and download an ATS-friendly resume</span>
                  </span>
                  <ChevronRight size={18} className="text-[#687a90] transition group-hover:translate-x-0.5 group-hover:text-[#086bd8]" />
                </Link>
                <Link onClick={() => setMenuOpen(false)} to="/campus-ambassador" className="group flex min-h-16 items-center gap-3.5 rounded-2xl border border-transparent px-3.5 transition hover:border-[#e1e6ee] hover:bg-[#f0f3f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8]">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#ebf3fd] text-[#086bd8]"><GraduationCap size={20} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-bold text-[#10254a]">Campus Ambassador</span>
                    <span className="mt-0.5 block text-[13px] text-[#596d86]">Bring career learning to your campus</span>
                  </span>
                  <ChevronRight size={18} className="text-[#687a90] transition group-hover:translate-x-0.5 group-hover:text-[#086bd8]" />
                </Link>
                <Link onClick={() => setMenuOpen(false)} to="/about" className="group flex min-h-16 items-center gap-3.5 rounded-2xl border border-transparent px-3.5 transition hover:border-[#e1e6ee] hover:bg-[#f0f3f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8]">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#eaf0f4] text-[#345b73]"><Info size={20} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-bold text-[#10254a]">About Us</span>
                    <span className="mt-0.5 block text-[13px] text-[#596d86]">Our learning community</span>
                  </span>
                  <ChevronRight size={18} className="text-[#687a90] transition group-hover:translate-x-0.5 group-hover:text-[#086bd8]" />
                </Link>
              </nav>

              <div className="mt-auto border-t border-[#e1e6ee] pt-5">
                <p className="mb-3 flex items-center gap-2 text-xs font-medium text-[#425571]"><BriefcaseBusiness size={15} className="text-[#086bd8]" />Support for your next career move</p>
                <a href={getWhatsAppUrl("Hi Jenovate team, I want to book free career counseling.")} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className="group flex min-h-12 items-center justify-between rounded-full bg-[#086bd8] px-5 text-[14.5px] font-semibold text-white transition hover:bg-[#0557b5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8] focus-visible:ring-offset-2">
                  Book Free Counseling
                  <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </a>
              </div>
            </aside>
          </div>,
          document.body,
        )}

        <div className="hero-copy slide-content-motion">
          <div className="review-line mb-5 flex items-center gap-2.5">
            <span className="rating-pill"><Star size={13} fill="currentColor" />{slide.rating}</span>
            <span className="hero-rating-caption">{slide.eyebrow}</span>
          </div>
          <h1 className="max-w-[720px] font-display text-[clamp(2.6rem,4.4vw,4.3rem)] font-extrabold leading-[1.12] tracking-[-0.045em] text-[#10254a]">{slide.headlineTop}<br /><span className="hero-headline-accent">{slide.headlineBottom}</span></h1>
          <p className="mt-5 max-w-[600px] text-[16px] leading-[1.7] text-[#54657d] sm:text-[17px]">{slide.description}</p>
          <div className="hero-program-actions mt-8">
            <Link id="course-cta" className="primary-button group" to="/courses">
              {slide.primaryCta} <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              className="free-course-button"
              href={getWhatsAppUrl("Hi, I want to find the right Jenovate program for me.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <BookOpen size={18} aria-hidden="true" />
              {slide.secondaryCta}
            </a>
          </div>
        </div>

        <footer className="hero-footer">
          <span className="hero-footer-index" aria-hidden="true">01</span>
          <p className="hero-footer-copy">
            <span>THE Jenovate APPROACH</span>
            {slide.noteTop} {slide.noteBottom}
          </p>
          <span className="hero-footer-tag"><BookOpen size={15} /> LEARN · BUILD · GROW</span>
        </footer>
      </section>
    </div>
  );
}

export default HeroSection;
