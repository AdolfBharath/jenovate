import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  Clock3,
  Download,
  FileText,
  Gift,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Laptop,
  Rocket,
  Sparkles,
  Star,
  Target,
  UsersRound,
} from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";
import CoursePurchaseModal from "../lms/components/CoursePurchaseModal.jsx";
import { allCourses } from "../data/programs.js";
import { programArtwork } from "../data/programArtwork.js";
import { getWhatsAppUrl } from "../data/jenovateData.js";
import { realisticScenePhotos } from "../data/realisticPhotos.js";
const heroAi = realisticScenePhotos.aiEngineeringLab;
const heroEngineering = realisticScenePhotos.engineeringHardwareLab;
const heroBusiness = realisticScenePhotos.businessAnalyticsSession;
const heroCreative = realisticScenePhotos.creativeDesignStudio;

const defaultProgramPlans = [
  {
    name: "Jenovate Job Bridge Edge",
    description: "Career-focused, project-based learning",
    originalPrice: "₹9,999/-",
    price: "₹8,999/-",
    features: [
      "40+ live sessions with top industry mentors",
      "Outcome-driven, project-based learning",
      "10+ company-inspired projects to build practical experience",
      "Hands-on capstone project based on real industry use cases",
      "Guidance from your personal Jenovate AI mentor",
      "Access to AI mock interviews, resume builder & career guidance",
      "Internship readiness built into the curriculum",
      "Jenovate course completion certification",
      "Portfolio-building support through project execution",
    ],
    addOn: "Jenovate Learning Device",
  },
  {
    name: "Jenovate Career Accelerator",
    description: "More expert guidance and hands-on practice",
    originalPrice: "₹12,999/-",
    price: "₹11,999/-",
    features: [
      "40+ live sessions with top industry mentors",
      "Outcome-driven, project-based learning",
      "10+ company-inspired projects to build practical experience",
      "Hands-on capstone project based on real industry use cases",
      "Guidance from your personal Jenovate AI mentor",
      "Access to AI mock interviews, resume builder & career guidance",
      "Internship readiness built into the curriculum",
      "Jenovate course completion certification",
      "Portfolio-building support through project execution",
      "12 live masterclasses with industry experts",
      "3 guided labs for hands-on practice",
      "Additional industry-aligned projects for practical exposure",
    ],
    featured: true,
    addOn: "Jenovate Learning Device",
  },
];

const artificialIntelligenceContent = {
  description: "Master the future of technology by learning Machine Learning, Deep Learning, and Neural Networks. Build intelligent systems that solve real-world problems.",
  overview: "This comprehensive program is designed to take you from the basics of Python programming to advanced Deep Learning concepts. Work with real datasets, train machine learning models, and deploy AI applications.",
  certificateTitle: "Industry Recognized Certificate",
  certificateDescription: "Validate your skills with a verified completion certificate from Jenovate. Add it to your LinkedIn profile and resume to stand out to recruiters.",
  facts: [
    { label: "Learning level", value: "Beginner to Advanced", icon: GraduationCap },
    { label: "Duration", value: "10 weeks", icon: BookOpen },
    { label: "Avg. salary", value: "₹6–12 LPA", icon: BriefcaseBusiness },
    { label: "Market growth", value: "35% · $196B+", icon: Rocket },
  ],
  highlights: [
    { title: "Industry-aligned curriculum", description: "Master current AI and ML technologies used across technology teams.", icon: Target },
    { title: "Real-world datasets", description: "Build and evaluate models with complex datasets and practical workflows.", icon: Lightbulb },
    { title: "Internship & certificate", description: "Gain practical experience and earn a recognized industry certificate.", icon: Award },
    { title: "1-on-1 mentorship", description: "Learn directly from AI experts and get personalized guidance.", icon: UsersRound },
    { title: "Placement assistance", description: "Prepare with resume support, mock interviews, and job referrals.", icon: BriefcaseBusiness },
    { title: "Lifetime access", description: "Keep access to course content, recorded lectures, and future updates.", icon: BadgeCheck },
  ],
  topics: ["Python", "TensorFlow", "PyTorch", "Scikit-Learn", "Pandas", "NumPy", "Jupyter", "OpenCV", "Keras", "Matplotlib"],
  projects: [
    { kind: "Mini project", title: "House Price Predictor", description: "Build a regression model to predict housing prices using features such as area, location, and amenities." },
    { kind: "Major project", title: "Face Mask Detection", description: "Create a computer vision application with OpenCV and deep learning to detect face masks in video." },
    { kind: "Capstone project", title: "Intelligent Chatbot", description: "Develop an NLP chatbot that understands context and responds to user questions." },
  ],
  curriculum: [
    "Python Programming Fundamentals",
    "Data Analysis with Pandas & NumPy",
    "Data Visualization with Matplotlib & Seaborn",
    "Mathematics for Machine Learning",
    "Supervised Learning: Regression & Classification",
    "Unsupervised Learning",
    "Neural Networks & Deep Learning Basics",
    "Computer Vision with CNNs",
    "Natural Language Processing Basics",
    "Model Deployment & AI Ethics",
  ],
};

