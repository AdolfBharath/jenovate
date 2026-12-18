import { ArrowRight, Award, Briefcase, Star, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import { officialMentors } from "../data/jenovateData.js";
import { getPersonPortrait } from "../data/realisticPhotos.js";

function getInitials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function MentorsSection() {
  const featuredMentor = officialMentors.find((m) => m.featured) || officialMentors[0];
  const spotlightMentors = officialMentors.filter((m) => m.name !== featuredMentor.name).slice(0, 6);

  return (
    <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-9 lg:px-12 lg:py-20" id="mentors" aria-labelledby="mentors-title">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#086bd8]">Mentor Network</p>
          <h2 id="mentors-title" className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#10254a] sm:text-4xl">
            Learn from those who have lived it.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#54657d]">
            Get direct feedback, portfolio reviews, and career guidance from experienced engineers, analysts, designers, and specialists.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs font-bold text-[#10254a]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6e4f5] bg-white px-3.5 py-2 shadow-sm">
            <UsersRound size={14} className="text-[#086bd8]" /> 120+ Mentors
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6e4f5] bg-white px-3.5 py-2 shadow-sm">
            <Star size={14} className="text-amber-500" fill="currentColor" /> 4.8/5 Avg. Rating
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6e4f5] bg-white px-3.5 py-2 shadow-sm">
            <Briefcase size={14} className="text-[#086bd8]" /> 10+ Top Companies
          </span>
        </div>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.05fr_1.45fr]">
        {/* Featured Mentor */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#d8e6f7] bg-gradient-to-br from-[#0f294d] to-[#173e73] p-6 text-white shadow-lg sm:p-8">
          <div>
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-200">
                <Award size={13} /> Featured Mentor
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
                <Star size={14} fill="currentColor" /> {featuredMentor.rating} ({featuredMentor.reviews} reviews)
              </span>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#8ec9ff] font-display text-xl font-extrabold text-[#10254a] ring-2 ring-white/25">
                {getInitials(featuredMentor.name)}
                {getPersonPortrait(featuredMentor) && (
                  <img
                    src={getPersonPortrait(featuredMentor)}
                    alt={featuredMentor.name}
                    width={64}
                    height={64}
                    loading="eager"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                  />
                )}
              </span>
              <div>
                <h3 className="font-display text-2xl font-bold">{featuredMentor.name}</h3>
                <p className="text-sm text-sky-200">{featuredMentor.role}</p>
                {featuredMentor.company && (
                  <p className="mt-0.5 text-xs font-semibold text-white/75">{featuredMentor.company} · {featuredMentor.experience}</p>
                )}
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-white/85">{featuredMentor.bio}</p>

            <div className="mt-5 flex flex-wrap gap-2">
              {featuredMentor.specialties.map((item) => (
                <span key={item} className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-white/15 pt-5">
            <span className="text-xs font-semibold text-sky-200">{featuredMentor.sessions} sessions handled</span>
            <Link
              to="/mentors"
              className="inline-flex items-center gap-2 rounded-full bg-[#8ec9ff] px-4 py-2 text-xs font-bold text-[#10254a] transition hover:bg-white"
            >
              Meet all mentors <ArrowRight size={14} />
            </Link>
          </div>
        </article>

        {/* Popular Mentors Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {spotlightMentors.map((mentor) => (
            <article
              key={mentor.name}
              className="flex flex-col justify-between rounded-2xl border border-[#dce6f4] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#086bd8]/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#ebf3fd] font-display text-sm font-extrabold text-[#086bd8]">
                    {getInitials(mentor.name)}
                    {getPersonPortrait(mentor) && (
                      <img
                        src={getPersonPortrait(mentor)}
                        alt={mentor.name}
                        width={44}
                        height={44}
                        loading="eager"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover"
                        onError={(e) => { e.currentTarget.style.display = "none"; }}
                      />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-base font-bold text-[#10254a]">{mentor.name}</h3>
                    <p className="truncate text-xs font-medium text-[#596d86]">{mentor.role}</p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-3 text-xs leading-5 text-[#54657d]">{mentor.bio}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-semibold text-[#54657d]">
                <span className="inline-flex items-center gap-1 text-[#10254a]">
                  <Star size={12} className="text-amber-500" fill="currentColor" /> {mentor.rating}
                </span>
                <span>{mentor.sessions} sessions</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default MentorsSection;
