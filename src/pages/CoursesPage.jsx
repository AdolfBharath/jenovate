import CoursesSection from "../components/CoursesSection.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";

function CoursesPage() {
  return (
    <>
      <SiteNavbar />
      <main className="course-catalog-page bg-[#eff5fe] text-[#10254a]">
        <CoursesSection fullPage />
      </main>
      <SiteFooter />
    </>
  );
}

export default CoursesPage;
