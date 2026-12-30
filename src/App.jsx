import { lazy, Suspense, useLayoutEffect } from "react";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import CareerPackPage from "./pages/CareerPackPage.jsx";
import CareerPacksPage from "./pages/CareerPacksPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import CoursesPage from "./pages/CoursesPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import InformationPage from "./pages/InformationPage.jsx";
import LaunchpadPage from "./pages/LaunchpadPage.jsx";
import MentorsPage from "./pages/MentorsPage.jsx";
import RouteMetadata from "./components/RouteMetadata.jsx";
import FloatingSocialRail from "./components/FloatingSocialRail.jsx";
import FestiveOfferBanner from "./components/FestiveOfferBanner.jsx";
import FestiveSnowfall from "./components/FestiveSnowfall.jsx";
import GlobalScrollEffects from "./components/GlobalScrollEffects.jsx";
import LeadCapturePrompt from "./components/LeadCapturePrompt.jsx";
import ProgramPage from "./pages/ProgramPage.jsx";
import ResumeBuilderPage from "./pages/ResumeBuilderPage.jsx";
import ResumeEditorPage from "./pages/ResumeEditorPage.jsx";
import TestimonialsPage from "./pages/TestimonialsPage.jsx";
import UncapAiSystemsEngineerPage from "./pages/UncapAiSystemsEngineerPage.jsx";
import { LmsAuthProvider } from "./lms/context/LmsAuthContext.jsx";
import ProtectedRoute from "./lms/components/ProtectedRoute.jsx";
import { LmsLoadingState } from "./lms/components/LmsSharedUI.jsx";

const LmsLoginPage = lazy(() => import("./lms/pages/auth/LmsLoginPage.jsx"));
const Wrapped2026Page = lazy(() => import("./pages/Wrapped2026Page.jsx"));
const LmsRegisterPage = lazy(() => import("./lms/pages/auth/LmsRegisterPage.jsx"));
const LmsResetPasswordPage = lazy(() => import("./lms/pages/auth/LmsResetPasswordPage.jsx"));
const LmsUnauthorizedPage = lazy(() => import("./lms/pages/auth/LmsUnauthorizedPage.jsx"));
const StudentPortal = lazy(() => import("./lms/pages/student/StudentPortal.jsx"));
const MentorPortal = lazy(() => import("./lms/pages/mentor/MentorPortal.jsx"));
const AdminPortal = lazy(() => import("./lms/pages/admin/AdminPortal.jsx"));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
}

function PublicChrome() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/lms")) return null;
  if (pathname.startsWith("/wrapped")) return <><FestiveSnowfall autoStopAfterMs={16000} /><GlobalScrollEffects /></>;
  return (
    <>
      <FestiveOfferBanner />
      <FestiveSnowfall />
      <GlobalScrollEffects />
      <FloatingSocialRail />
      <LeadCapturePrompt />
    </>
  );
}

function CourseSlugRedirect() {
  const { programId } = useParams();
  return <Navigate to={`/programs/${programId}`} replace />;
}

function App() {
  return (
    <LmsAuthProvider>
      <ScrollToTop />
      <RouteMetadata />
      <PublicChrome />
      <Suspense fallback={<LmsLoadingState fullScreen label="Loading Jenovate..." />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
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
          <Route path="/courses/:programId" element={<CourseSlugRedirect />} />
          <Route path="/programs/:programId" element={<ProgramPage />} />
          <Route path="/wrapped/2026" element={<Wrapped2026Page />} />

          {/* Unified Jenovate LMS Routes */}
          <Route path="/lms" element={<Navigate to="/lms/login" replace />} />
          <Route path="/lms/login" element={<LmsLoginPage />} />
          <Route path="/lms/register" element={<LmsRegisterPage />} />
          <Route path="/lms/forgot-password" element={<LmsResetPasswordPage />} />
          <Route path="/lms/reset-password" element={<LmsResetPasswordPage />} />
          <Route path="/lms/unauthorized" element={<LmsUnauthorizedPage />} />

          <Route
            path="/lms/student/*"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentPortal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lms/mentor/*"
            element={
              <ProtectedRoute allowedRoles={["mentor"]}>
                <MentorPortal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lms/admin/*"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminPortal />
              </ProtectedRoute>
            }
          />

          {/* Legacy HTML deep-link redirects */}
          <Route path="/login.html" element={<Navigate to="/lms/login" replace />} />
          <Route path="/reset-password.html" element={<Navigate to="/lms/reset-password" replace />} />
          <Route path="/student.html" element={<Navigate to="/lms/student" replace />} />
          <Route path="/mentor.html" element={<Navigate to="/lms/mentor" replace />} />
          <Route path="/admin.html" element={<Navigate to="/lms/admin" replace />} />
          <Route path="/unauthorized.html" element={<Navigate to="/lms/unauthorized" replace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </LmsAuthProvider>
  );
}

export default App;
