import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, BookOpen, Check, ChevronDown, Clock3, GraduationCap, HeartHandshake, Layers3, LockKeyhole, Minus, Plus, Search, ShieldCheck, Sparkles, Star, X } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";
import { careerPacks, customPackCategories, flexiblePackCourses } from "../data/careerPacks.js";

const currency = (amount) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

const directions = {
  "tech-career-pack": [
    ["AI / ML Engineer", "Build models that power intelligent systems, recommendations, and automation."],
    ["Cloud Architect", "Design and manage scalable infrastructure for modern applications."],
    ["Cybersecurity Analyst", "Identify threats, protect systems, and keep organisations secure."],
    ["Full Stack Developer", "Bring APIs, interfaces, and products together from idea to launch."],
    ["DevOps Engineer", "Automate deployments and help teams ship reliable software."],
    ["Data Scientist", "Turn raw data into clear insight for products and businesses."],
  ],
  "financial-analyst-pack": [
    ["Financial Analyst", "Build forecasts and turn company data into decisions."],
    ["Investment Banking Analyst", "Support valuations, research, and transaction teams."],
    ["Risk Analyst", "Evaluate uncertainty and help organisations make informed choices."],
  ],
  "startup-pack": [
    ["Startup Founder", "Shape an idea into a tested, fundable business."],
    ["Growth Marketer", "Find customers and build repeatable growth channels."],
    ["Product Lead", "Connect customer needs, product direction, and delivery."],
  ],
  "new-age-marketing": [
    ["Performance Marketer", "Plan measurable campaigns across modern channels."],
    ["Brand Strategist", "Build a clear, consistent identity that earns attention."],
    ["Marketing Analyst", "Use campaign and customer data to guide growth."],
  ],
  "coders-pack": [
    ["Software Developer", "Build, test, and maintain useful digital products."],
    ["Full Stack Engineer", "Work across application interfaces, APIs, and data."],
    ["Data Analyst", "Query and explain the information behind business decisions."],
  ],
  "medical-pack": [
    ["Clinical Research Scientist", "Design and manage studies that generate trustworthy evidence for treatment and innovation."],
    ["Genomics / Bioinformatics Analyst", "Turn genetic and molecular data into actionable insights for research and product development."],
    ["Forensic Psychologist", "Apply behavioural science to evidence, assessment, and decision-making in complex cases."],
  ],
  "new-age-technology": [
    ["Robotics Engineer", "Develop automated systems for real-world environments."],
    ["IoT Solutions Engineer", "Connect devices, sensors, software, and cloud services."],
    ["EV Systems Engineer", "Contribute to the systems shaping electric mobility."],
  ],
  "design-pack": [
    ["Product Designer", "Turn user needs into thoughtful digital experiences."],
    ["Visual Designer", "Create clear visual systems for brands and products."],
    ["Motion Designer", "Use movement to make ideas and interfaces more expressive."],
  ],
};

const benefits = [
  [GraduationCap, "Industry mentors", "Get guidance from people who have worked in the field."],
  [Layers3, "Portfolio projects", "Apply each course through practical, real-world work."],
  [BadgeCheck, "Two certificates", "Earn course and internship certificates for completed programs."],
  [HeartHandshake, "Placement support", "Get resume reviews, interview practice, and career guidance."],
];

function CourseArtwork({ course }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative aspect-[1.58] overflow-hidden bg-slate-200">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-slate-800 to-amber-900" />
      {!failed && <img src={course.image} alt="" loading="lazy" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-sm bg-white/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-slate-800">
        <BookOpen size={11} /> {course.field || course.level}
      </span>
      {course.bestseller && <span className="absolute right-3 top-3 rounded-sm bg-amber-300 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-slate-900">Bestseller</span>}
    </div>
  );
}

