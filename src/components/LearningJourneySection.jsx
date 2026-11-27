import { useState } from "react";
import { Mic, Phone, Sparkles, Video } from "lucide-react";
import { Link } from "react-router-dom";
import learningImage from "../assets/Small Lessons · Big Momentum.webp";
import "./LearningJourneySection.css";

const steps = [
  {
    description: "Follow a guided step-by-step learning journey designed to take you from beginner to confident learner.",
    benefits: ["Guided learning path", "Real project-based learning", "Completion certificate"],
  },
  {
    description: "Learn practical skills through focused lessons that fit your goals and your schedule.",
    benefits: ["Short, focused lessons", "Learn at your own pace", "Track your progress"],
  },
  {
    description: "Put new ideas into practice with projects made to build real-world confidence.",
    benefits: ["Hands-on projects", "Useful feedback", "Portfolio-ready work"],
  },
  {
    description: "Finish with skills you can show, share, and take into your next opportunity.",
    benefits: ["Recognized certificate", "Share your achievement", "Plan your next step"],
  },
];

function LearningJourneySection() {
  const [activeStep, setActiveStep] = useState(0);
  const step = steps[activeStep];

  return (
    <section className="learning-journey-section" id="learning-journey" aria-label="Learning journey">
      <div className="learning-journey-layout">
        <div className="journey-visual">
          <img className="journey-image" src={learningImage} alt="Short lessons that build learning momentum" />
          <div className="journey-call-controls" aria-hidden="true">
            <span><Mic size={15} /></span>
            <span className="journey-call-end"><Phone size={15} fill="currentColor" /></span>
            <span><Video size={15} /></span>
          </div>
        </div>

        <div className="journey-content">
          <nav className="journey-steps" aria-label="Learning journey steps">
            {steps.map((_, index) => (
              <button
                className={`journey-step ${activeStep === index ? "is-active" : ""}`}
                key={index}
                onClick={() => setActiveStep(index)}
                aria-label={`Step ${index + 1}`}
                aria-current={activeStep === index ? "step" : undefined}
              >
                {String(index + 1).padStart(2, "0")}
              </button>
            ))}
          </nav>

          <h2 className="journey-description" key={activeStep}>{step.description}</h2>
          <ul className="journey-benefits">
            {step.benefits.map((benefit) => (
              <li key={benefit}><Sparkles size={15} fill="currentColor" />{benefit}</li>
            ))}
          </ul>
          <Link className="journey-cta" to="/courses">Get a free counselling <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
}

export default LearningJourneySection;
