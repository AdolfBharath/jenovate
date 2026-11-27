import { ArrowRight, Star } from "lucide-react";
import { Link } from "react-router-dom";

function CareerFinalCta() {
  return (
    <>
      <section className="career-final-cta" id="career-final-cta" aria-labelledby="career-final-title">
        <div className="career-final-copy">
          <p className="career-eyebrow">Your next chapter starts here</p>
          <h2 id="career-final-title">Ready to Transform Your Career?</h2>
          <p>Join learners building practical skills and moving toward meaningful career opportunities with Jenovate.</p>
          <div className="career-final-actions">
            <Link className="career-primary-button" to="/courses">Start Learning Now <ArrowRight size={16} /></Link>
            <a className="career-secondary-button" href="https://wa.me/918904626494" target="_blank" rel="noopener noreferrer">Talk to Advisor</a>
          </div>
        </div>
        <div className="career-proof-points" aria-label="Program highlights">
          <span><Star size={15} fill="currentColor" />4.9/5 Rating</span>
          <span>50,000+ Students</span>
          <span>100% Placement Support</span>
        </div>
      </section>
    </>
  );
}

export default CareerFinalCta;
