import { useLayoutEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import CareerPackPage from "./pages/CareerPackPage.jsx";
import CareerPacksPage from "./pages/CareerPacksPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import CampusAmbassadorPage from "./pages/CampusAmbassadorPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import CoursesPage from "./pages/CoursesPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import InformationPage from "./pages/InformationPage.jsx";
import LaunchpadPage from "./pages/LaunchpadPage.jsx";
import MentorsPage from "./pages/MentorsPage.jsx";
import RouteMetadata from "./components/RouteMetadata.jsx";
import FloatingSocialRail from "./components/FloatingSocialRail.jsx";
import LeadCapturePrompt from "./components/LeadCapturePrompt.jsx";
import ProgramPage from "./pages/ProgramPage.jsx";
import ResumeBuilderPage from "./pages/ResumeBuilderPage.jsx";
import ResumeEditorPage from "./pages/ResumeEditorPage.jsx";
import TestimonialsPage from "./pages/TestimonialsPage.jsx";
import UncapAiSystemsEngineerPage from "./pages/UncapAiSystemsEngineerPage.jsx";

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <RouteMetadata />
      <FloatingSocialRail />
      <LeadCapturePrompt />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/campus-ambassador" element={<CampusAmbassadorPage />} />
        <Route path="/launchpad" element={<LaunchpadPage />} />
        <Route path="/mentors" element={<MentorsPage />} />
        <Route path="/testimonials" element={<TestimonialsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy-policy" element={<InformationPage />} />
        <Route path="/terms-of-service" element={<InformationPage />} />
        <Route path="/terms-and-condition" element={<InformationPage />} />
        <Route path="/refund-policy" element={<InformationPage />} />
        <Route path="/payment-and-refund-policy" element={<InformationPage />} />
        <Route path="/support" element={<InformationPage />} />
        <Route path="/faq" element={<InformationPage />} />
        <Route path="/career-packs" element={<CareerPacksPage />} />
        <Route path="/career-pack/:packId" element={<CareerPackPage />} />
        <Route path="/make-your-own-pack" element={<CareerPackPage forceCustom />} />
        <Route path="/resume-builder" element={<ResumeBuilderPage />} />
        <Route path="/resume-builder/start" element={<ResumeBuilderPage />} />
        <Route path="/resume-builder/editor" element={<ResumeEditorPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/uncap-ai-systems-engineer" element={<UncapAiSystemsEngineerPage />} />
        <Route path="/programs/:programId" element={<ProgramPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
