import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { careerPacks } from "../data/careerPacks.js";
import { allCourses } from "../data/programs.js";

const siteUrl = "https://jenovate.in";

const staticMetadata = {
  "/": {
    title: "Jenovate | Built for Gen Z. Designed for Growth",
    description: "Jenovate is built for Gen Z learners with guided courses, mentors, projects, and career-ready growth.",
  },
  "/about": {
    title: "About Jenovate | Turning Curiosity Into Capability",
    description: "Learn about Jenovate (Jenosphere Digital Learning LLP) and our mentor-led approach to career-ready education.",
  },
  "/launchpad": {
    title: "Launchpad Plans | Jenovate",
    description: "Choose your tailored Jenovate Launchpad plan (Basics, Pro, or Advanced) with structured tracks, real projects, and mentor guidance.",
  },
  "/mentors": {
    title: "Mentor Network | Jenovate",
    description: "Meet Jenovate's 120+ industry mentors across software engineering, AI, data science, design, business, and human sciences.",
  },
  "/testimonials": {
    title: "Words From Our Learners | Jenovate",
    description: "Read verified learner stories and outcomes from Jenovate courses and Launchpad programs.",
  },
  "/contact": {
    title: "Contact Us | Jenovate",
    description: "Contact Jenovate in Bengaluru or chat with our advisors on WhatsApp (+91 9579598632).",
  },
  "/campus-ambassador": {
    title: "Campus Ambassador Program | Jenovate",
    description: "Represent Jenovate at your college, build leadership experience, and help your student community discover career-focused learning.",
  },
  "/courses": {
    title: "Online Courses and Career Programs | Jenovate",
    description: "Explore Jenovate online courses in technology, engineering, business, finance, and creative fields. Find a practical program for your next career step.",
  },
  "/courses/uncap-ai-systems-engineer": {
    title: "AI Systems Engineer | Jenovate",
    description: "Explore Jenovate's four-month AI Systems Engineer program: live training, an AI Product Lab, applied projects, and a portfolio-focused learning journey.",
  },
  "/career-packs": {
    title: "Career Packs and Guided Learning Paths | Jenovate",
    description: "Explore Jenovate career packs combining practical courses, mentor guidance, and projects for technology, business, life sciences, and creative careers.",
  },
  "/make-your-own-pack": {
    title: "Build a Custom Career Learning Pack | Jenovate",
    description: "Choose courses across fields and build a custom Jenovate learning path around your interests and career goals.",
  },
  "/resume-builder": {
    title: "Online Resume Builder | Jenovate",
    description: "Create a clear, ATS-friendly resume with Jenovate's guided resume builder and career support.",
  },
  "/privacy-policy": {
    title: "Privacy Policy | Jenovate",
    description: "Read the Jenovate privacy policy to understand how information is handled when you use the website.",
  },
  "/terms-of-service": {
    title: "Terms of Service | Jenovate",
    description: "Review the terms and conditions for using the Jenovate website and learning programs.",
  },
  "/terms-and-condition": {
    title: "Terms and Conditions | Jenovate",
    description: "Review the terms and conditions for using the Jenovate website and learning information.",
  },
  "/refund-policy": {
    title: "Payments, Refunds & Reschedule Policy | Jenovate",
    description: "Review Jenovate payment terms, strict no-refund policy, and batch rescheduling rules.",
  },
  "/payment-and-refund-policy": {
    title: "Payment and Refund Policy | Jenovate",
    description: "Review Jenovate payment terms and the payment and refund policy before purchasing a program.",
  },
  "/support": {
    title: "Support | Jenovate",
    description: "Contact Jenovate for help with learning programs and website questions.",
    noIndex: true,
  },
  "/faq": {
    title: "Frequently Asked Questions | Jenovate",
    description: "Find answers to common questions about Jenovate learning programs.",
    noIndex: true,
  },
  "/resume-builder/start": {
    title: "Start Your Resume | Jenovate",
    description: "Start a resume with Jenovate's guided resume builder.",
    noIndex: true,
  },
  "/resume-builder/editor": {
    title: "Resume Editor | Jenovate",
    description: "Edit your resume in the Jenovate resume builder.",
    noIndex: true,
  },
};

function resolveMetadata(pathname) {
  const programMatch = pathname.match(/^\/programs\/([^/]+)$/);
  if (programMatch) {
    const course = allCourses.find((item) => item.id === programMatch[1]);
    if (course) {
      return {
        title: `${course.title} Course and Career Program | Jenovate`,
        description: `Build ${course.title} skills with Jenovate through ${course.lessons} guided lessons and ${course.tasks} practical tasks. Explore this hands-on learning program.`,
        course,
      };
    }
  }

  const packMatch = pathname.match(/^\/career-pack\/([^/]+)$/);
  if (packMatch) {
    const pack = careerPacks.find((item) => item.id === packMatch[1]);
    if (pack) {
      return {
        title: `${pack.title} | Jenovate Career Pack`,
        description: pack.description || pack.subtitle,
      };
    }
  }

  return staticMetadata[pathname] || staticMetadata["/"];
}

function setMetaContent(selector, attribute, key, content) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.setAttribute("content", content);
}

function RouteMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const metadata = resolveMetadata(pathname);
    const canonicalUrl = `${siteUrl}${pathname === "/" ? "/" : pathname}`;
    const robots = metadata.noIndex ? "noindex, follow" : "index, follow";

    document.title = metadata.title;
    setMetaContent('meta[name="description"]', "name", "description", metadata.description);
    setMetaContent('meta[name="robots"]', "name", "robots", robots);
    setMetaContent('meta[property="og:title"]', "property", "og:title", metadata.title);
    setMetaContent('meta[property="og:description"]', "property", "og:description", metadata.description);
    setMetaContent('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    setMetaContent('meta[name="twitter:title"]', "name", "twitter:title", metadata.title);
    setMetaContent('meta[name="twitter:description"]', "name", "twitter:description", metadata.description);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = canonicalUrl;

    const structuredDataId = "route-course-structured-data";
    let structuredData = document.getElementById(structuredDataId);
    if (metadata.course) {
      if (!structuredData) {
        structuredData = document.createElement("script");
        structuredData.id = structuredDataId;
        structuredData.type = "application/ld+json";
        document.head.append(structuredData);
      }
      structuredData.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Course",
        name: metadata.course.title,
        description: metadata.description,
        url: canonicalUrl,
        provider: {
          "@type": "EducationalOrganization",
          name: "Jenovate",
          url: `${siteUrl}/`,
        },
      });
    } else {
      structuredData?.remove();
    }
  }, [pathname]);

  return null;
}

export default RouteMetadata;