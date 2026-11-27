import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, BadgeCheck, BriefcaseBusiness, Search, Sparkles, Star } from "lucide-react";
import { Link } from "react-router-dom";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";
import { careerPacks } from "../data/careerPacks.js";

const filters = ["All packs", "Technology", "Business", "Life Sciences", "Creative"];

function CareerPackCard({ pack, index }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(37,34,30,0.11)]">
      <Link to={`/career-pack/${pack.id}`} className="relative block aspect-[1.55] overflow-hidden bg-slate-200" aria-label={`Explore ${pack.title}`}>
        {!imageFailed && <img src={pack.image} alt="" loading="lazy" onError={() => setImageFailed(true)} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-transparent" />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-sm bg-white/90 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-800 backdrop-blur-sm">
          <BriefcaseBusiness size={12} /> Official pack
        </span>
        <span className="absolute bottom-4 left-4 text-xs font-medium text-white/80">{pack.category}</span>
        <span className="absolute bottom-3 right-4 font-display text-5xl font-extrabold leading-none text-white/20">{String(index + 1).padStart(2, "0")}</span>
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5"><Star size={13} fill="currentColor" className="text-amber-500" />{pack.rating} learner rating</span>
          <span>{pack.enrolled} enrolled</span>
        </div>
        <h2 className="mt-3 font-display text-[21px] font-bold leading-tight text-slate-900">{pack.title}</h2>
        <p className="mt-2 min-h-11 text-sm leading-6 text-slate-600">{pack.subtitle}</p>
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-xs font-medium text-slate-500">{pack.courses.length} courses</span>
          <Link to={`/career-pack/${pack.id}`} className="inline-flex items-center gap-2 text-xs font-bold text-[#086bd8] transition group-hover:gap-3">
            Explore pack <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}

