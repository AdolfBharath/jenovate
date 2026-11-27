import { ArrowRight, BadgeCheck, BriefcaseBusiness, Compass, FolderKanban, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import "./CareerSections.css";

const steps = [
  { title: "Choose Your Path", description: "Explore industry-aligned tech courses and choose a path that fits your career goals.", icon: Compass },
  { title: "Learn from Experts", description: "Attend live interactive classes and mentorship sessions led by professionals from top tech companies.", icon: UsersRound },
  { title: "Build Real Projects", description: "Apply your knowledge through capstone projects inspired by real industry challenges.", icon: FolderKanban },
  { title: "Earn Certification", description: "Receive a globally recognized internship completion certificate to validate your new skills.", icon: BadgeCheck },
  { title: "Get Hired", description: "Prepare for your next role with placement support, mock interviews, and resume guidance.", icon: BriefcaseBusiness },
];

function CareerStepsSection() {
  return (
    <section className="career-steps-section" id="career-steps" aria-labelledby="career-steps-title">
      <header className="career-section-heading">
        <p className="career-eyebrow">A clearer path forward</p>
        <h2 id="career-steps-title">Your Journey to Success</h2>
        <p>A simplified five-step process to transform your career from beginner to professional.</p>
      </header>
      <ol className="career-steps-grid">
        {steps.map(({ title, description, icon: Icon }, index) => (
          <li className="career-step-card" key={title}>
            <div className="career-step-topline"><span>{String(index + 1).padStart(2, "0")}</span><Icon size={19} strokeWidth={1.7} /></div>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ol>
      <div className="career-steps-action">
        <Link className="career-primary-button" to="/courses">Start Your Journey Now <ArrowRight size={16} /></Link>
      </div>
    </section>
  );
}

export default CareerStepsSection;
