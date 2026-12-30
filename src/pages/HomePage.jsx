import { MessagesSquare, GraduationCap, FolderKanban, Globe2, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import CommunitySection from "../components/CommunitySection.jsx";
import CoursesSection from "../components/CoursesSection.jsx";
import AlumniPartnersSection from "../components/AlumniPartnersSection.jsx";
import CareerFinalCta from "../components/CareerFinalCta.jsx";
import CareerRoadmapWidget from "../components/CareerRoadmapWidget.jsx";
import CareerStepsSection from "../components/CareerStepsSection.jsx";
import UncapAiShowcase from "../components/UncapAiShowcase.jsx";
import FloatingSocialRail from "../components/FloatingSocialRail.jsx";
import HeroSection from "../components/HeroSection.jsx";
import LearningJourneySection from "../components/LearningJourneySection.jsx";
import LearnerStoriesSection from "../components/LearnerStoriesSection.jsx";
import MentorsSection from "../components/MentorsSection.jsx";
import ScrollReveal from "../components/ScrollReveal.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import UncapPlansSection from "../components/UncapPlansSection.jsx";

import "../components/HomeHeroRefinement.css";

function HomePage() {
  return (
    <>
      <main className="home-page min-h-screen bg-[#fafafa] text-[#1e304f]">
        <div className="home-hero-frame"><HeroSection /></div>
        <Link
          to="/wrapped/2026"
          className="wrapped-2026-fab"
          aria-label="See our Jenovate Wrapped 2026"
        >
          <span className="wrapped-2026-fab-badge" aria-hidden="true">2026</span>
          <span className="wrapped-2026-fab-surface">
            <span className="wrapped-2026-fab-arc wrapped-2026-fab-arc--bl" aria-hidden="true" />
            <span className="wrapped-2026-fab-arc wrapped-2026-fab-arc--tr" aria-hidden="true" />
            <span className="wrapped-2026-fab-label">
              See our Wrapped
              <Sparkles size={15} className="wrapped-2026-fab-spark" aria-hidden="true" />
            </span>
          </span>
        </Link>
        <div className="home-quick-actions">
          <button className="home-inline-callback" type="button" onClick={() => window.dispatchEvent(new CustomEvent("uncap:open-lead-prompt", { detail: { source: "Callback request" } }))}>
            Request a callback
          </button>
          <FloatingSocialRail inline />
        </div>
        <section className="unlox-kpi-strip" aria-label="Jenovate platform highlights">
          <div className="unlox-kpi-grid">
            <div className="unlox-kpi-item">
              <MessagesSquare aria-hidden="true" strokeWidth={1.8} />
              <strong>1:1</strong>
              <span>Mentor &amp; Career Guidance</span>
            </div>
            <div className="unlox-kpi-item">
              <GraduationCap aria-hidden="true" strokeWidth={1.8} />
              <strong>40+</strong>
              <span>Industry-Aligned Programs</span>
            </div>
            <div className="unlox-kpi-item">
              <FolderKanban aria-hidden="true" strokeWidth={1.8} />
              <strong>100%</strong>
              <span>Project-Based Curriculum</span>
            </div>
            <div className="unlox-kpi-item">
              <Globe2 aria-hidden="true" strokeWidth={1.8} />
              <strong>24/7</strong>
              <span>LMS &amp; Community Access</span>
            </div>
          </div>
        </section>
        <ScrollReveal><CommunitySection /></ScrollReveal>
        <ScrollReveal><UncapAiShowcase /></ScrollReveal>
        <ScrollReveal><CoursesSection /></ScrollReveal>
        <ScrollReveal><UncapPlansSection /></ScrollReveal>
        <ScrollReveal><LearningJourneySection /></ScrollReveal>
        <ScrollReveal><CareerStepsSection /></ScrollReveal>
        <ScrollReveal><CareerRoadmapWidget /></ScrollReveal>
        <ScrollReveal><MentorsSection /></ScrollReveal>
        <ScrollReveal><LearnerStoriesSection /></ScrollReveal>
        <ScrollReveal><AlumniPartnersSection /></ScrollReveal>
        <ScrollReveal><CareerFinalCta /></ScrollReveal>
      </main>
      <SiteFooter />

    </>
  );
}

export default HomePage;
