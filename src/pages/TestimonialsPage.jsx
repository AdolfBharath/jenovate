import { ArrowRight, Quote, Star } from "lucide-react";
import { Link } from "react-router-dom";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";
import { officialStats, officialTestimonials } from "../data/jenovateData.js";
import { getPersonPortrait } from "../data/realisticPhotos.js";

function getInitials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function TestimonialsPage() {
  return (
    <div className="min-h-screen bg-[#f4f8ff] text-[#10254a]">
      <SiteNavbar />
      <main>
        <section className="bg-gradient-to-br from-[#0d2447] via-[#133568] to-[#1a4b8f] text-white">
          <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-9 lg:px-12 lg:py-20">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-200">Learner Voices</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-[1.08] sm:text-5xl">
              Words From Our Learners
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
              Real reflections from students and early-career learners building practical skills, projects, and confidence with Jenovate.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {officialStats.map((stat) => (
                <div key={stat.label} className="rounded-xl border border-white/15 bg-white/10 p-4">
                  <strong className="font-display text-2xl font-extrabold text-white">{stat.value}</strong>
                  <span className="mt-1 block text-xs text-sky-200">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1320px] px-5 py-12 sm:px-9 lg:px-12 lg:py-16">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {officialTestimonials.map((item) => (
              <article
                key={`${item.name}-${item.track}`}
                className="flex flex-col justify-between rounded-2xl border border-[#dce6f4] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-amber-500" aria-label="5 out of 5 stars">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} size={13} fill="currentColor" />
                      ))}
                    </div>
                    <Quote size={16} className="text-[#8ab4e8]" />
                  </div>
                  <span className="mt-4 inline-block rounded-full bg-[#ebf3fd] px-3 py-1 text-[11px] font-bold text-[#086bd8]">
                    {item.track}
                  </span>
                  <blockquote className="mt-4 text-sm leading-relaxed text-[#364b68]">
                    “{item.quote}”
                  </blockquote>
                </div>
                <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                  <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[#ebf3fd] text-xs font-extrabold text-[#086bd8]">
                    {getInitials(item.name)}
                    {getPersonPortrait(item) && (
                      <img
                        src={getPersonPortrait(item)}
                        alt={item.name}
                        width={40}
                        height={40}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover"
                        onError={(e) => { e.currentTarget.style.display = "none"; }}
                      />
                    )}
                  </span>
                  <div>
                    <strong className="block text-sm font-bold text-[#10254a]">{item.name}</strong>
                    <span className="text-xs text-[#596d86]">{item.affiliation}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/launchpad"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#086bd8] px-6 text-sm font-bold text-white transition hover:bg-[#0557b5]"
            >
              Start Your Learning Journey <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default TestimonialsPage;
