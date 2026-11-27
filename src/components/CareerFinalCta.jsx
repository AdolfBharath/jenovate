import { ArrowRight, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { getWhatsAppUrl } from "../data/jenovateData.js";

function CareerFinalCta() {
  return (
    <section className="career-final-cta" id="career-final-cta" aria-labelledby="career-final-title">
      <div className="career-final-copy">
        <p className="career-eyebrow">Your next chapter starts here</p>
        <h2 id="career-final-title">Ready to Transform Your Career?</h2>
        <p>Join learners building practical skills, real projects, and job-ready portfolios with Jenovate.</p>
        <div className="career-final-actions">
          <Link className="career-primary-button" to="/launchpad">Explore Launchpad <ArrowRight size={16} /></Link>
          <a
            className="career-secondary-button"
            href={getWhatsAppUrl("Hi Jenovate team, I'd like to talk to an advisor about your programs.")}
            target="_blank"
            rel="noopener noreferrer"
          >
            Talk to Advisor
          </a>
        </div>
      </div>
      <div className="career-proof-points" aria-label="Program highlights">
        <span><Star size={15} fill="currentColor" />4.8/5 Avg. Rating</span>
        <span>120+ Mentor Network</span>
        <span>24+ Courses &amp; Workshops</span>
      </div>
    </section>
  );
}

export default CareerFinalCta;