function CareerPacksPage() {
  const [activeFilter, setActiveFilter] = useState("All packs");
  const [search, setSearch] = useState("");
  const visiblePacks = useMemo(() => careerPacks.filter((pack) => {
    const matchesFilter = activeFilter === "All packs"
      || (activeFilter === "Technology" && ["Technology", "Coding", "Future Tech"].includes(pack.category))
      || (activeFilter === "Business" && ["Finance", "Entrepreneurship", "Marketing"].includes(pack.category))
      || (activeFilter === "Life Sciences" && pack.category === "Life Sciences")
      || (activeFilter === "Creative" && pack.category === "Creative & Design");
    return matchesFilter && `${pack.title} ${pack.category}`.toLowerCase().includes(search.trim().toLowerCase());
  }), [activeFilter, search]);

  return (
    <div className="min-h-screen bg-[#eef5ff] text-slate-900">
      <SiteNavbar />
      <main>
        <section className="relative isolate overflow-hidden bg-[#132b4c] text-white">
          <div className="absolute inset-0 -z-10">
            <img src={careerPacks[0].image} alt="" className="h-full w-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#132b4c] via-[#132b4c]/90 to-[#132b4c]/25" />
          </div>
          <div className="mx-auto grid min-h-[370px] max-w-[1440px] items-end gap-12 px-5 pb-11 pt-16 sm:px-9 sm:pb-14 lg:min-h-[450px] lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center lg:px-16">
            <div className="max-w-3xl">
              <p className="mb-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-sky-200"><span className="h-px w-7 bg-lime-300" />Career packs / Jenovate</p>
              <h1 className="font-display text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-[64px]">Choose a direction.<br /><span className="text-sky-200">Build the skills.</span></h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">Focused learning paths that bring practical courses, mentor guidance, and real projects into one place.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#pack-catalog" className="inline-flex min-h-12 items-center gap-3 rounded-md bg-lime-300 px-5 text-sm font-bold text-slate-950 transition hover:bg-lime-200">Find your pack <ArrowRight size={17} /></a>
                <Link to="/make-your-own-pack" className="inline-flex min-h-12 items-center gap-2 rounded-md border border-white/30 px-5 text-sm font-semibold text-white transition hover:border-white hover:bg-white/10">Build a custom pack <ArrowUpRight size={16} /></Link>
              </div>
            </div>
            <div className="hidden border-l border-white/20 pl-7 lg:block">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">Find your focus</span>
              <div className="mt-5 space-y-4">
                {[
                  ["01", "Pick a career path"],
                  ["02", "Learn from industry mentors"],
                  ["03", "Build proof of your skills"],
                ].map(([number, label]) => (
                  <div key={number} className="flex items-center gap-3 border-b border-white/15 pb-3">
                    <span className="font-display text-sm font-bold text-sky-200">{number}</span>
                    <span className="text-sm text-white/85">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="pack-catalog" className="mx-auto max-w-[1440px] px-5 py-14 sm:px-9 sm:py-20 lg:px-16">
          <div className="flex flex-col justify-between gap-7 border-b border-slate-200 pb-7 lg:flex-row lg:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-blue-800">Find your path</p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-slate-900 sm:text-4xl">Career packs built around you.</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Choose a guided pack or combine courses from different fields to make your own.</p>
            </div>
            <label className="flex h-11 w-full items-center gap-2.5 rounded-md border border-slate-300 bg-white px-3.5 focus-within:border-blue-800 lg:max-w-[280px]">
              <Search size={16} className="text-slate-500" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search career packs" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" />
            </label>
          </div>

          <div className="mt-6 flex gap-2 overflow-x-auto pb-2" aria-label="Filter career packs">
            {filters.map((filter) => (
              <button key={filter} type="button" onClick={() => setActiveFilter(filter)} aria-pressed={activeFilter === filter} className={`shrink-0 rounded-md px-4 py-2.5 text-xs font-semibold transition ${activeFilter === filter ? "bg-slate-900 text-white" : "border border-slate-300 bg-white text-slate-600 hover:border-slate-500 hover:text-slate-900"}`}>
                {filter}
              </button>
            ))}
          </div>

          {visiblePacks.length > 0 ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visiblePacks.map((pack, index) => <CareerPackCard key={pack.id} pack={pack} index={index} />)}
              <Link to="/make-your-own-pack" className="group relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-lg bg-[#d9e7da] p-6 text-slate-900 transition hover:bg-[#cfe1d0] sm:p-8">
                <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full border border-blue-900/15 transition duration-500 group-hover:scale-110" />
                <div className="absolute -right-2 top-0 h-36 w-36 rounded-full border border-blue-900/15" />
                <div className="relative">
                  <span className="grid h-11 w-11 place-items-center rounded-md bg-white/75 text-blue-900"><Sparkles size={20} /></span>
                  <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-900">Flexible bundle</p>
                  <h2 className="mt-2 max-w-xs font-display text-3xl font-semibold leading-tight">Make your own pack.</h2>
                  <p className="mt-3 max-w-xs text-sm leading-6 text-slate-700">Bring your interests together. Choose 2–7 courses and set the learning mode for each.</p>
                </div>
                <span className="relative mt-9 inline-flex items-center gap-2 text-sm font-bold text-blue-950">Start building <ArrowRight size={17} className="transition group-hover:translate-x-1" /></span>
              </Link>
            </div>
          ) : (
            <p className="mt-10 rounded-md border border-dashed border-slate-300 px-5 py-10 text-center text-sm text-slate-600">No packs match this search.</p>
          )}
        </section>

        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-10 sm:grid-cols-3 sm:px-9 lg:px-16">
            {[
              ["91%", "course completion"],
              ["15,200+", "learners enrolled"],
              ["4.8 / 5", "learner satisfaction"],
            ].map(([value, label]) => (
              <div key={label} className="flex items-baseline gap-3 border-b border-slate-100 pb-4 last:border-0 sm:block sm:border-0 sm:pb-0">
                <strong className="font-display text-3xl font-semibold text-slate-900">{value}</strong>
                <span className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500">{label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto flex max-w-[1440px] flex-col justify-between gap-5 px-5 py-12 sm:flex-row sm:items-center sm:px-9 lg:px-16">
          <div className="flex items-start gap-3">
            <BadgeCheck size={21} className="mt-0.5 shrink-0 text-blue-800" />
            <div><h2 className="font-display text-xl font-semibold">Your next move can be a custom one.</h2><p className="mt-1 text-sm text-slate-600">Combine skills across technology, business, life sciences, and design.</p></div>
          </div>
          <Link to="/make-your-own-pack" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-[#086bd8] px-5 text-sm font-semibold text-white transition hover:bg-[#0557b5]">Build your pack <ArrowRight size={16} /></Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default CareerPacksPage;