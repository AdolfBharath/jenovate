import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  Briefcase,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  Code2,
  Cpu,
  Gauge,
  Grid2X2,
  HardHat,
  Network,
  PanelsTopLeft,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Terminal,
  TrendingUp,
  X,
} from "lucide-react";
import { allCourses, programGroups } from "../data/programs.js";
import { programArtwork } from "../data/programArtwork.js";
import "./AllCoursesMegaMenu.css";

// Category metadata and matching icons
const CATEGORY_LIST = [
  {
    id: "all",
    label: "All Courses",
    dataName: "All Courses",
    count: 28,
    icon: Grid2X2,
  },
  {
    id: "cs",
    label: "Computer Science & IT",
    dataName: "Computer Science & IT",
    count: 9,
    icon: Code2,
  },
  {
    id: "ece",
    label: "Electronics & Communication",
    dataName: "Electronics & Communication Engineering",
    count: 3,
    icon: Cpu,
  },
  {
    id: "mech-civil",
    label: "Mech & Civil Eng",
    dataName: "Mech & Civil Eng",
    count: 5,
    icon: Gauge,
  },
  {
    id: "business",
    label: "Business & Finance",
    dataName: "Business & Finance Programs",
    count: 5,
    icon: TrendingUp,
  },
  {
    id: "design",
    label: "Creative & Design",
    dataName: "Creative & Design Programs",
    count: 5,
    icon: PanelsTopLeft,
  },
  {
    id: "life-sciences",
    label: "Life Sciences",
    dataName: "Life Sciences",
    count: 7,
    icon: BriefcaseBusiness,
  },
];

// Featured course per category
const FEATURED_COURSES = {
  "All Courses": {
    title: "Full Stack Development",
    subtitle: "Build production-ready applications with modern web stacks",
    tag: "High Demand",
    url: "/courses?category=Computer+Science+%26+IT",
    thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=160&h=160&q=80",
  },
  "Computer Science & IT": {
    title: "Full Stack Development",
    subtitle: "Build production-ready applications with real capstones",
    tag: "High Demand",
    url: "/courses?category=Computer+Science+%26+IT",
    thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=160&h=160&q=80",
  },
  "Electronics & Communication Engineering": {
    title: "Embedded Systems & IoT",
    subtitle: "Hardware-to-cloud architectures & firmware development",
    tag: "Top Rated",
    url: "/programs/embedded-systems",
    thumbnail: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=160&h=160&q=80",
  },
  "Mech & Civil Eng": {
    title: "Hybrid Electric Vehicle Tech",
    subtitle: "Master next-gen EV powertrain design & simulation",
    tag: "EV Specialization",
    url: "/programs/hybrid-electric-vehicle",
    thumbnail: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=160&h=160&q=80",
  },
  "Business & Finance Programs": {
    title: "Financial Analytics & Markets",
    subtitle: "Valuation, investment banking & quantitative modeling",
    tag: "Career Track",
    url: "/programs/finance",
    thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=160&h=160&q=80",
  },
  "Creative & Design Programs": {
    title: "UI/UX & Product Design",
    subtitle: "Design systems, user research & interactive prototyping",
    tag: "Portfolio Pick",
    url: "/programs/ui-ux-design",
    thumbnail: "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=160&h=160&q=80",
  },
};

// Curated small thumbnail images (optimized size for fast load & sharpness)
const THUMBNAIL_OVERRIDES = {
  "artificial-intelligence": "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=180&h=180&q=80",
  "machine-learning": "https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=180&h=180&q=80",
  "data-science": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=180&h=180&q=80",
  "web-development": "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=180&h=180&q=80",
  "android-development": "https://images.unsplash.com/photo-1607252650355-f7fd0460ccdb?auto=format&fit=crop&w=180&h=180&q=80",
  "cyber-security": "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=180&h=180&q=80",
  "java-programming": "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=180&h=180&q=80",
  "python-programming": "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=180&h=180&q=80",
  "cloud-computing": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=180&h=180&q=80",
};

function getCourseThumbnail(course) {
  if (THUMBNAIL_OVERRIDES[course.id]) {
    return THUMBNAIL_OVERRIDES[course.id];
  }
  const base = course.mediaUrl || programArtwork[course.id];
  if (base && typeof base === "string" && base.includes("unsplash.com")) {
    return base.replace(/w=\d+/, "w=180").replace(/q=\d+/, "q=80");
  }
  return base;
}