const artworkByCategory = {
  "Computer Science & IT": heroAi,
  "Electronics & Communication Engineering": heroEngineering,
  "Mechanical Engineering": heroEngineering,
  "Civil Engineering": heroEngineering,
  "Mech & Civil Eng": heroEngineering,
  "Business & Finance Programs": heroBusiness,
  "Creative & Design Programs": heroCreative,
  "Life Sciences": heroCreative,
};

function createProgramContent(course) {
  const subject = course.title;
  const category = course.category.replace(/ Programs$/, "");

  return {
    programLabel: "Career Starter Program",
    description: `Build practical ${subject} skills with a structured, hands-on program designed for learners at the ${course.level.toLowerCase()} level. Learn the fundamentals, practice core workflows, and apply what you know to real scenarios.`,
    overview: `Explore ${subject} from the ground up. This program combines ${course.lessons} focused lessons with ${course.tasks} practical tasks, helping you build confidence through guided practice and applied projects.`,
    overviewEyebrow: "A practical learning path",
    overviewTitle: `Build confidence in ${subject}`,
    overviewHeading: "Program overview",
    certificateTitle: "Build evidence of your learning",
    certificateDescription: `Bring your ${subject} lessons and applied projects together into work you can discuss with a mentor or future employer.`,
    certificateEyebrow: "Show what you can do",
    certificateButton: "Explore learning plans",
    facts: [
      { label: "Learning level", value: course.level, icon: GraduationCap },
      { label: "Lessons", value: `${course.lessons} lessons`, icon: BookOpen },
      { label: "Practice", value: `${course.tasks} tasks`, icon: ListChecks },
      { label: "Learner rating", value: `${course.rating} / 5`, icon: Star },
    ],
    highlights: [
      { title: "A clear learning path", description: `Move from essential concepts to applied ${subject} workflows at a steady pace.`, icon: Target },
      { title: "Practice as you learn", description: `Reinforce key ideas with ${course.tasks} practical tasks throughout the program.`, icon: Lightbulb },
      { title: "Subject-focused lessons", description: `Build knowledge across the core methods and vocabulary used in ${subject}.`, icon: BookOpen },
      { title: "Applied project work", description: "Turn new concepts into a practical outcome you can discuss and improve.", icon: Rocket },
      { title: "Flexible study", description: "Revisit lessons and fit your learning around your existing schedule.", icon: Clock3 },
      { title: "Career preparation", description: `Connect your ${subject} skills to real roles across ${category.toLowerCase()} teams.`, icon: BriefcaseBusiness },
    ],
    topicsEyebrow: "Skills and tools",
    topicsTitle: `What you will explore in ${subject}`,
    topics: ["Core concepts", "Industry workflows", "Guided practice", "Applied methods", "Project planning", "Career pathways"],
    projectsEyebrow: "Hands-on practice",
    projectsTitle: "Put learning into practice",
    projectsDescription: `Build practical experience with projects focused on ${subject}.`,
    projects: [
      { kind: "Foundation project", title: `${subject} Essentials`, description: `Practice the foundations of ${subject} in a focused, guided challenge.` },
      { kind: "Applied project", title: `${subject} in Practice`, description: `Apply course concepts to a realistic scenario and explain your approach.` },
      { kind: "Portfolio project", title: `${subject} Capstone`, description: `Bring the key skills together in a final project shaped around ${subject}.` },
    ],
    curriculumEyebrow: "The learning path",
    curriculumTitle: "What you will learn",
    curriculumDescription: "Move from the fundamentals through guided practice and applied work.",
    curriculum: [
      `${subject} Foundations`,
      `Core Concepts & Terminology`,
      `Tools, Methods & Workflows`,
      `Applied ${subject} Techniques`,
      `Problem Solving & Best Practices`,
      `Working Through Industry Scenarios`,
      `${subject} Project Development`,
      "Portfolio & Career Readiness",
    ],
    pricingEyebrow: "Career launch programs",
    pricingTitle: "Choose your Jenovate Job Bridge plan",
    pricingDescription: "Project-based learning, expert guidance, and practical career preparation.",
    billingPeriodLabel: "",
    popularPlanLabel: "Popular",
    selectedPlanLabel: "Selected",
    choosePlanLabel: "Choose plan",
    applicationEyebrow: "Take the next step",
    applicationTitle: "Start learning",
    applicationDescription: "Share a few details and our team can help you explore",
    applicationBullets: ["Practical, guided learning", "Project-based experience", "Support for your next career step"],
    applicationReadyTitle: "You’re ready to take the next step",
    applicationReadyDescription: "Thanks for your interest. Our team will follow up about your selected plan.",
    applicationEditLabel: "Edit your details",
    applicationSubmit: "Request program details",
    applicationPrivacyNote: "Your details will be used to respond to your request.",
    exploreEyebrow: "Keep exploring",
    exploreTitle: "Find another program",
    exploreCta: "Browse all programs",
  };
}

