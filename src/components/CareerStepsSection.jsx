import { ArrowRight, BadgeCheck, BriefcaseBusiness, Check, Compass, FolderKanban, UsersRound, X } from "lucide-react";
import { Link } from "react-router-dom";
import "./CareerSections.css";

const steps = [
  { title: "Choose Your Path", description: "Explore industry-aligned tech courses and choose a path that fits your career goals.", icon: Compass },
  { title: "Learn from Experts", description: "Attend live interactive classes and mentorship sessions led by professionals from top tech companies.", icon: UsersRound },
  { title: "Build Real Projects", description: "Apply your knowledge through capstone projects inspired by real industry challenges.", icon: FolderKanban },
  { title: "Earn Certification", description: "Receive a globally recognized internship completion certificate to validate your new skills.", icon: BadgeCheck },
  { title: "Get Hired", description: "Prepare for your next role with placement support, mock interviews, and resume guidance.", icon: BriefcaseBusiness },
];

const comparisonRows = [
  { feature: "1:1 Live Mentor Feedback & Doubt Clearing", jenovate: true, others: false },
  { feature: "Real Industry Capstone & GitHub Portfolio", jenovate: true, others: false },
  { feature: "Structured Streak, Coins & Gamified LMS", jenovate: true, others: false },
  { feature: "Mock Interviews & Resume Builder Support", jenovate: true, others: false },
  { feature: "Verified Dual Industry Certifications", jenovate: true, others: true },
];

function CareerStepsSection() {
  return (
    <section className="career-steps-section" id="career-steps" aria-labelledby="career-steps-title">
      <header className="career-section-heading">
        <p className="career-eyebrow">UPSKILLING THAT OFFERS MORE THAN A CERTIFICATE</p>
        <h2 id="career-steps-title">Your Journey to Success</h2>
        <p>A simplified five-step process to transform your career from beginner to professional.</p>
      </header>
      <ol className="career-steps-grid is-architectural">
        {steps.map(({ title, description, icon: Icon }, index) => (
          <li className="career-step-card" key={title}>
            <div className="career-step-topline">
              <span>{String(index + 1).padStart(2, "0")}</span>
              <Icon size={26} strokeWidth={1.6} />
            </div>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ol>

      {/* Unlox-style Comparison Table */}
      <div className="unlox-comparison-wrap" aria-labelledby="unlox-compare-title">
        <header className="unlox-comparison-head">
          <p className="career-eyebrow">YOUR EASY FUTURE STARTS HERE</p>
          <h3 id="unlox-compare-title">Why Learners Choose Jenovate</h3>
        </header>
        <div className="unlox-comparison-table-shell">
          <table className="unlox-comparison-table">
            <thead>
              <tr>
                <th>What You Get</th>
                <th>Jenovate Programs</th>
                <th>Ordinary Courses</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row) => (
                <tr key={row.feature}>
                  <td>{row.feature}</td>
                  <td>
                    <span className="unlox-cmp-yes" aria-label="Included">
                      <Check size={16} strokeWidth={2.5} />
                    </span>
                  </td>
                  <td>
                    {row.others ? (
                      <span className="unlox-cmp-yes" aria-label="Included">
                        <Check size={16} strokeWidth={2.5} />
                      </span>
                    ) : (
                      <span className="unlox-cmp-no" aria-label="Not included">
                        <X size={16} strokeWidth={2.2} />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="career-steps-action">
        <Link className="career-primary-button" to="/courses">Start Your Journey Now <ArrowRight size={16} /></Link>
      </div>
    </section>
  );
}

export default CareerStepsSection;
