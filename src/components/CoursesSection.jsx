import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft, ChevronRight,
  ArrowRight,
  BriefcaseBusiness,
  Code2,
  Cpu,
  Gauge,
  Grid2X2,
  HardHat,
  Palette,
  Pause,
  Play,
  Search,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import OptimizedImage from "./OptimizedImage.jsx";
import { allCourses, courseCategories } from "../data/programs.js";
import { categoryArtwork, programArtwork } from "../data/programArtwork.js";
import { realisticScenePhotos } from "../data/realisticPhotos.js";
const catalogArtwork = realisticScenePhotos.heroStudentsCollaborating;
import "./CoursesSection.css";

// Curate the homepage across disciplines while keeping each catalog rating intact.
const homepagePrograms = [
  "artificial-intelligence", "clinical-research-trials", "web-development", "counselling-psychology",
  "embedded-systems", "robotics", "forensic-psychology", "digital-marketing",
].map((id) => allCourses.find((course) => course.id === id)).filter(Boolean);

const categoryIcons = {
  "All Courses": Grid2X2,
  "Computer Science & IT": Code2,
  "Electronics & Communication Engineering": Cpu,
  "Mech & Civil Eng": Gauge,
  "Business & Finance Programs": BriefcaseBusiness,
  "Creative & Design Programs": Palette,
  "Life Sciences": BriefcaseBusiness,
};

