import { useState } from "react";
import { ArrowRight, CheckCircle2, Clock, Compass, Layers, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import "./CareerRoadmapWidget.css";

const GOALS = [
  {
    id: "ai-engineer",
    label: "AI Systems Engineer",
    plan: "pro",
    planLabel: "Launchpad Pro",
    projects: "4 Production AI Apps",
    outcome: "RAG pipelines, AI agents & deployed portfolio",
  },
  {
    id: "fullstack",
    label: "Full-Stack Developer",
    plan: "pro",
    planLabel: "Launchpad Pro",
    projects: "3 Live Web Platforms",
    outcome: "React, APIs, auth & cloud deployment",
  },
  {
    id: "designer",
    label: "Product & UI/UX Designer",
    plan: "basics",
    planLabel: "Launchpad Basics",
    projects: "3 Case Studies",
    outcome: "Design systems, Figma prototypes & user research",
  },
  {
    id: "analyst",
    label: "Data & Business Analyst",
    plan: "advanced",
    planLabel: "Launchpad Advanced",
    projects: "4 Analytics Dashboards",
    outcome: "SQL, Python, BI storytelling & forecasting",
  },
];

const STAGES = [
  { id: "beginner", label: "Beginner / Student", paceFactor: 1.2 },
  { id: "intermediate", label: "Coding Basics", paceFactor: 1.0 },
  { id: "switcher", label: "Career Switcher", paceFactor: 0.9 },
];

const HOURS = [
  { id: "5h", label: "5 hrs / week", weeks: 16 },
  { id: "10h", label: "10 hrs / week", weeks: 12 },
  { id: "15h", label: "15+ hrs / week", weeks: 8 },
];

export default function CareerRoadmapWidget() {
  const [goalId, setGoalId] = useState(GOALS[0].id);
  const [stageId, setStageId] = useState(STAGES[0].id);
  const [hoursId, setHoursId] = useState(HOURS[1].id);

  const goal = GOALS.find((g) => g.id === goalId) || GOALS[0];
  const stage = STAGES.find((s) => s.id === stageId) || STAGES[0];
  const hour = HOURS.find((h) => h.id === hoursId) || HOURS[1];

  const totalWeeks = Math.max(6, Math.round(hour.weeks * stage.paceFactor));
  const phase1 = Math.max(2, Math.round(totalWeeks * 0.34));
  const phase2 = Math.max(2, Math.round(totalWeeks * 0.36));
  const phase3 = Math.max(2, totalWeeks - phase1 - phase2);

  return (
    <section className="jv-roadmap-section" aria-labelledby="jv-roadmap-title">
      <div className="jv-roadmap-shell">
        <header className="jv-roadmap-header">
          <span className="jv-roadmap-eyebrow">
            <Sparkles size={13} /> INTERACTIVE CAREER PLANNER
          </span>
          <h2 id="jv-roadmap-title">Preview Your Personalized Learning Roadmap</h2>
          <p>
            Select your target role, starting point, and weekly commitment to see a structured milestone plan.
          </p>
        </header>

        <div className="jv-roadmap-grid">
          {/* Left Controls */}
          <div className="jv-roadmap-controls">
            <div className="jv-control-group">
              <span className="jv-control-label">
                <Compass size={14} /> 1. Target Career Track
              </span>
              <div className="jv-chip-row">
                {GOALS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setGoalId(item.id)}
                    className={`jv-chip-btn ${goalId === item.id ? "is-active" : ""}`}
                    aria-pressed={goalId === item.id}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="jv-control-group">
              <span className="jv-control-label">
                <Layers size={14} /> 2. Current Experience
              </span>
              <div className="jv-chip-row">
                {STAGES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStageId(item.id)}
                    className={`jv-chip-btn ${stageId === item.id ? "is-active" : ""}`}
                    aria-pressed={stageId === item.id}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="jv-control-group">
              <span className="jv-control-label">
                <Clock size={14} /> 3. Weekly Time Commitment
              </span>
              <div className="jv-chip-row">
                {HOURS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setHoursId(item.id)}
                    className={`jv-chip-btn ${hoursId === item.id ? "is-active" : ""}`}
                    aria-pressed={hoursId === item.id}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Live Blueprint Output */}
          <div className="jv-roadmap-output">
            <div className="jv-output-top">
              <div>
                <small>Estimated Completion</small>
                <strong>{totalWeeks} Weeks</strong>
              </div>
              <div>
                <small>Portfolio Deliverable</small>
                <strong>{goal.projects}</strong>
              </div>
              <div>
                <small>Recommended Bundle</small>
                <strong className="is-accent">{goal.planLabel}</strong>
              </div>
            </div>

            <div className="jv-phases-list">
              <div className="jv-phase-item">
                <span className="jv-phase-badge">Weeks 1–{phase1}</span>
                <div>
                  <strong>Core Foundations &amp; Daily Practice</strong>
                  <p>Structured lessons, LMS streak quests, and mentor-guided fundamentals.</p>
                </div>
              </div>
              <div className="jv-phase-item">
                <span className="jv-phase-badge">Weeks {phase1 + 1}–{phase1 + phase2}</span>
                <div>
                  <strong>Real-World Capstone Execution</strong>
                  <p>{goal.outcome} with code/design reviews.</p>
                </div>
              </div>
              <div className="jv-phase-item">
                <span className="jv-phase-badge">Weeks {phase1 + phase2 + 1}–{totalWeeks}</span>
                <div>
                  <strong>Career Readiness &amp; Mock Interviews</strong>
                  <p>ATS resume polish, dual certification, and placement prep.</p>
                </div>
              </div>
            </div>

            <div className="jv-output-footer">
              <span className="jv-output-note">
                <CheckCircle2 size={15} /> Includes 1:1 mentor feedback &amp; verified certificate
              </span>
              <Link to={`/launchpad?plan=${goal.plan}`} className="jv-roadmap-cta">
                Start This Roadmap <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
