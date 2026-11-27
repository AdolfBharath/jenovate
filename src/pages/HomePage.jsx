import CommunitySection from "../components/CommunitySection.jsx";
import CoursesSection from "../components/CoursesSection.jsx";
import AlumniPartnersSection from "../components/AlumniPartnersSection.jsx";
import CareerFinalCta from "../components/CareerFinalCta.jsx";
import CareerStepsSection from "../components/CareerStepsSection.jsx";
import UncapAiShowcase from "../components/UncapAiShowcase.jsx";
import HeroSection from "../components/HeroSection.jsx";
import LearningJourneySection from "../components/LearningJourneySection.jsx";
import LearnerStoriesSection from "../components/LearnerStoriesSection.jsx";
import MentorsSection from "../components/MentorsSection.jsx";
import ScrollReveal from "../components/ScrollReveal.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import UncapPlansSection from "../components/UncapPlansSection.jsx";

function HomePage() {
  return (
    <>
      <main className="home-page min-h-screen bg-[#eff5fe] text-[#10254a]">
        <div className="home-hero-frame"><HeroSection /></div>
        <ScrollReveal><CommunitySection /></ScrollReveal>
        <ScrollReveal><UncapAiShowcase /></ScrollReveal>
        <ScrollReveal><CoursesSection /></ScrollReveal>
        <ScrollReveal><UncapPlansSection /></ScrollReveal>
        <ScrollReveal><LearningJourneySection /></ScrollReveal>
        <ScrollReveal><CareerStepsSection /></ScrollReveal>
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
