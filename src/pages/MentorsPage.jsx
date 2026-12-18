import { useMemo, useState } from "react";
import { ArrowRight, Award, Briefcase, Star, UsersRound } from "lucide-react";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";
import { getWhatsAppUrl, officialMentors } from "../data/jenovateData.js";
import { getPersonPortrait } from "../data/realisticPhotos.js";

function getInitials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function MentorsPage() {
  const categories = useMemo(
    () => ["All Mentors", ...new Set(officialMentors.map((m) => m.category))],
    [],
  );
  const [activeCategory, setActiveCategory] = useState("All Mentors");

  const visibleMentors = useMemo(() => {
    if (activeCategory === "All Mentors") return officialMentors;
    return officialMentors.filter((m) => m.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="min-h-screen bg-[#f4f8ff] text-[#10254a]">
      <SiteNavbar />
      <main>
        <section className="bg-gradient-to-br from-[#0d2447] via-[#133568] to-[#1a4b8f] text-white">
          <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-9 lg:px-12 lg:py-20">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-sky-200">
              <UsersRound size={14} /> Mentor Network
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-[1.08] sm:text-5xl">
              Learn from practitioners who have built it in industry.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
              Jenovate connects you with 120+ mentors across software engineering, AI &amp; data, cyber security, design, business, and human sciences.
            </p>
            <div className="mt-7 flex flex-wrap gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2"><UsersRound size={14} className="text-sky-300" /> 120+ Mentors</span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2"><Star size={14} className="text-amber-300" fill="currentColor" /> 4.8/5 Avg. Rating</span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2"><Briefcase size={14} className="text-sky-300" /> 10+ Top Companies</span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1320px] px-5 py-12 sm:px-9 lg:px-12 lg:py-16">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  activeCategory === cat
                    ? "bg-[#086bd8] text-white shadow-sm"
                    : "border border-[#d6e4f5] bg-white text-[#425571] hover:border-[#086bd8] hover:text-[#086bd8]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleMentors.map((mentor) => (
              <article
                key={mentor.name}
                className="flex flex-col justify-between rounded-2xl border border-[#dce6f4] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#086bd8]/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#ebf3fd] font-display text-sm font-extrabold text-[#086bd8]">
                        {getInitials(mentor.name)}
                        {getPersonPortrait(mentor) && (
                          <img
                            src={getPersonPortrait(mentor)}
                            alt={mentor.name}
                            width={48}
                            height={48}
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-cover"
                            onError={(e) => { e.currentTarget.style.display = "none"; }}
                          />
                        )}
                      </span>
                      <div>
                        <h2 className="font-display text-lg font-bold text-[#10254a]">{mentor.name}</h2>
                        <p className="text-xs font-semibold text-[#596d86]">{mentor.role}</p>
                        {mentor.company && (
                          <p className="text-[11px] font-bold text-[#086bd8]">{mentor.company}</p>
                        )}
                      </div>
                    </div>
                    {mentor.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#ebf3fd] px-2.5 py-1 text-[10px] font-bold text-[#086bd8]">
                        <Award size={11} /> Featured
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-xs leading-6 text-[#54657d]">{mentor.bio}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {mentor.specialties.map((item) => (
                      <span key={item} className="rounded-full bg-[#f4f8ff] px-2.5 py-1 text-[11px] font-semibold text-[#364b68]">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-[#54657d]">
                  <span className="inline-flex items-center gap-1 text-[#10254a]">
                    <Star size={13} className="text-amber-500" fill="currentColor" /> {mentor.rating} ({mentor.reviews} reviews)
                  </span>
                  <span>{mentor.sessions} sessions</span>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#d6e4f5] bg-white p-6 sm:flex-row sm:items-center sm:p-8 sm:pr-20">
            <div>
              <h2 className="font-display text-xl font-bold text-[#10254a]">Want 1:1 mentor guidance?</h2>
              <p className="mt-1 text-sm text-[#54657d]">Chat with our team to get matched with the right mentor and learning track.</p>
            </div>
            <a
              href={getWhatsAppUrl("Hi Jenovate team, I want to connect with a mentor for guidance.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#086bd8] px-5 text-xs font-bold text-white transition hover:bg-[#0557b5]"
            >
              Talk to a Mentor <ArrowRight size={14} />
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default MentorsPage;