function CourseCard({ course, index }) {
  const navigate = useNavigate();
  const Icon = course.icon;
  const programUrl = `/programs/${course.id}`;
  const categoryName = course.category.replace(/ Programs$/, "");
  const artwork = course.mediaUrl || programArtwork[course.id] || categoryArtwork[course.category];
  const [imageFailed, setImageFailed] = useState(false);

  const handleCardClick = (e) => {
    if (e.target.closest("a, button")) {
      return;
    }
    navigate(programUrl);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      navigate(programUrl);
    }
  };

  return (
    <article
      className="course-card"
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      role="link"
      tabIndex={0}
      aria-label={`View ${course.title} program`}
    >
      <div
        className={`course-art tone-${course.tone}`}
        role="img"
        aria-label={`${course.title} program artwork`}
      >
        {artwork && !imageFailed ? (
          <img
            src={artwork}
            alt=""
            width={400}
            height={240}
            loading={index < 2 ? "eager" : "lazy"}
            decoding="async"
            onError={() => setImageFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <>
            <span className="course-art-category">{categoryName}</span>
            <span className="course-art-orbit" aria-hidden="true"><Icon size={40} strokeWidth={1.35} /></span>
            <span className="course-art-index">{String(index + 1).padStart(2, "0")}</span>
            <span className="course-art-lessons">{course.lessons} lessons</span>
          </>
        )}
      </div>
      <div className="course-card-content">
        <div className="course-card-heading-row">
          <span className="course-category">{categoryName}</span>
          {course.featured && <span className="course-featured-label"><Sparkles size={11} />Featured</span>}
        </div>
        <h3><Link className="course-title-link" to={programUrl} data-lead-intent={`Course: ${course.title}`}>{course.title}</Link></h3>
        <p className="course-meta">
          <span>{course.level}</span>
          <span>{course.tasks} Tasks</span>
        </p>
        <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-[#f8fbff] px-2.5 py-1.5 border border-[#e2ecfa]">
          <div className="flex items-baseline gap-1.5">
            <strong className="text-[14px] font-extrabold text-[#1E304F]">₹8,999</strong>
            <span className="text-[11px] font-medium text-[#94A3B8] line-through">₹9,999</span>
          </div>
          <span className="rounded-full bg-[#0373FF]/10 px-2 py-0.5 text-[10px] font-extrabold text-[#0373FF] whitespace-nowrap">
            ₹1,000 OFF
          </span>
        </div>
        <div className="course-card-footer">
          <span className="course-rating">
            <Star size={13} fill="currentColor" />
            <span>{course.rating}</span>
          </span>
          <Link className="enroll-button" to={programUrl} data-lead-intent={`Course: ${course.title}`}>View Program</Link>
        </div>
      </div>
    </article>
  );
}

function CoursesSection({ fullPage = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCategory = searchParams.get("category");
  const urlSearch = searchParams.get("search");

  const [activeCategory, setActiveCategory] = useState(urlCategory || "All Courses");
  const [searchTerm, setSearchTerm] = useState(urlSearch || "");
  const [sortOrder, setSortOrder] = useState("recommended");
  const [isAutoScrollPaused, setIsAutoScrollPaused] = useState(false);
  const courseCarouselRef = useRef(null);
  const categoryTabsRef = useRef(null);

  function moveCategoryRail(direction) {
    const rail = categoryTabsRef.current;
    if (!rail) return;
    const end = rail.scrollWidth - rail.clientWidth;
    if (end < 2) return;
    const left = rail.getBoundingClientRect().left;
    const stops = Array.from(rail.children, tab =>
      Math.min(end, Math.max(0, rail.scrollLeft + tab.getBoundingClientRect().left - left))
    );
    const target = direction > 0
      ? stops.find(x => x > rail.scrollLeft + 3) ?? (rail.scrollLeft < end - 3 ? end : 0)
      : stops.reverse().find(x => x < rail.scrollLeft - 3) ?? (rail.scrollLeft > 3 ? 0 : end);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollTo({ left: target, behavior: reduced ? "instant" : "smooth" });
  }

  useEffect(() => {
    const timer = window.setInterval(() => {
      const controls = categoryTabsRef.current?.parentElement;
      if (!controls || controls.matches(":hover, :focus-within") || document.hidden ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      moveCategoryRail(1);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);
  const courses = allCourses;

  useEffect(() => {
    if (urlCategory && courseCategories.includes(urlCategory)) {
      setActiveCategory(urlCategory);
    } else if (!urlCategory) {
      setActiveCategory("All Courses");
    }

    if (urlSearch !== null && urlSearch !== undefined) {
      setSearchTerm(urlSearch);
    }
  }, [urlCategory, urlSearch]);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesCategory =
        activeCategory === "All Courses" || course.category === activeCategory;
      const matchesSearch =
        !searchTerm.trim() ||
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.category.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [courses, activeCategory, searchTerm]);

  // On homepage with "All Courses" and no search, show a balanced selection of 8 featured courses
  const displayedCourses = useMemo(() => {
    const showHighlights = !fullPage && activeCategory === "All Courses" && !searchTerm.trim();
    const sortedCourses = [...(showHighlights ? homepagePrograms : filteredCourses)];
    if (sortOrder === "top-rated") {
      sortedCourses.sort((first, second) => Number(second.rating) - Number(first.rating));
    } else if (sortOrder === "fewest-lessons") {
      sortedCourses.sort((first, second) => first.lessons - second.lessons);
    } else {
      sortedCourses.sort((first, second) => Number(second.featured) - Number(first.featured));
    }

    return sortedCourses;
  }, [fullPage, filteredCourses, activeCategory, searchTerm, sortOrder]);

  const hasCourseCarousel = activeCategory !== "All Courses" && displayedCourses.length > 3;



  useEffect(() => {
    if (courseCarouselRef.current) {
      courseCarouselRef.current.scrollLeft = 0;
    }
  }, [activeCategory, searchTerm, sortOrder]);

  useEffect(() => {
    const carousel = courseCarouselRef.current;
    if (
      !hasCourseCarousel ||
      isAutoScrollPaused ||
      !carousel ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      if (carousel.matches(":hover") || carousel.contains(document.activeElement)) {
        return;
      }

      const firstCard = carousel.querySelector(".course-card");
      const maxScrollLeft = carousel.scrollWidth - carousel.clientWidth;
      if (!firstCard || maxScrollLeft <= 1) return;

      const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0;
      const nextScrollLeft = carousel.scrollLeft + firstCard.getBoundingClientRect().width + gap;
      carousel.scrollTo({
        left: nextScrollLeft >= maxScrollLeft - 2 ? 0 : nextScrollLeft,
        behavior: "auto",
      });
    }, 3500);

    return () => window.clearInterval(intervalId);
  }, [hasCourseCarousel, isAutoScrollPaused]);

  function handleCategoryChange(category) {
    setActiveCategory(category);
    if (fullPage) {
      const nextParams = new URLSearchParams(searchParams);
      if (category === "All Courses") {
        nextParams.delete("category");
      } else {
        nextParams.set("category", category);
      }
      setSearchParams(nextParams, { replace: true });
    }
  }

  function handleSearchChange(e) {
    const value = e.target.value;
    setSearchTerm(value);
    if (fullPage) {
      const nextParams = new URLSearchParams(searchParams);
      if (value.trim()) {
        nextParams.set("search", value);
      } else {
        nextParams.delete("search");
      }
      setSearchParams(nextParams, { replace: true });
    }
  }

  function clearFilters() {
    setActiveCategory("All Courses");
    setSearchTerm("");
    if (fullPage) {
      setSearchParams({}, { replace: true });
    }
  }

  return (
    <section
      className={`courses-section ${fullPage ? "is-catalog-page" : ""}`}
      id="course-catalog"
      aria-labelledby="courses-title"
    >
      {fullPage && <Link className="courses-back-link" to="/"><ArrowLeft size={15} />Back to home</Link>}

      {fullPage ? (
        <header className="courses-catalog-hero">
          <div className="courses-catalog-copy">
            <p className="courses-eyebrow"><span />Jenovate learning paths</p>
            <h1 id="courses-title">Find the skill that moves you forward.</h1>
            <p>Explore practical programs across technology, engineering, business, and creative fields. Choose a direction and start building skills you can use.</p>
            <div className="catalog-proof-row">
              <span><strong>{courses.length}</strong> guided programs</span>
              <span><strong>{courseCategories.length - 1}</strong> learning fields</span>
              <span><strong>4.9/5</strong> learner rating</span>
            </div>
          </div>
          <div className="courses-catalog-art">
            <OptimizedImage src={catalogArtwork} alt="Learners building practical skills" width={720} height={480} priority />
            <div className="catalog-art-caption">
              <span className="catalog-art-icon"><Sparkles size={16} /></span>
              <span><strong>Make your next move</strong><small>One skill at a time</small></span>
              <ArrowRight size={18} />
            </div>
          </div>
        </header>
      ) : (
        <header className="courses-heading">
          <p className="courses-eyebrow">Learn by doing</p>
          <h2 id="courses-title">Choose the right skill category<br />and start learning.</h2>
          <p>Explore career-ready programs across computer science, engineering, business, and creative fields.</p>
        </header>
      )}

      <nav className={`courses-filter-bar ${fullPage ? "is-catalog-filter" : "is-home-filter"}`} aria-label="Course categories">
        <div className={`courses-category-group ${fullPage ? "is-catalog" : ""}`}>
          {fullPage && (
            <div className="courses-catalog-filter-label">
              <span>Browse by field</span>
              <small>{courseCategories.length - 1} fields</small>
            </div>
          )}
          <div className="courses-category-controls">
            <button type="button" className="category-arrow" aria-label="Scroll categories left" onClick={() => moveCategoryRail(-1)}><ChevronLeft aria-hidden="true" /></button>
            <div className="courses-filter-tabs" ref={categoryTabsRef}>
              {courseCategories.map((cat) => {
                const count =
                  cat === "All Courses"
                    ? courses.length
                    : courses.filter((c) => c.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`courses-tab-btn ${activeCategory === cat ? "is-active" : ""}`}
                    onClick={() => handleCategoryChange(cat)}
                    aria-pressed={activeCategory === cat}
                  >
                    {(() => {
                      const CategoryIcon = categoryIcons[cat];
                      return <CategoryIcon size={15} strokeWidth={1.8} aria-hidden="true" />;
                    })()}
                    <span>{cat}</span>
                    <span className="courses-tab-count">{count}</span>
                  </button>
                );
              })}
            </div>
            <button type="button" className="category-arrow" aria-label="Scroll categories right" onClick={() => moveCategoryRail(1)}><ChevronRight aria-hidden="true" /></button>
          </div>
        </div>

        <div className={`courses-search-group ${fullPage ? "is-catalog" : ""}`}>
          {fullPage && <label className="courses-catalog-filter-label" htmlFor="catalog-course-search">Search programs</label>}
          <div className="courses-catalog-search">
            <Search size={16} className="courses-search-icon" aria-hidden="true" />
            <input
              id={fullPage ? "catalog-course-search" : undefined}
              type="search"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder={fullPage ? "Try a skill, topic, or program" : "Search programs by name..."}
              aria-label={fullPage ? undefined : "Search courses"}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => handleSearchChange({ target: { value: "" } })}
                className="courses-search-clear"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>
      </nav>

      <div className="courses-status-row">
        <p className="courses-result-count">
          <strong>{displayedCourses.length}</strong> {displayedCourses.length === 1 ? "program" : "programs"}
          {fullPage && (
            <span> available</span>
          )}
          {activeCategory !== "All Courses" && (
            <span className="courses-filter-badge">
              in <em>{activeCategory}</em>
            </span>
          )}
          {searchTerm && (
            <span className="courses-filter-badge">
              matching &quot;<em>{searchTerm}</em>&quot;
            </span>
          )}
        </p>
        {(activeCategory !== "All Courses" || searchTerm) && (
          <button type="button" className="courses-reset-btn" onClick={clearFilters}>
            <X size={13} />Clear filters
          </button>
        )}
        {hasCourseCarousel && (
          <button
            type="button"
            className="courses-autoscroll-toggle"
            onClick={() => setIsAutoScrollPaused((paused) => !paused)}
            aria-pressed={!isAutoScrollPaused}
            aria-label={isAutoScrollPaused ? "Resume automatic course scrolling" : "Pause automatic course scrolling"}
            title={isAutoScrollPaused ? "Resume automatic scrolling" : "Pause automatic scrolling"}
          >
            {isAutoScrollPaused ? <Play size={13} /> : <Pause size={13} />}
            <span>{isAutoScrollPaused ? "Resume" : "Pause"} auto-scroll</span>
          </button>
        )}
        {fullPage && (
          <label className="courses-sort-control">
            <span>Sort by</span>
            <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} aria-label="Sort programs">
              <option value="recommended">Recommended</option>
              <option value="top-rated">Top rated</option>
              <option value="fewest-lessons">Shortest first</option>
            </select>
          </label>
        )}
      </div>

      {displayedCourses.length > 0 ? (
        <div
          ref={courseCarouselRef}
          className={`courses-grid ${fullPage ? "is-full-catalog" : ""} ${hasCourseCarousel ? "is-auto-scroll" : ""}`}
          id={fullPage ? "program-results" : undefined}
          aria-label={hasCourseCarousel ? `${activeCategory} programs` : undefined}
          tabIndex={hasCourseCarousel ? 0 : undefined}
        >
          {displayedCourses.map((course, index) => (
            <CourseCard course={course} index={index} key={course.id || course.title} />
          ))}
        </div>
      ) : (
        <div className="courses-empty-state">
          <h3>No programs found</h3>
          <p>Try another search or choose a different learning field.</p>
          <button type="button" className="courses-reset-btn is-prominent" onClick={clearFilters}>
            View all {courses.length} programs
          </button>
        </div>
      )}

      {!fullPage && (
        <div className="courses-view-all">
          <Link to="/courses">
            Explore all {courses.length} programs across {courseCategories.length - 1} categories <ArrowRight size={14} className="inline-block ml-1" />
          </Link>
        </div>
      )}
    </section>
  );
}

export default CoursesSection;
