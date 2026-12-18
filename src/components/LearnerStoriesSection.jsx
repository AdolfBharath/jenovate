import { ArrowRight, Quote } from "lucide-react";
import { Link } from "react-router-dom";
import { officialTestimonials } from "../data/jenovateData.js";
import { getPersonPortrait } from "../data/realisticPhotos.js";

function getInitials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function LearnerStoriesSection() {
  const half = Math.ceil(officialTestimonials.length / 2);
  const storyRows = [officialTestimonials.slice(0, half), officialTestimonials.slice(half)];

  return (
    <section className="learner-stories-section" id="learner-stories" aria-labelledby="learner-stories-title">
      <header className="career-section-heading">
        <p className="career-eyebrow">Real stories, real progress</p>
        <h2 id="learner-stories-title">Words From Our Learners</h2>
        <p>Hear how students and early-career learners build skills, portfolios, and confidence with Jenovate.</p>
      </header>
      <div className="learner-stories-marquee" aria-label="Learner testimonials">
        {storyRows.map((rowStories, rowIndex) => (
          <div className={`learner-stories-row ${rowIndex === 1 ? "is-reversed" : ""}`} key={rowIndex}>
            <div className="learner-stories-track">
              {[0, 1].map((copyIndex) => (
                <div className="learner-stories-set" key={copyIndex} aria-hidden={copyIndex === 1}>
                  {rowStories.map((story) => (
                    <article className="learner-story-card" key={`${copyIndex}-${story.name}`}>
                      <div className="story-card-profile">
                        <span className="story-avatar" aria-hidden="true">
                          <span>{getInitials(story.name)}</span>
                          {getPersonPortrait(story) && (
                            <img
                              src={getPersonPortrait(story)}
                              alt={story.name}
                              width={56}
                              height={56}
                              loading="eager"
                              decoding="async"
                              onError={(e) => { e.currentTarget.style.display = "none"; }}
                            />
                          )}
                        </span>
                        <div className="story-person">
                          <strong>{story.name}</strong>
                          <span>{story.affiliation}</span>
                        </div>
                        <span className="story-quote-icon" aria-hidden="true"><Quote size={16} /></span>
                      </div>
                      <span className="story-track-label">{story.track}</span>
                      <blockquote>{story.quote}</blockquote>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 text-center">
        <Link
          to="/testimonials"
          className="inline-flex items-center gap-2 rounded-full border border-[#c7d8ee] bg-white px-5 py-2.5 text-xs font-bold text-[#086bd8] shadow-sm transition hover:border-[#086bd8] hover:bg-[#edf4ff]"
        >
          Read all learner stories <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  );
}

export default LearnerStoriesSection;