function CourseCard({ course, mode, onToggle, onModeChange, onDetails, maxed = false }) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition duration-200 hover:border-slate-300 hover:shadow-[0_12px_30px_rgba(37,34,30,0.08)]">
      <CourseArtwork course={course} />
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5"><Clock3 size={13} />{course.duration}</span>
          <span className="inline-flex items-center gap-1"><Star size={12} fill="currentColor" className="text-amber-500" />{course.rating}</span>
        </div>
        <h3 className="mt-3 min-h-12 font-display text-[17px] font-bold leading-snug text-slate-900">{course.title}</h3>
        <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-slate-600">{course.description}</p>
        <button type="button" onClick={() => onDetails(course)} className="mt-3 inline-flex w-fit items-center gap-1.5 text-[11px] font-bold text-blue-900 hover:text-blue-700">Explore course <ArrowRight size={13} /></button>
        <div className="mt-4 flex items-end justify-between gap-3 border-t border-slate-100 pt-4" data-lead-intent-on-view={`Career pack pricing: ${course.title}`}>
          <div>
            <span className="block text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">Recorded / Live</span>
            <span className="mt-1 block text-sm font-bold text-slate-900">{currency(course.recordedPrice)} <span className="font-normal text-slate-400">/</span> {currency(course.livePrice)}</span>
          </div>
          {!mode ? (
            <button type="button" disabled={maxed} data-lead-intent={`Career pack course: ${course.title}`} onClick={() => onToggle(course)} className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-slate-900 px-3 text-[11px] font-bold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:bg-slate-300">Select <Plus size={14} /></button>
          ) : (
            <button type="button" onClick={() => onToggle(course)} aria-label={`Remove ${course.title} from your pack`} className="grid h-9 w-9 place-items-center rounded-md border border-slate-300 text-slate-500 transition hover:border-rose-300 hover:text-rose-700"><Minus size={15} /></button>
          )}
        </div>
        {mode && (
          <div className="mt-3 grid grid-cols-2 rounded-md bg-slate-100 p-1" role="group" aria-label={`${course.title} learning mode`}>
            {["Recorded", "Live"].map((option) => (
              <button key={option} type="button" aria-pressed={mode === option} onClick={() => onModeChange(course.id, option)} className={`min-h-8 rounded text-[10px] font-bold transition ${mode === option ? "bg-white text-blue-950 shadow-sm" : "text-slate-500 hover:text-slate-900"}`}>{option}</button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

function CourseDetailsDialog({ course, onClose }) {
  useEffect(() => {
    if (!course) return undefined;
    const handleKeyDown = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [course, onClose]);

  if (!course) return null;
  return (
    <div className="fixed inset-0 z-[120] grid place-items-center overflow-y-auto bg-slate-950/65 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="course-dialog-title" className="my-auto grid w-full max-w-3xl overflow-hidden rounded-lg bg-[#eef5ff] shadow-2xl md:grid-cols-[.9fr_1.1fr]">
        <div className="relative min-h-52 bg-slate-800 md:min-h-[420px]"><img src={course.image} alt="" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" /><span className="absolute bottom-5 left-5 text-xs font-semibold uppercase tracking-[0.15em] text-white/80">{course.field || course.level}</span></div>
        <div className="p-5 sm:p-8">
          <div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-800">Course overview</p><h2 id="course-dialog-title" className="mt-2 font-display text-2xl font-bold text-slate-900">{course.title}</h2></div><button type="button" onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-slate-300 text-slate-600 hover:bg-white" aria-label="Close course details"><X size={17} /></button></div>
          <p className="mt-4 text-sm leading-6 text-slate-600">{course.description}</p>
          <div className="mt-6 grid grid-cols-2 gap-3 border-y border-slate-200 py-4 text-xs"><span className="text-slate-500">Duration<strong className="mt-1 block text-sm text-slate-900">{course.duration}</strong></span><span className="text-slate-500">Learner rating<strong className="mt-1 block text-sm text-slate-900">{course.rating} / 5</strong></span></div>
          <h3 className="mt-5 text-xs font-bold uppercase tracking-[0.12em] text-slate-800">Included with this course</h3>
          <ul className="mt-3 space-y-2.5 text-xs text-slate-600">{["Mentor-supported lessons", "A practical portfolio project", "Course and internship certificates"].map((item) => <li key={item} className="flex items-center gap-2"><Check size={14} className="text-blue-800" />{item}</li>)}</ul>
          <div className="mt-6 flex items-center justify-between gap-3"><span className="text-xs text-slate-500">Recorded <strong className="ml-1 text-slate-900">{currency(course.recordedPrice)}</strong></span><span className="text-xs text-slate-500">Live <strong className="ml-1 text-slate-900">{currency(course.livePrice)}</strong></span></div>
        </div>
      </section>
    </div>
  );
}

function SelectionSummary({ selectedCourses, total, children, title = "Your pack", className = "" }) {
  return (
    <aside className={`self-start overflow-hidden rounded-lg border border-slate-200 bg-white lg:sticky lg:top-24 ${className}`}>
      <div className="bg-[#122d51] p-5 text-white">
        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-sky-200">Selection</p>
        <div className="mt-2 flex items-end justify-between gap-3"><h2 className="font-display text-2xl font-semibold">{title}</h2><span className="text-xs text-white/65">{selectedCourses.length} selected</span></div>
      </div>
      <div className="p-5">
        {selectedCourses.length ? (
          <ul className="max-h-64 space-y-3 overflow-y-auto pr-1">
            {selectedCourses.map(({ course, mode }) => <li key={course.id} className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 last:border-0"><span className="min-w-0 text-xs font-medium leading-5 text-slate-800">{course.title}<small className="block text-[10px] font-normal text-slate-500">{mode} / {currency(mode === "Live" ? course.livePrice : course.recordedPrice)}</small></span><Check size={14} className="mt-0.5 shrink-0 text-blue-800" /></li>)}
          </ul>
        ) : (
          <div className="py-4 text-center"><span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-500"><Layers3 size={17} /></span><p className="mt-3 text-xs font-semibold text-slate-700">Your selection is empty</p><p className="mt-1 text-[11px] leading-5 text-slate-500">Choose courses to see your pack total.</p></div>
        )}
        <div className="mt-4 border-t border-slate-200 pt-4">
          <div className="flex justify-between text-xs text-slate-500"><span>Bundle price</span><strong className="text-slate-900">{currency(total)}</strong></div>
          <div className="mt-2 flex justify-between text-xs text-slate-500"><span>Total value</span><strong className="text-slate-900">{currency(total)}</strong></div>
          {children}
        </div>
      </div>
    </aside>
  );
}

function PackBenefits() {
  return (
    <section className="border-y border-slate-200 bg-white">
      <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-9 lg:px-16 lg:py-16">
        <div className="max-w-2xl"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-800">Every course includes</p><h2 className="mt-2 font-display text-3xl font-semibold">Support that moves with you.</h2></div>
        <div className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(([Icon, title, description]) => <div key={title} className="border-t border-slate-200 pt-4"><Icon size={20} className="text-blue-800" /><h3 className="mt-4 text-sm font-bold text-slate-900">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-600">{description}</p></div>)}
        </div>
      </div>
    </section>
  );
}

function PackDetail({ pack }) {
  const [selection, setSelection] = useState({});
  const [focusedCourse, setFocusedCourse] = useState(null);
  const selectedCourses = pack.courses.filter((course) => selection[course.id]).map((course) => ({ course, mode: selection[course.id] }));
  const total = selectedCourses.reduce((sum, { course, mode }) => sum + (mode === "Live" ? course.livePrice : course.recordedPrice), 0);
  const careers = directions[pack.id] || [];

  function toggleCourse(course) {
    setSelection((current) => {
      const next = { ...current };
      if (next[course.id]) delete next[course.id];
      else next[course.id] = "Recorded";
      return next;
    });
  }

  function changeMode(courseId, mode) {
    setSelection((current) => ({ ...current, [courseId]: mode }));
  }

  return (
    <div className="min-h-screen bg-[#eef5ff] text-slate-900">
      <SiteNavbar />
      <main>
        <section className="border-b border-slate-200 bg-[#e9eee7]">
          <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-6 sm:px-9 sm:pb-14 lg:px-16">
            <Link to="/career-packs" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-950"><ArrowLeft size={14} /> All career packs</Link>
            <div className="mt-7 grid items-center gap-8 lg:grid-cols-[1.02fr_.98fr] lg:gap-14">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-sm bg-white/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-blue-900"><ShieldCheck size={13} /> Official pack / {pack.category}</span>
                <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.06] text-slate-950 sm:text-5xl lg:text-[58px]">{pack.title}</h1>
                <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">{pack.description}</p>
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600"><span className="inline-flex items-center gap-1.5"><Star size={14} fill="currentColor" className="text-amber-500" />{pack.rating} rating</span><span>{pack.enrolled} enrolled</span><span>{pack.courses.length} courses</span></div>
                <div className="mt-7 flex flex-wrap gap-3"><a href="#pack-courses" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#086bd8] px-4 text-sm font-semibold text-white transition hover:bg-[#0557b5]">Explore courses <ArrowRight size={16} /></a><span className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-300 bg-white/50 px-4 text-xs font-semibold text-slate-700"><HeartHandshake size={15} className="text-blue-800" /> Placement support included</span></div>
              </div>
              <div className="relative min-h-[260px] overflow-hidden rounded-lg bg-slate-900 sm:min-h-[340px]">
                <img src={pack.image} alt={`${pack.title} learning`} className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/5 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 sm:bottom-7 sm:left-7 sm:right-7"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sky-200">The focused path</p><p className="mt-2 max-w-xs font-display text-xl font-semibold text-white sm:text-2xl">{pack.subtitle}</p></div><span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-white/90 text-slate-900"><Sparkles size={19} /></span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-[1440px] gap-5 px-5 py-6 sm:grid-cols-3 sm:px-9 lg:px-16">
            {[["01", "Choose your courses", "Explore each course and build your focus."], ["02", "Set your learning mode", "Choose Live or Recorded for each course."], ["03", "Learn and make", "Practice with projects and mentor guidance."]].map(([step, title, text]) => <div key={step} className="flex gap-3 border-b border-slate-100 pb-4 last:border-0 sm:border-0 sm:pb-0"><span className="font-display text-xs font-bold text-blue-800">{step}</span><div><h2 className="text-xs font-bold text-slate-900">{title}</h2><p className="mt-1 text-[11px] leading-5 text-slate-500">{text}</p></div></div>)}
          </div>
        </section>

        <section id="pack-courses" className="mx-auto max-w-[1440px] px-5 py-14 sm:px-9 lg:px-16 lg:py-20">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
            <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-800">{pack.courses.length} courses available</p><h2 className="mt-2 font-display text-3xl font-semibold">Build your learning mix.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Explore course details, then choose Live or Recorded for the courses you want in your pack.</p></div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600"><LockKeyhole size={14} className="text-blue-800" />Secure enrollment support</span>
          </div>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <div className="order-last grid gap-4 sm:grid-cols-2 xl:grid-cols-3 lg:order-first">
              {pack.courses.map((course) => <CourseCard key={course.id} course={course} mode={selection[course.id]} onToggle={toggleCourse} onModeChange={changeMode} onDetails={setFocusedCourse} />)}
            </div>
            <SelectionSummary selectedCourses={selectedCourses} total={total} title="Your selection" className="order-first lg:order-last">
              <a href="https://wa.me/919579598632?text=Hi%20Jenovate%20team%2C%20I%27d%20like%20to%20discuss%20my%20selected%20Career%20Pack." target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#086bd8] px-4 text-xs font-bold text-white transition hover:bg-[#0557b5]">Talk to an advisor <ArrowRight size={15} /></a>
              <p className="mt-3 text-center text-[10px] leading-4 text-slate-500">Choose a course to begin shaping your pack.</p>
            </SelectionSummary>
          </div>
        </section>

        {careers.length > 0 && <section className="bg-[#e5ebe3]">
          <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-9 lg:px-16 lg:py-16">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-900">Where you can go</p><h2 className="mt-2 font-display text-3xl font-semibold">Careers you can build.</h2></div><p className="max-w-md text-sm leading-6 text-slate-600">Build practical foundations for roles across the {pack.category.toLowerCase()} landscape.</p></div>
            <div className="mt-8 grid gap-x-7 gap-y-0 sm:grid-cols-2 lg:grid-cols-3">
              {careers.map(([title, description], index) => <article key={title} className="border-t border-blue-900/15 py-5"><span className="text-[9px] font-bold uppercase tracking-[0.14em] text-blue-900">{index === 0 ? "High demand" : index === 1 ? "Growing field" : "Career direction"}</span><h3 className="mt-2 font-display text-lg font-semibold">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-600">{description}</p></article>)}
            </div>
          </div>
        </section>}

        <PackBenefits />

        <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 sm:px-9 lg:grid-cols-[.8fr_1.2fr] lg:px-16 lg:py-20">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-800">Questions, answered</p><h2 className="mt-2 max-w-sm font-display text-3xl font-semibold">Still have doubts?</h2><p className="mt-3 max-w-sm text-sm leading-6 text-slate-600">A few details to help you choose the right learning path.</p></div>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {[
              ["Are there prerequisites before starting?", "Most courses are designed to welcome beginners. Each course card includes a suggested level so you can choose a comfortable starting point."],
              ["How long does a course take?", "Duration varies by course. You can see the expected duration on every course card before making your selection."],
              ["Can I choose Live or Recorded classes?", "Yes. Select a learning mode for each course in your pack, so your mix can fit your schedule."],
              ["What support comes with a pack?", "Career packs include mentor guidance, practical projects, certificates for completed courses, and placement support."],
              ["Can I start courses later?", "An advisor can help you confirm access and start-date details for your selected pack."],
            ].map(([question, answer]) => <details key={question} className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900"><span>{question}</span><ChevronDown size={16} className="shrink-0 text-slate-500 transition group-open:rotate-180" /></summary><p className="max-w-2xl pt-3 text-xs leading-6 text-slate-600">{answer}</p></details>)}
          </div>
        </section>
      </main>
      <SiteFooter />
      <CourseDetailsDialog course={focusedCourse} onClose={() => setFocusedCourse(null)} />
    </div>
  );
}

function CustomPackBuilder() {
  const [category, setCategory] = useState("All fields");
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState({});
  const [focusedCourse, setFocusedCourse] = useState(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const selectedCourses = flexiblePackCourses.filter((course) => selection[course.id]).map((course) => ({ course, mode: selection[course.id] }));
  const total = selectedCourses.reduce((sum, { course, mode }) => sum + (mode === "Live" ? course.livePrice : course.recordedPrice), 0);
  const visibleCourses = useMemo(() => flexiblePackCourses.filter((course) => (category === "All fields" || course.field === category) && course.title.toLowerCase().includes(search.trim().toLowerCase())), [category, search]);

  function toggleCourse(course) {
    setSelection((current) => {
      const next = { ...current };
      if (next[course.id]) delete next[course.id];
      else {
        if (Object.keys(next).length >= 7) {
          setNotice("A custom pack can include up to 7 courses.");
          return current;
        }
        next[course.id] = "Recorded";
      }
      return next;
    });
    setNotice("");
  }

  function changeMode(courseId, mode) {
    setSelection((current) => ({ ...current, [courseId]: mode }));
  }

  return (
    <div className="min-h-screen bg-[#eef5ff] text-slate-900">
      <SiteNavbar />
      <main>
        <section className="relative isolate overflow-hidden bg-[#122d51] text-white">
          <div className="absolute inset-0 -z-10"><img src={careerPacks[0].image} alt="" className="h-full w-full object-cover opacity-30" /><div className="absolute inset-0 bg-gradient-to-r from-[#122d51] via-[#122d51]/90 to-[#122d51]/45" /></div>
          <div className="mx-auto max-w-[1440px] px-5 pb-11 pt-6 sm:px-9 sm:pb-14 lg:px-16">
            <Link to="/career-packs" className="inline-flex items-center gap-2 text-xs font-semibold text-white/70 hover:text-white"><ArrowLeft size={14} /> All career packs</Link>
            <div className="mt-8 max-w-3xl"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-200">Flexible bundle / custom fit</p><h1 className="mt-3 font-display text-4xl font-semibold leading-tight sm:text-5xl">Build your dream pack.</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-white/75">Choose 2–7 courses from different fields. Mix Live and Recorded classes to create a learning path that fits your goals.</p></div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-white/85"><span className="inline-flex items-center gap-2"><Check size={14} className="text-sky-200" />Pick 2–7 courses</span><span className="inline-flex items-center gap-2"><Check size={14} className="text-sky-200" />Mix learning modes</span><span className="inline-flex items-center gap-2"><Check size={14} className="text-sky-200" />Get certified</span></div>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-5 py-10 sm:px-9 lg:px-16 lg:py-14">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <div className="order-last lg:order-first">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-blue-800">{visibleCourses.length} courses</p><h2 className="mt-1 font-display text-2xl font-semibold">Choose your courses.</h2></div><label className="flex h-10 w-full items-center gap-2 rounded-md border border-slate-300 bg-white px-3 md:max-w-64"><Search size={15} className="text-slate-500" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search courses" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-slate-400" /></label></div>
              <div className="mt-5 flex gap-2 overflow-x-auto pb-2" aria-label="Filter courses by field">{customPackCategories.map((item) => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={`shrink-0 rounded-md px-3.5 py-2.5 text-[11px] font-semibold transition ${category === item ? "bg-slate-900 text-white" : "border border-slate-300 bg-white text-slate-600 hover:text-slate-900"}`}>{item}</button>)}</div>
              {notice && <p role="status" className="mt-3 text-xs font-semibold text-rose-800">{notice}</p>}
              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {visibleCourses.map((course) => <CourseCard key={course.id} course={course} mode={selection[course.id]} onToggle={toggleCourse} onModeChange={changeMode} onDetails={setFocusedCourse} maxed={selectedCourses.length >= 7 && !selection[course.id]} />)}
              </div>
              {visibleCourses.length === 0 && <p className="mt-8 rounded-md border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">No courses match your search.</p>}
            </div>
            <SelectionSummary selectedCourses={selectedCourses} total={total} title="Your pack" className="order-first lg:order-last">
              <div className="mt-4 flex items-center justify-between text-[10px] text-slate-500"><span>Course range</span><strong className="text-slate-800">2–7</strong></div>
              <button type="button" disabled={selectedCourses.length < 2} onClick={() => setReviewOpen(true)} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#086bd8] px-4 text-xs font-bold text-white transition hover:bg-[#0557b5] disabled:cursor-not-allowed disabled:bg-slate-300">Review your pack <ArrowRight size={15} /></button>
              <p className="mt-3 text-center text-[10px] leading-4 text-slate-500">Choose at least 2 courses to review your bundle.</p>
            </SelectionSummary>
          </div>
        </section>
      </main>
      <SiteFooter />
      <CourseDetailsDialog course={focusedCourse} onClose={() => setFocusedCourse(null)} />
      {reviewOpen && <div className="fixed inset-0 z-[120] grid place-items-center bg-slate-950/65 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setReviewOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="review-title" className="w-full max-w-lg rounded-lg bg-[#eef5ff] p-6 shadow-2xl sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-800">Custom bundle</p><h2 id="review-title" className="mt-2 font-display text-2xl font-semibold">Your learning mix.</h2></div><button type="button" onClick={() => setReviewOpen(false)} className="grid h-9 w-9 place-items-center rounded-md border border-slate-300 text-slate-600 hover:bg-white" aria-label="Close review"><X size={16} /></button></div><ul className="mt-5 max-h-64 space-y-3 overflow-y-auto border-y border-slate-200 py-4">{selectedCourses.map(({ course, mode }) => <li key={course.id} className="flex justify-between gap-3 text-xs"><span className="font-semibold text-slate-800">{course.title}<small className="block pt-1 font-normal text-slate-500">{course.field} / {mode}</small></span><span className="font-bold">{currency(mode === "Live" ? course.livePrice : course.recordedPrice)}</span></li>)}</ul><div className="mt-4 flex justify-between text-sm"><span className="text-slate-600">Bundle total</span><strong>{currency(total)}</strong></div><p className="mt-4 text-xs leading-5 text-slate-600">Your course mix is ready. An advisor can help confirm availability and enrollment details.</p><a href="https://wa.me/919579598632?text=Hi%20Jenovate%20team%2C%20I%27d%20like%20to%20confirm%20my%20custom%20Career%20Pack." target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#086bd8] px-4 text-xs font-bold text-white hover:bg-[#0557b5]">Talk to an advisor <ArrowRight size={15} /></a></section></div>}
    </div>
  );
}

function CareerPackPage({ forceCustom = false }) {
  const { packId } = useParams();
  if (forceCustom || packId === "make-your-own-pack") return <CustomPackBuilder />;
  const pack = careerPacks.find((item) => item.id === packId);
  if (!pack) return <div className="min-h-screen bg-[#eef5ff]"><SiteNavbar /><main className="mx-auto max-w-3xl px-5 py-24 text-center"><h1 className="font-display text-3xl font-semibold">We couldn’t find that pack.</h1><Link to="/career-packs" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-900">Browse career packs <ArrowRight size={15} /></Link></main><SiteFooter /></div>;
  return <PackDetail pack={pack} />;
}

export default CareerPackPage;