function downloadBrochure(course, content) {
  const modules = content.curriculum.map((module) => typeof module === "string" ? module : module.title);
  const brochure = [
    `${course.title} ${content.programLabel}`,
    course.category,
    "",
    content.description,
    "",
    content.overviewHeading.toUpperCase(),
    content.overview,
    "",
    "CURRICULUM",
    ...modules.map((item, index) => `${index + 1}. ${item}`),
    "",
    "PROJECTS",
    ...content.projects.map((project) => `${project.kind}: ${project.title}\n${project.description}`),
    "",
    "Jenovate | Explore programs at jenovate.in",
  ].join("\n");
  const file = new Blob([brochure], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const downloadLink = document.createElement("a");
  downloadLink.href = url;
  downloadLink.download = `${course.id}-brochure.txt`;
  downloadLink.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ProgramPage() {
  const { programId } = useParams();
  const course = allCourses.find((item) => item.id === programId);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);
  const [purchaseOpen, setPurchaseOpen] = useState(false);

  useEffect(() => {
    if (!course) return undefined;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [course]);

  if (!course) return <Navigate to="/courses" replace />;

  const mergedContent = {
    applyCta: "Explore learning plans",
    brochureCta: "Download brochure",
    ...createProgramContent(course),
    ...(course.id === "artificial-intelligence" ? artificialIntelligenceContent : {}),
    ...(course.content || {}),
  };
  const content = {
    ...mergedContent,
    facts: Array.isArray(mergedContent.facts) ? mergedContent.facts : [],
    highlights: Array.isArray(mergedContent.highlights) ? mergedContent.highlights : [],
    topics: Array.isArray(mergedContent.topics) ? mergedContent.topics : [],
    projects: Array.isArray(mergedContent.projects) ? mergedContent.projects : [],
    curriculum: Array.isArray(mergedContent.curriculum) ? mergedContent.curriculum : [],
    applicationBullets: Array.isArray(mergedContent.applicationBullets) ? mergedContent.applicationBullets : [],
  };
  const plans = content.plans?.length ? content.plans : defaultProgramPlans;
  const activePlan = plans.some((plan) => plan.name === selectedPlan)
    ? selectedPlan
    : plans.find((plan) => plan.popular)?.name || plans[0]?.name || "";
  const activePlanObj = plans.find((plan) => plan.name === activePlan) || plans[0];
  const activePriceInr = Number(String(activePlanObj?.price || "").replace(/[^\d]/g, "")) || 8999;
  const activeOriginalInr = Number(String(activePlanObj?.originalPrice || "").replace(/[^\d]/g, "")) || activePriceInr + 1000;
  const activePriceDisplay = currency === "INR" ? `₹${activePriceInr.toLocaleString("en-IN")}` : `$${Math.round(activePriceInr / 83)}`;
  const activeOriginalDisplay =
    currency === "INR" ? `₹${activeOriginalInr.toLocaleString("en-IN")}` : `$${Math.round(activeOriginalInr / 83)}`;
  const curriculum = content.curriculum.map((module) => typeof module === "string"
    ? { title: module, description: `Build confidence in ${module.toLowerCase()} with focused lessons and practical exercises.` }
    : module);
  const ProgramIcon = course.icon;
  const artwork = course.mediaUrl || programArtwork[course.id] || artworkByCategory[course.category] || heroAi;
  const factIcons = [Clock3, BookOpen, BriefcaseBusiness, Rocket];
  const highlightIcons = [Target, Lightbulb, Award, UsersRound, BriefcaseBusiness, BadgeCheck];
  const sections = [
    { id: "overview", label: "Overview" },
    { id: "projects", label: "Projects" },
    { id: "curriculum", label: "Curriculum" },
    { id: "pricing", label: "Pricing" },
  ];

  function handleApplicationSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const college = String(formData.get("college") || "").trim();
    const reason = String(formData.get("reason") || "").trim();
    const message = [
      `Hi Jenovate team, I'm interested in ${course.title}.`,
      name ? `Name: ${name}` : "",
      email ? `Email: ${email}` : "",
      phone ? `Phone: ${phone}` : "",
      college ? `College / University: ${college}` : "",
      reason ? `Goal: ${reason}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    window.open(getWhatsAppUrl(message), "_blank", "noopener,noreferrer");
    setApplicationSubmitted(true);
  }

  return (
    <>
      <SiteNavbar />
      <main className="min-h-screen bg-[#eff5fe] text-[#10254a]">
        <div className="mx-auto max-w-[1320px] px-4 pb-16 pt-5 sm:px-7 lg:px-10 lg:pt-8">
          <section className="grid overflow-hidden rounded-[18px] border border-[#d9dfe8] bg-[#fbfdff] lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,.95fr)]">
            <div className="flex flex-col justify-center px-5 py-8 sm:px-9 sm:py-10 lg:px-12 lg:py-14">
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#ebf3fd] px-3 py-1.5 text-xs font-semibold text-[#086bd8]">{course.category.replace(/ Programs$/, "")}</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dfe4ea] px-3 py-1.5 text-xs text-[#4a5a70]"><Star size={13} fill="currentColor" className="text-[#b4771f]" />{course.rating} learner rating</span>
              </div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.12em] text-[#475e80]">{content.programLabel}</p>
              <h1 className="max-w-[720px] font-display text-4xl font-bold leading-[1.05] text-[#10254a] sm:text-5xl lg:text-[58px]">{course.title}</h1>
              <p className="mt-5 max-w-[620px] text-base leading-7 text-[#566882]">{content.description}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setPurchaseOpen(true)}
                  className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#086bd8] px-6 text-sm font-semibold text-white shadow-[0_4px_0_#1b2129] transition hover:translate-y-0.5 hover:bg-[#0557b5] hover:shadow-[0_2px_0_#1b2129]"
                >
                  Buy Now <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </button>
                <a href="#pricing" data-lead-intent={`Pricing: ${course.title}`} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#ced5df] bg-white px-5 text-sm font-semibold text-[#272f3b] transition hover:border-[#086bd8] hover:text-[#086bd8]">
                  {content.applyCta}
                </a>
                <button type="button" onClick={() => downloadBrochure(course, content)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#ced5df] bg-white px-5 text-sm font-semibold text-[#272f3b] transition hover:border-[#086bd8] hover:text-[#086bd8]">
                  <Download size={16} /> {content.brochureCta}
                </button>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#e4e8ee] pt-5 text-xs font-medium text-[#516780]">
                <span className="inline-flex items-center gap-1.5"><BookOpen size={14} />{course.lessons} lessons</span>
                <span className="inline-flex items-center gap-1.5"><ListChecks size={14} />{course.tasks} hands-on tasks</span>
                <span className="inline-flex items-center gap-1.5"><GraduationCap size={15} />{course.level}</span>
              </div>
            </div>

            <div className="relative min-h-[340px] overflow-hidden bg-[#c9d1dc] sm:min-h-[440px] lg:min-h-[560px]">
              <img src={artwork} alt={`${course.title} learning program`} className="absolute inset-0 size-full object-cover object-center" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#132744]/65 via-[#132744]/5 to-[#132744]/10" />
              <div className="absolute left-5 top-5 grid size-14 place-items-center rounded-2xl border border-white/40 bg-white/90 text-[#086bd8] shadow-lg backdrop-blur sm:left-7 sm:top-7 sm:size-16">
                <ProgramIcon size={28} strokeWidth={1.6} />
              </div>
              <div className="absolute bottom-5 left-5 right-5 grid grid-cols-2 gap-2 sm:bottom-7 sm:left-7 sm:right-7 sm:gap-3">
                {content.facts.slice(0, 4).map(({ label, value }, index) => {
                  const Icon = factIcons[index % factIcons.length];
                  return <div key={label} className="min-w-0 rounded-xl border border-white/35 bg-[#fbfdff]/95 p-3 shadow-lg backdrop-blur-md sm:p-4">
                    <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#516780] sm:text-[11px]"><Icon size={13} className="text-[#086bd8]" />{label}</span>
                    <span className="mt-1 block truncate font-display text-sm font-bold text-[#10254a] sm:text-base">{value}</span>
                  </div>
                })}
              </div>
            </div>
          </section>

          <nav className="sticky top-16 z-30 -mx-4 mt-7 overflow-x-auto border-y border-[#d9dfe8] bg-[#eff5fe]/95 px-4 backdrop-blur sm:-mx-7 sm:px-7 lg:-mx-10 lg:px-10" aria-label="Program sections">
            <div className="mx-auto flex min-w-max max-w-[1320px] gap-2 py-2">
              {sections.map((section) => (
                <a key={section.id} href={`#${section.id}`} className="rounded-full px-4 py-2.5 text-sm font-semibold text-[#52637a] transition hover:bg-white hover:text-[#086bd8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8]">{section.label}</a>
              ))}
            </div>
          </nav>

          <section id="overview" className="scroll-mt-28 py-12 sm:py-16">
            <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#475e80]">{content.overviewEyebrow}</p>
                <h2 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">{content.overviewTitle}</h2>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold">{content.overviewHeading}</h3>
                <p className="mt-3 text-[15px] leading-7 text-[#566882]">{content.overview}</p>
                <div className="mt-7 grid gap-x-6 gap-y-6 sm:grid-cols-2">
                  {content.highlights.map(({ title, description }, index) => {
                    const Icon = highlightIcons[index % highlightIcons.length];
                    return (
                    <article key={title} className="flex gap-3 border-t border-[#d8dee6] pt-4">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#e8ecf1] text-[#086bd8]"><Icon size={17} /></span>
                      <div>
                        <h3 className="text-sm font-bold text-[#1f252e]">{title}</h3>
                        <p className="mt-1 text-sm leading-6 text-[#516780]">{description}</p>
                      </div>
                    </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          <section className="border-y border-[#d9dfe8] py-9 sm:py-11" aria-labelledby="topics-title">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#475e80]">{content.topicsEyebrow}</p>
                  <h2 id="topics-title" className="mt-1 font-display text-2xl font-bold">{content.topicsTitle}</h2>
              </div>
              <div className="flex max-w-[760px] flex-wrap gap-2">
                {content.topics.map((topic) => <span key={topic} className="rounded-full border border-[#d3d9e1] bg-white px-3 py-2 text-xs font-semibold text-[#3e4b5e]">{topic}</span>)}
              </div>
            </div>
          </section>

          <section id="projects" className="scroll-mt-28 py-12 sm:py-16">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#475e80]">{content.projectsEyebrow}</p>
                <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{content.projectsTitle}</h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-[#516780]">{content.projectsDescription}</p>
            </div>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {content.projects.map((project, index) => (
                <article key={project.title} className={`relative flex min-h-[260px] flex-col overflow-hidden rounded-xl border p-5 sm:p-6 ${index === 1 ? "border-[#086bd8] bg-[#086bd8] text-white" : "border-[#d9dfe8] bg-[#fbfdff] text-[#10254a]"}`}>
                  <span className={`text-xs font-bold uppercase tracking-[0.13em] ${index === 1 ? "text-white/70" : "text-[#51627a]"}`}>{project.kind}</span>
                  <span className={`mt-7 grid size-11 place-items-center rounded-xl ${index === 1 ? "bg-white/15 text-white" : "bg-[#ebf3fd] text-[#086bd8]"}`}><Lightbulb size={20} /></span>
                  <h3 className="mt-5 font-display text-xl font-bold">{project.title}</h3>
                  <p className={`mt-2 text-sm leading-6 ${index === 1 ? "text-white/75" : "text-[#516780]"}`}>{project.description}</p>
                  <span className={`absolute right-5 top-5 font-display text-5xl font-bold ${index === 1 ? "text-white/10" : "text-[#086bd8]/10"}`}>0{index + 1}</span>
                </article>
              ))}
            </div>
          </section>

          <section id="curriculum" className="scroll-mt-28 border-y border-[#d9dfe8] py-12 sm:py-16">
            <div className="grid gap-8 lg:grid-cols-[.7fr_1.3fr] lg:gap-16">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#475e80]">{content.curriculumEyebrow}</p>
                <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{content.curriculumTitle}</h2>
                <p className="mt-4 text-sm leading-6 text-[#516780]">{content.curriculumDescription}</p>
                <div className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#425571]"><BookOpen size={15} className="text-[#086bd8]" />{curriculum.length} learning modules</div>
              </div>
              <div className="divide-y divide-[#d9dfe8] border-y border-[#d9dfe8]">
                {curriculum.map((module, index) => (
                  <details key={module.title} className="group py-1" open={index === 0 ? true : undefined}>
                    <summary className="flex cursor-pointer list-none items-center gap-4 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8]">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-[#086bd8]">{String(index + 1).padStart(2, "0")}</span>
                      <span className="min-w-0 flex-1 text-sm font-semibold text-[#162e50] sm:text-base">{module.title}</span>
                      <ChevronDown size={17} className="shrink-0 text-[#516780] transition group-open:rotate-180" />
                    </summary>
                    <p className="pb-4 pl-[52px] pr-8 text-sm leading-6 text-[#516780]">{module.description}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <section className="my-12 grid gap-6 overflow-hidden rounded-2xl bg-[#dfe4ea] p-6 sm:my-16 sm:grid-cols-[1fr_auto] sm:items-center sm:p-9">
            <div className="flex gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white text-[#086bd8]"><Award size={23} /></span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#475e80]">{content.certificateEyebrow}</p>
                <h2 className="mt-1 font-display text-xl font-bold">{content.certificateTitle}</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#4c5c73]">{content.certificateDescription}</p>
              </div>
            </div>
            <button type="button" onClick={() => document.getElementById("pricing")?.scrollIntoView({ behavior: "auto" })} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#bfc8d4] bg-white px-5 text-sm font-semibold text-[#086bd8] transition hover:border-[#086bd8]">
              {content.certificateButton} <ArrowRight size={16} />
            </button>
          </section>

          <section id="pricing" data-lead-intent-on-view={`Pricing: ${course.title}`} className="scroll-mt-28 relative py-12 sm:py-16">
            <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(113,15,122,0.09),transparent_70%)]" />
            <div className="mx-auto max-w-3xl text-center">
              <span className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-[#d9dfe8] bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#305389] shadow-sm">
                <span className="size-1.5 rounded-full bg-[#546e92]" />{content.pricingEyebrow}
              </span>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#24202b] sm:text-4xl lg:text-5xl">{content.pricingTitle}</h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-[#716c76] sm:text-base">{content.pricingDescription}</p>
              <p className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold text-[#5a5260]"><Check size={14} className="text-[#324e76]" />Clear one-time pricing <span className="text-[#b6c0ce]">·</span> Choose the level of support that fits you</p>
              <div className="mt-5 flex justify-center">
                <div className="inline-flex items-center gap-1 rounded-full border border-[#d0def0] bg-white p-1 shadow-sm" role="group" aria-label="Currency selector">
                  <button
                    type="button"
                    onClick={() => setCurrency("INR")}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      currency === "INR" ? "bg-[#086bd8] text-white" : "text-[#425571] hover:text-[#086bd8]"
                    }`}
                  >
                    ₹ INR
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency("USD")}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      currency === "USD" ? "bg-[#086bd8] text-white" : "text-[#425571] hover:text-[#086bd8]"
                    }`}
                  >
                    $ USD
                  </button>
                </div>
              </div>
            </div>
            <div className="festive-program-callout mx-auto max-w-4xl" role="note" aria-label="Christmas and New Year Offer">
              <div className="festive-program-callout-left">
                <span className="festive-program-icon"><Gift size={19} /></span>
                <div>
                  <strong className="block text-[14px] font-extrabold text-[#1E304F]">
                    Christmas &amp; New Year Offer — Flat ₹1,000 OFF Applied!
                  </strong>
                  <span className="text-[12.5px] text-[#475569]">
                    Regular fee increased by ₹1,000 and discounted by ₹1,000 for the festive season.
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0373FF] px-3.5 py-1.5 text-[11.5px] font-extrabold text-white shadow-[0_6px_16px_rgba(3,115,255,0.28)]">
                <Sparkles size={13} /> SAVE ₹1,000 TODAY
              </span>
            </div>
            <div className="mt-7 grid items-stretch gap-5 lg:grid-cols-2 lg:gap-6">
              {plans.map((plan) => {
                const isSelected = activePlan === plan.name;
                const numericInr = Number(String(plan.price || "").replace(/[^\d]/g, "")) || 0;
                const numericOrigInr = Number(String(plan.originalPrice || "").replace(/[^\d]/g, "")) || numericInr + 1000;
                const displayPrice = currency === "INR" ? plan.price : `$${Math.round(numericInr / 83)}`;
                const displayOriginalPrice =
                  currency === "INR" ? plan.originalPrice : `$${Math.round(numericOrigInr / 83)}`;
                return (
                  <article
                    key={plan.name}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white p-5 transition duration-300 hover:-translate-y-1 sm:p-7 ${plan.featured ? "border-[#294d81] shadow-[0_24px_70px_rgba(6, 107, 216,0.15)] ring-1 ring-[#294d81]/10" : "border-[#e0e4ea] shadow-[0_18px_50px_rgba(37,27,40,0.07)] hover:border-[#bbc5d2] hover:shadow-[0_24px_65px_rgba(37,27,40,0.11)]"}`}
                  >
                    <div className={`absolute inset-x-0 top-0 h-1 ${plan.featured ? "bg-gradient-to-r from-[#f3c34f] via-[#4a6a98] to-[#086bd8]" : "bg-gradient-to-r from-[#dde3ec] to-[#f4f6f9]"}`} />
                    <div className="flex min-h-8 items-center justify-between gap-3">
                      <span className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#5e718c]">{plan.featured ? "More hands-on support" : "Build your foundation"}</span>
                      {plan.featured && <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#edf1f6] px-2.5 py-1 text-[9px] font-bold text-[#203a5e]"><Star size={11} fill="currentColor" /> Expanded support</span>}
                    </div>
                    <div className="mt-3">
                      <p className="font-display text-2xl font-bold tracking-tight text-[#28232d] sm:text-[27px]">{plan.name}</p>
                      <p className="mt-1.5 min-h-5 text-xs leading-5 text-[#5e728e] sm:text-sm">{plan.description}</p>
                    </div>
                    <div className="mt-5 flex flex-wrap items-end justify-between gap-3 rounded-xl border border-[#e9f2ff] bg-[#f9fafc] px-4 py-3.5">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0373FF]/10 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#0373FF]">
                          Christmas &amp; New Year Offer · Save {currency === "INR" ? "₹1,000" : "$12"}
                        </span>
                        <div className="mt-1.5 flex items-baseline gap-2.5">
                          <strong className="font-display text-3xl font-bold tracking-tight text-[#182231] sm:text-4xl">{displayPrice}</strong>
                          {displayOriginalPrice && (
                            <span className="text-sm font-semibold text-[#64748b] line-through">{displayOriginalPrice}</span>
                          )}
                        </div>
                      </div>
                      <span className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-[#dee3e9] bg-white px-2.5 py-1.5 text-[9px] font-semibold text-[#4d5d73]"><BadgeCheck size={13} className="text-[#34527d]" /> One-time payment</span>
                    </div>
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#48576b]">What’s included</p>
                      <span className="rounded-full bg-[#eaf2ff] px-2.5 py-1 text-[9px] font-semibold text-[#4e5f76]">{plan.features.length} program benefits</span>
                    </div>
                    <ul className="my-4 grid flex-1 content-start gap-x-5 gap-y-3 border-t border-[#e9f2ff] pt-4 sm:grid-cols-2">
                      {plan.features.map((feature) => <li key={feature} className="flex items-start gap-2 text-[11px] leading-[1.55] text-[#404d60] sm:text-xs"><span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#e8edf3] text-[#30496b]"><Check size={10} strokeWidth={2.7} /></span>{feature}</li>)}
                    </ul>
                    {plan.addOn && <div className="mb-5 flex items-center gap-3 rounded-xl border border-dashed border-[#cbd2dc] bg-[#f8fafc] px-3.5 py-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-[#305389] shadow-sm"><Laptop size={17} /></span><span className="min-w-0"><span className="block text-[8px] font-bold uppercase tracking-[0.13em] text-[#627693]">Optional add-on</span><span className="mt-0.5 block text-[11px] font-semibold text-[#323d4c]">{plan.addOn}</span></span><ArrowRight size={14} className="ml-auto shrink-0 text-[#7a8ca6]" /></div>}
                    <button type="button" data-lead-intent={`Plan: ${plan.name} / ${course.title}`} onClick={() => { setSelectedPlan(plan.name); setApplicationSubmitted(false); document.getElementById("application")?.scrollIntoView({ behavior: "auto" }); }} className={`group/register inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086bd8] focus-visible:ring-offset-2 ${plan.featured ? "bg-[#086bd8] text-white shadow-[0_8px_20px_rgba(6, 107, 216,0.16)] hover:bg-[#0557b5]" : "border border-[#d3d9e2] bg-white text-[#086bd8] hover:border-[#086bd8] hover:bg-[#f2f7ff]"}`}>
                      {isSelected ? content.selectedPlanLabel : "Register Now"} <ArrowRight size={15} className="transition-transform group-hover/register:translate-x-1" />
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          <section id="application" className="scroll-mt-28 mt-12 grid overflow-hidden rounded-2xl border border-[#d9dfe8] bg-[#fbfdff] lg:grid-cols-[.8fr_1.2fr]">
            <div className="bg-[#212832] p-6 text-white sm:p-9 lg:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#c0cddf]">{content.applicationEyebrow}</p>
              <h2 className="mt-3 font-display text-3xl font-bold">{content.applicationTitle}</h2>
              <p className="mt-3 text-sm leading-6 text-white/70">{content.applicationDescription} {course.title}.</p>
              <div className="mt-7 space-y-3 text-sm text-white/85">
                {content.applicationBullets.map((bullet) => <p key={bullet} className="flex items-center gap-2"><Check size={16} className="text-[#c0cddf]" />{bullet}</p>)}
                <p className="flex items-center gap-2"><Check size={16} className="text-[#c0cddf]" />Selected plan: {activePlan}</p>
              </div>
            </div>
            <div className="p-5 sm:p-8 lg:p-10">
              {applicationSubmitted ? (
                <div className="flex min-h-[300px] flex-col items-start justify-center">
                  <span className="grid size-12 place-items-center rounded-full bg-[#ebf3ff] text-[#275887]"><Check size={23} /></span>
                  <h3 className="mt-4 font-display text-2xl font-bold">{content.applicationReadyTitle}</h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-[#516780]">{content.applicationReadyDescription.replace("selected plan", activePlan)}</p>
                  <button type="button" onClick={() => setApplicationSubmitted(false)} className="mt-5 text-sm font-semibold text-[#086bd8] underline">{content.applicationEditLabel}</button>
                </div>
              ) : (
                <form onSubmit={handleApplicationSubmit} className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-xs font-semibold text-[#425571]">Full name<input required name="name" autoComplete="name" placeholder="Your name" className="min-h-11 rounded-lg border border-[#d4dae3] bg-white px-3 text-sm font-normal text-[#10254a] outline-none transition focus:border-[#086bd8] focus:ring-2 focus:ring-[#086bd8]/10" /></label>
                  <label className="grid gap-1.5 text-xs font-semibold text-[#425571]">Email address<input required name="email" type="email" autoComplete="email" placeholder="you@example.com" className="min-h-11 rounded-lg border border-[#d4dae3] bg-white px-3 text-sm font-normal text-[#10254a] outline-none transition focus:border-[#086bd8] focus:ring-2 focus:ring-[#086bd8]/10" /></label>
                  <label className="grid gap-1.5 text-xs font-semibold text-[#425571]">Phone number<input required name="phone" type="tel" autoComplete="tel" placeholder="Your phone number" className="min-h-11 rounded-lg border border-[#d4dae3] bg-white px-3 text-sm font-normal text-[#10254a] outline-none transition focus:border-[#086bd8] focus:ring-2 focus:ring-[#086bd8]/10" /></label>
                  <label className="grid gap-1.5 text-xs font-semibold text-[#425571]">College / university<input name="college" autoComplete="organization" placeholder="Where you study or work" className="min-h-11 rounded-lg border border-[#d4dae3] bg-white px-3 text-sm font-normal text-[#10254a] outline-none transition focus:border-[#086bd8] focus:ring-2 focus:ring-[#086bd8]/10" /></label>
                  <label className="grid gap-1.5 text-xs font-semibold text-[#425571] sm:col-span-2">Why are you interested?
                    <select name="reason" defaultValue="career" className="min-h-11 rounded-lg border border-[#d4dae3] bg-white px-3 text-sm font-normal text-[#10254a] outline-none transition focus:border-[#086bd8] focus:ring-2 focus:ring-[#086bd8]/10">
                      <option value="career">Grow in my current career</option><option value="switch">Move into a new field</option><option value="skills">Build practical skills</option><option value="explore">Explore a new interest</option>
                    </select>
                  </label>
                  <button type="submit" className="group mt-1 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#086bd8] px-5 text-sm font-semibold text-white transition hover:bg-[#0557b5] sm:col-span-2 sm:justify-self-start">{content.applicationSubmit} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></button>
                  <p className="text-xs leading-5 text-[#6a7f9c] sm:col-span-2">{content.applicationPrivacyNote}</p>
                </form>
              )}
            </div>
          </section>

          <section className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-[#d9dfe8] pt-7 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#475e80]">{content.exploreEyebrow}</p>
              <p className="mt-1 font-display text-xl font-bold">{content.exploreTitle}</p>
            </div>
            <Link to="/courses" className="group inline-flex items-center gap-2 text-sm font-semibold text-[#086bd8]">{content.exploreCta} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></Link>
          </section>
        </div>
      </main>
      <SiteFooter />
      <CoursePurchaseModal
        isOpen={purchaseOpen}
        courseSlugOrId={course.id}
        initialCourseSnapshot={{
          id: course.id,
          slug: course.id,
          title: course.title,
          planName: activePlanObj?.name || activePlan,
          category: course.category,
          level: course.level,
          currency,
          amount: activePriceInr,
          original_amount: activeOriginalInr,
          discount_amount: Math.max(0, activeOriginalInr - activePriceInr),
          final_amount: activePriceInr,
          display_price: activePriceDisplay,
          display_original_price: activeOriginalDisplay,
          thumbnail_url: artwork,
        }}
        onClose={() => setPurchaseOpen(false)}
      />
    </>
  );
}

export default ProgramPage;