export default function AllCoursesMegaMenu({
  currentCategory = "All Courses",
  onSelectCategory,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeCatIndex, setActiveCatIndex] = useState(0);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  // Selected category in dropdown
  const selectedCat = CATEGORY_LIST[activeCatIndex] || CATEGORY_LIST[0];

  // Selected courses list
  const displayedCourses = useMemo(() => {
    if (selectedCat.dataName === "All Courses") {
      // Show top curated courses from across domains for high-impact discovery
      return allCourses.filter((c) => c.featured).slice(0, 8);
    }
    return allCourses.filter((c) => c.category === selectedCat.dataName);
  }, [selectedCat]);

  // Featured course
  const featuredItem = FEATURED_COURSES[selectedCat.dataName] || FEATURED_COURSES["All Courses"];

  // Position calculation for desktop overlay
  useLayoutEffect(() => {
    if (!isOpen) return;

    function updatePosition() {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      const menuWidth = Math.min(780, window.innerWidth - 32);

      // Align with trigger left, but shift if overflowing right edge
      let left = rect.left;
      if (left + menuWidth > window.innerWidth - 16) {
        left = Math.max(16, window.innerWidth - menuWidth - 16);
      }

      setCoords({
        top: Math.round(rect.bottom + 8),
        left: Math.round(left),
      });
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen]);

  // ESC key listener & body lock on mobile
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  function handleOpenMenu() {
    // Sync active category index with currentCategory prop if applicable
    const foundIdx = CATEGORY_LIST.findIndex(
      (c) => c.dataName === currentCategory || c.label === currentCategory,
    );
    if (foundIdx >= 0) {
      setActiveCatIndex(foundIdx);
    }
    setIsOpen(true);
  }

  function handleCloseMenu() {
    setIsOpen(false);
  }

  function handleCategoryClick(cat, index) {
    setActiveCatIndex(index);
    if (onSelectCategory) {
      onSelectCategory(cat.dataName);
    }
  }

  function handleCourseClick(courseId) {
    setIsOpen(false);
    navigate(`/programs/${courseId}`);
  }

  function handleViewAllCourses() {
    setIsOpen(false);
    if (selectedCat.dataName !== "All Courses") {
      navigate(`/courses?category=${encodeURIComponent(selectedCat.dataName)}`);
    } else {
      navigate("/courses");
    }
  }

  return (
    <>
      {/* 1. All Courses Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        className={`ac-trigger-btn ${isOpen ? "is-active" : ""}`}
        onClick={() => (isOpen ? handleCloseMenu() : handleOpenMenu())}
        aria-label="Explore All Courses"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <span className="ac-trigger-icon-wrap" aria-hidden="true">
          <Grid2X2 size={14} />
        </span>
        <span className="ac-trigger-label">All Courses</span>
        <ChevronDown size={13} className="ac-trigger-chevron" aria-hidden="true" />
      </button>

      {/* 2. Portal Mega Menu Overlay */}
      {isOpen &&
        createPortal(
          <>
            {/* Backdrop to close on click outside */}
            <div
              className="ac-backdrop"
              onClick={handleCloseMenu}
              aria-hidden="true"
            />

            {/* Mega Menu Window */}
            <div
              ref={menuRef}
              className="ac-mega-dropdown"
              style={{
                top: `${coords.top}px`,
                left: `${coords.left}px`,
              }}
              role="dialog"
              aria-modal="true"
              aria-label="Courses Mega Menu"
            >
              {/* Mobile handle & close button */}
              <div className="md:hidden">
                <div className="ac-mobile-sheet-handle" />
                <div className="ac-mobile-sheet-header">
                  <div className="flex items-center gap-2">
                    <Grid2X2 size={16} className="text-[#6c2d76]" />
                    <span className="text-[13px] font-bold text-[#1b2028]">
                      Explore Courses
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCloseMenu}
                    className="p-1 rounded-full text-[#5a6d88] hover:bg-[#e8ecf2]"
                    aria-label="Close menu"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Main Body: Left Sidebar + Right Courses */}
              <div className="ac-mega-body">
                {/* Left Sidebar: Categories Navigation */}
                <aside className="ac-sidebar" aria-label="Course Categories">
                  <div className="ac-sidebar-header">
                    <span className="ac-sidebar-title">Explore Courses</span>
                    <span className="ac-sidebar-badge">28 Total</span>
                  </div>

                  <ul className="ac-category-list" role="tablist">
                    {CATEGORY_LIST.map((cat, index) => {
                      const Icon = cat.icon;
                      const isActive = activeCatIndex === index;
                      return (
                        <li key={cat.id} role="presentation">
                          <button
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            className={`ac-category-btn ${isActive ? "is-active" : ""}`}
                            onMouseEnter={() => setActiveCatIndex(index)}
                            onFocus={() => setActiveCatIndex(index)}
                            onClick={() => handleCategoryClick(cat, index)}
                          >
                            <span className="ac-cat-icon-box" aria-hidden="true">
                              <Icon size={15} />
                            </span>
                            <span className="ac-cat-text">
                              <span className="ac-cat-name">{cat.label}</span>
                              <span className="ac-cat-count">
                                {cat.count} {cat.count === 1 ? "course" : "courses"}
                              </span>
                            </span>
                            <ChevronRight
                              size={14}
                              className="ac-cat-chevron"
                              aria-hidden="true"
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Sidebar bottom counseling card to fill space and guide learners */}
                  <div className="ac-sidebar-footer-card">
                    <div className="ac-sidebar-footer-text">
                      <span className="ac-sidebar-footer-tag">
                        <Sparkles size={11} aria-hidden="true" />
                        1-on-1 Guidance
                      </span>
                      <p className="ac-sidebar-footer-title">Need help picking a course?</p>
                    </div>
                    <a
                      href="https://wa.me/919579598632?text=Hi%20Jenovate%20team%2C%20I%20need%20help%20picking%20a%20course."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ac-sidebar-footer-btn"
                      onClick={handleCloseMenu}
                    >
                      <span>Talk to Mentor</span>
                      <ArrowRight size={12} aria-hidden="true" />
                    </a>
                  </div>
                </aside>

                {/* Right Content: Selected Category Courses */}
                <section className="ac-content" aria-label="Category Courses">
                  {/* Category Top Header */}
                  <div className="ac-content-header">
                    <div className="ac-content-title-wrap">
                      <h3 className="ac-content-title">{selectedCat.label}</h3>
                      <span className="ac-content-count">
                        {selectedCat.dataName === "All Courses"
                          ? "Popular highlights"
                          : `${displayedCourses.length} courses`}
                      </span>
                    </div>

                    <Link
                      to={
                        selectedCat.dataName === "All Courses"
                          ? "/courses"
                          : `/courses?category=${encodeURIComponent(selectedCat.dataName)}`
                      }
                      onClick={handleCloseMenu}
                      className="ac-content-category-link"
                    >
                      View category catalog
                      <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                  </div>

                  {/* 2-Column Course Cards Grid */}
                  <div className="ac-courses-grid">
                    {displayedCourses.map((course) => {
                      const thumb = getCourseThumbnail(course);
                      const Icon = course.icon || Code2;
                      return (
                        <div
                          key={course.id}
                          className="ac-course-card cursor-pointer"
                          onClick={() => handleCourseClick(course.id)}
                          role="link"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleCourseClick(course.id);
                            }
                          }}
                        >
                          {/* Small thumbnail (56x56px) */}
                          <div className="ac-card-thumb-wrap">
                            {thumb ? (
                              <img
                                src={thumb}
                                alt=""
                                width={56}
                                height={56}
                                loading="lazy"
                                decoding="async"
                                className="ac-card-thumb-img"
                              />
                            ) : (
                              <div className="ac-card-thumb-fallback">
                                <Icon size={22} />
                              </div>
                            )}
                          </div>

                          {/* Course Details */}
                          <div className="ac-card-info">
                            <span className="ac-card-title" title={course.title}>
                              {course.title}
                            </span>
                            <span className="ac-card-meta">
                              <span>{course.level || "Beginner to Pro"}</span>
                              <span className="ac-card-meta-dot" />
                              <span>{course.lessons || 32} Lessons</span>
                              <span className="ac-card-meta-dot" />
                              <span className="ac-card-rating">
                                <Star size={11} fill="currentColor" />
                                {course.rating || "4.9"}
                              </span>
                            </span>
                          </div>

                          <ArrowRight
                            size={14}
                            className="ac-card-arrow"
                            aria-hidden="true"
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* 3. Compact Featured Course Area */}
                  {featuredItem && (
                    <Link
                      to={featuredItem.url}
                      onClick={handleCloseMenu}
                      className="ac-featured-strip"
                    >
                      <div className="ac-featured-left">
                        <span className="ac-featured-badge">
                          <Sparkles size={10} />
                          Featured
                        </span>
                        <img
                          src={featuredItem.thumbnail}
                          alt=""
                          width={56}
                          height={56}
                          className="ac-featured-thumb"
                          loading="lazy"
                          decoding="async"
                        />
                        <div className="ac-featured-copy">
                          <span className="ac-featured-title">
                            {featuredItem.title}
                          </span>
                          <span className="ac-featured-desc">
                            {featuredItem.subtitle}
                          </span>
                        </div>
                      </div>

                      <span className="ac-featured-action">
                        Explore
                        <ArrowRight size={13} />
                      </span>
                    </Link>
                  )}
                </section>
              </div>

              {/* 4. Footer Action Bar */}
              <footer className="ac-footer-bar">
                <span className="ac-footer-hint">
                  <Sparkles size={13} className="text-[#6883a9]" />
                  Job-ready certifications with 1-on-1 industry mentorship
                </span>

                <button
                  type="button"
                  onClick={handleViewAllCourses}
                  className="ac-footer-action-link"
                >
                  View all courses
                  <ArrowRight size={14} />
                </button>
              </footer>
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
