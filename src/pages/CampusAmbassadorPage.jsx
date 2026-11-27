import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Gift,
  GraduationCap,
  Handshake,
  Info,
  Megaphone,
  MessageSquare,
  Network,
  Share2,
  Shirt,
  Sparkles,
  TrendingUp,
  Trophy,
  UsersRound,
  X,
} from "lucide-react";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";
import heroPhoto from "../assets/Small Lessons · Big Momentum.webp";
import workshopPhoto from "../assets/Find Your Focus · Go Further.webp";
import { getWhatsAppUrl } from "../data/jenovateData.js";

const COMMISSION_RATE = 0.08;
const DEFAULT_COURSES = 100;
const DEFAULT_ORDER_VALUE = 17429;
const OFFICIAL_FORM_URL = "https://jenovate.in/form-engine/index.html?category=campus_ambassador";

const formatInr = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const journeySteps = [
  {
    number: "01",
    shortLabel: "Apply",
    title: "Apply to Join the Program",
    description:
      "Submit your interest, tell us about your campus, and share how you can bring Jenovate to more students.",
    checklist: ["Share your college & department details", "Outline your campus reach", "Complete the 3-step application"],
  },
  {
    number: "02",
    shortLabel: "Activate",
    title: "Activate Your Campus Network",
    description:
      "Use ready campaign materials, start student conversations, and complete simple weekly ambassador tasks.",
    checklist: ["Receive official campaign briefs & captions", "Share verified Jenovate opportunities", "Engage student clubs & peer groups"],
  },
  {
    number: "03",
    shortLabel: "Track",
    title: "Track Reach, Referrals, and Rewards",
    description:
      "Follow your activity from a clear progress view so every referral, milestone, and reward feels visible.",
    checklist: ["Monitor student reach & responses", "Track verified course referrals", "Check milestone eligibility"],
  },
  {
    number: "04",
    shortLabel: "Grow",
    title: "Grow as a Campus Leader",
    description:
      "Earn recognition, sharpen communication skills, unlock higher milestones, and build proof of leadership.",
    checklist: ["Build real outreach & event experience", "Strengthen your campus portfolio", "Unlock milestone-based recognition"],
  },
];

const ambassadorReviews = [
  {
    initials: "PP",
    name: "Priya Patel",
    role: "Campus Ambassador",
    program: "Campus Programme",
    quote:
      "I started by sharing one campaign in my class WhatsApp group. It took a few tries to explain it properly, but the team gave us clear captions and helped me track the responses.",
  },
  {
    initials: "RG",
    name: "Rohan Gupta",
    role: "Campus Programme",
    program: "Campus Programme",
    quote:
      "The programme is useful if you are consistent. I usually spend an hour or two a week on posts and follow-ups, and the dashboard makes it easy to see what actually worked.",
  },
  {
    initials: "NS",
    name: "Neha Sharma",
    role: "Influencer Programme",
    program: "Influencer Programme",
    quote:
      "I already posted education content, so Jenovate fit my audience. Not every post converted, but the team shared feedback on what to improve for the next campaign.",
  },
];

const learningOutcomes = [
  {
    icon: MessageSquare,
    skill: "Communication",
    responsibility: "Explaining Jenovate courses and Launchpad clearly in peer conversations and class groups.",
  },
  {
    icon: UsersRound,
    skill: "Leadership",
    responsibility: "Representing Jenovate on campus and taking ownership of weekly outreach initiatives.",
  },
  {
    icon: Network,
    skill: "Campus Networking",
    responsibility: "Connecting with student clubs, society leads, and learners across departments.",
  },
  {
    icon: Megaphone,
    skill: "Marketing & Outreach",
    responsibility: "Adapting campaign captions and sharing verified program updates across student channels.",
  },
  {
    icon: Handshake,
    skill: "Community Building",
    responsibility: "Creating active student discussions around practical, career-ready learning.",
  },
  {
    icon: CalendarCheck,
    skill: "Event Coordination",
    responsibility: "Helping organize and promote campus info sessions and student workshops.",
  },
  {
    icon: Sparkles,
    skill: "Personal Branding",
    responsibility: "Building a visible campus presence as an educational connector and student voice.",
  },
  {
    icon: BookOpen,
    skill: "Professional Collaboration",
    responsibility: "Coordinating with Jenovate coordinators on campaign feedback and follow-ups.",
  },
];

const faqs = [
  [
    "Is prior experience required?",
    "No prior ambassador experience is required. Consistent communication, campus curiosity, and willingness to share learning opportunities are what matter most.",
  ],
  [
    "Who can apply to become a Campus Ambassador?",
    "College and university students from any department or year of study (1st year through Graduate) can apply.",
  ],
  [
    "How are rewards and commissions calculated?",
    "Illustrative earnings in the calculator use an 8% commission rate on total sales value (Number of courses × Average order value). Actual rewards depend on verified referrals and campaign performance.",
  ],
  [
    "Are Letter of Recommendation, T-shirts, or Gift Vouchers guaranteed?",
    "No. Recognition, merchandise, gift vouchers, and OTT subscriptions are milestone-based rewards unlocked by active participation and meeting verified campaign criteria.",
  ],
  [
    "How much time does the program take each week?",
    "Most ambassadors spend around 1–2 hours a week sharing campaign updates, answering peer questions, and tracking responses around their class schedule.",
  ],
];

const countryCodes = [
  { label: "IN +91", value: "+91" },
  { label: "US/CA +1", value: "+1" },
  { label: "GB +44", value: "+44" },
  { label: "AU +61", value: "+61" },
  { label: "AE +971", value: "+971" },
  { label: "SG +65", value: "+65" },
];

const initialFormState = {
  fullName: "",
  email: "",
  countryCode: "+91",
  phone: "",
  college: "",
  department: "",
  yearOfStudy: "",
  city: "",
  socialProfile: "",
  campusReach: "",
  motivation: "",
  referenceId: "",
};

function ApplicationModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialFormState);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function updateField(field, value) {
    setError("");
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleNextStep(event) {
    event.preventDefault();
    setError("");

    if (step === 1) {
      if (form.fullName.trim().length < 2) {
        setError("Please enter your full name (at least 2 characters).");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        setError("Please enter a valid email address.");
        return;
      }
      if (!/^[0-9 ()-]{6,18}$/.test(form.phone.trim())) {
        setError("Please enter a valid mobile number (6–18 digits).");
        return;
      }
      if (form.college.trim().length < 2) {
        setError("Please enter your college or university name.");
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!form.department.trim()) {
        setError("Please enter your department or stream.");
        return;
      }
      if (!form.yearOfStudy) {
        setError("Please select your year of study.");
        return;
      }
      if (!form.city.trim()) {
        setError("Please enter your city.");
        return;
      }
      setStep(3);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    setError("");

    if (form.motivation.trim().length < 10) {
      setError("Please share at least a brief note (10+ characters) on how you will introduce Jenovate on campus.");
      return;
    }

    setIsSubmitting(true);
    const lines = [
      "Hi Jenovate team, I am applying for the Campus Ambassador Program:",
      `Name: ${form.fullName.trim()}`,
      `Email: ${form.email.trim()}`,
      `Phone: ${form.countryCode} ${form.phone.trim()}`,
      `College/University: ${form.college.trim()}`,
      `Department & Year: ${form.department.trim()} (${form.yearOfStudy})`,
      `City: ${form.city.trim()}`,
      form.socialProfile.trim() ? `Social/LinkedIn: ${form.socialProfile.trim()}` : null,
      form.campusReach.trim() ? `Approx. Campus Reach: ${form.campusReach.trim()}` : null,
      `Why Campus Ambassador: ${form.motivation.trim()}`,
      form.referenceId.trim() ? `Reference ID: ${form.referenceId.trim()}` : null,
    ].filter(Boolean);

    const whatsappHref = getWhatsAppUrl(lines.join("\n"));
    const popup = window.open(whatsappHref, "_blank", "noopener,noreferrer");
    setSubmittedPayload({
      whatsappHref,
      popupBlocked: !popup,
    });
    setIsSubmitting(false);
  }

  function handleResetAndClose() {
    setStep(1);
    setForm(initialFormState);
    setError("");
    setSubmittedPayload(null);
    setIsSubmitting(false);
    onClose();
  }

  const inputClass =
    "mt-1.5 min-h-11 w-full rounded-xl border border-[#d6e4f5] bg-white px-3.5 text-sm text-[#0f2342] outline-none transition placeholder:text-slate-400 focus:border-[#086bd8] focus:ring-2 focus:ring-[#086bd8]/15";

  return (
    <div
      className="fixed inset-0 z-[130] grid place-items-center bg-[#0c1d38]/65 p-4 backdrop-blur-sm overflow-y-auto"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="ca-app-title"
        className="w-full max-w-xl rounded-2xl border border-[#dce6f4] bg-[#f8fafd] p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#dce6f4] pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#086bd8]">
              Jenovate · Step {step} of 3
            </p>
            <h2 id="ca-app-title" className="mt-1 font-display text-2xl font-extrabold text-[#0f2342]">
              Campus Ambassador Application
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close application form"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-[#d6e4f5] bg-white text-[#435772] transition hover:border-[#086bd8] hover:text-[#086bd8]"
          >
            <X size={16} />
          </button>
        </div>

        {/* Progress indicator */}
        <div className="mt-4 grid grid-cols-3 gap-2" aria-label="Application steps">
          {["Basic Details", "Campus Profile", "Motivation"].map((label, idx) => {
            const stepNum = idx + 1;
            const active = step >= stepNum;
            return (
              <div key={label} className="space-y-1.5">
                <div className={`h-1.5 rounded-full transition ${active ? "bg-[#086bd8]" : "bg-[#dce6f4]"}`} />
                <span className={`block text-[11px] font-bold ${active ? "text-[#086bd8]" : "text-[#647892]"}`}>
                  {stepNum}. {label}
                </span>
              </div>
            );
          })}
        </div>

        {submittedPayload ? (
          <div className="mt-6 rounded-2xl border border-[#c5d6ec] bg-white p-6">
            <div className="flex items-center gap-2.5 text-[#086bd8]">
              <CheckCircle2 size={20} />
              <h3 className="font-display text-lg font-extrabold text-[#0f2342]">
                Complete Your Submission
              </h3>
            </div>
            <p className="mt-2.5 text-sm leading-6 text-[#435772]">
              {submittedPayload.popupBlocked
                ? "Your browser blocked the automatic WhatsApp window. Use either official submission option below to send your application to the Jenovate team:"
                : "WhatsApp has been opened with your prefilled Campus Ambassador application. Send the message there—or submit via the official Jenovate form engine below."}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={submittedPayload.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#086bd8] px-5 text-xs font-bold text-white transition hover:bg-[#0557b5]"
              >
                Open WhatsApp Application <ArrowRight size={14} />
              </a>
              <a
                href={OFFICIAL_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#c5d6ec] bg-white px-5 text-xs font-bold text-[#0f2342] transition hover:border-[#086bd8]"
              >
                Official Form Portal
              </a>
            </div>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-5 text-xs font-bold text-[#647892] underline hover:text-[#0f2342]"
            >
              Done &amp; Close
            </button>
          </div>
        ) : (
          <form onSubmit={step < 3 ? handleNextStep : handleSubmit} className="mt-5 space-y-4">
            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-bold text-[#0f2342] sm:col-span-2">
                  Full Name *
                  <input
                    required
                    type="text"
                    value={form.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </label>
                <label className="text-xs font-bold text-[#0f2342] sm:col-span-2">
                  Email Address *
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </label>
                <div className="sm:col-span-2">
                  <span className="block text-xs font-bold text-[#0f2342]">Mobile Number *</span>
                  <div className="mt-1.5 flex gap-2">
                    <select
                      aria-label="Country calling code"
                      value={form.countryCode}
                      onChange={(e) => updateField("countryCode", e.target.value)}
                      className="min-h-11 rounded-xl border border-[#d6e4f5] bg-white px-2.5 text-xs font-bold text-[#0f2342] outline-none focus:border-[#086bd8]"
                    >
                      {countryCodes.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="Phone number"
                      className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#d6e4f5] bg-white px-3.5 text-sm text-[#0f2342] outline-none transition placeholder:text-slate-400 focus:border-[#086bd8] focus:ring-2 focus:ring-[#086bd8]/15"
                    />
                  </div>
                </div>
                <label className="text-xs font-bold text-[#0f2342] sm:col-span-2">
                  College / University *
                  <input
                    required
                    type="text"
                    value={form.college}
                    onChange={(e) => updateField("college", e.target.value)}
                    placeholder="Institution name"
                    className={inputClass}
                  />
                </label>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-bold text-[#0f2342]">
                  Department / Stream *
                  <input
                    required
                    type="text"
                    value={form.department}
                    onChange={(e) => updateField("department", e.target.value)}
                    placeholder="e.g. Computer Science, BBA"
                    className={inputClass}
                  />
                </label>
                <label className="text-xs font-bold text-[#0f2342]">
                  Year of Study *
                  <select
                    required
                    value={form.yearOfStudy}
                    onChange={(e) => updateField("yearOfStudy", e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select Year of Study</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="Graduate">Graduate</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
                <label className="text-xs font-bold text-[#0f2342]">
                  City *
                  <input
                    required
                    type="text"
                    value={form.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="Your city"
                    className={inputClass}
                  />
                </label>
                <label className="text-xs font-bold text-[#0f2342]">
                  Approx. Campus Reach
                  <input
                    type="number"
                    min="0"
                    value={form.campusReach}
                    onChange={(e) => updateField("campusReach", e.target.value)}
                    placeholder="e.g. 500"
                    className={inputClass}
                  />
                </label>
                <label className="text-xs font-bold text-[#0f2342] sm:col-span-2">
                  Instagram / LinkedIn Profile
                  <input
                    type="text"
                    value={form.socialProfile}
                    onChange={(e) => updateField("socialProfile", e.target.value)}
                    placeholder="Optional profile link"
                    className={inputClass}
                  />
                </label>
              </div>
            )}

            {step === 3 && (
              <div className="grid gap-4">
                <label className="text-xs font-bold text-[#0f2342]">
                  Why do you want to become a Campus Ambassador? *
                  <textarea
                    required
                    rows={4}
                    value={form.motivation}
                    onChange={(e) => updateField("motivation", e.target.value)}
                    placeholder="Tell us how you will introduce Jenovate on campus..."
                    className={`${inputClass} resize-y py-3`}
                  />
                </label>
                <label className="text-xs font-bold text-[#0f2342]">
                  Reference ID
                  <input
                    type="text"
                    value={form.referenceId}
                    onChange={(e) => updateField("referenceId", e.target.value)}
                    placeholder="Optional referral/reference code"
                    className={inputClass}
                  />
                </label>
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between gap-3 border-t border-[#dce6f4] pt-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setStep((s) => s - 1);
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#c5d6ec] bg-white px-5 text-xs font-bold text-[#0f2342] transition hover:border-[#086bd8]"
                >
                  <ArrowLeft size={14} /> Back
                </button>
              ) : (
                <a
                  href={OFFICIAL_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#086bd8] hover:underline"
                >
                  Official Form Portal →
                </a>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#086bd8] px-6 text-xs font-bold text-white transition hover:bg-[#0557b5] disabled:opacity-60"
              >
                {step < 3 ? (
                  <>
                    Next <ArrowRight size={14} />
                  </>
                ) : isSubmitting ? (
                  "Preparing..."
                ) : (
                  <>
                    Submit Application <ArrowRight size={14} />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

function CampusAmbassadorPage() {
  const [activeJourneyStep, setActiveJourneyStep] = useState(0);
  const [coursesCount, setCoursesCount] = useState(DEFAULT_COURSES);
  const [avgOrderValue, setAvgOrderValue] = useState(DEFAULT_ORDER_VALUE);
  const [isApplyOpen, setIsApplyOpen] = useState(false);

  const totalSalesValue = useMemo(() => coursesCount * avgOrderValue, [coursesCount, avgOrderValue]);
  const estimatedRewards = useMemo(
    () => Math.round(coursesCount * avgOrderValue * COMMISSION_RATE),
    [coursesCount, avgOrderValue],
  );

  function clampCourses(val) {
    const num = Number(val);
    if (Number.isNaN(num)) return 0;
    return Math.min(200, Math.max(0, Math.round(num)));
  }

  function clampOrderValue(val) {
    const num = Number(val);
    if (Number.isNaN(num)) return 4000;
    return Math.min(20000, Math.max(4000, Math.round(num)));
  }

  const currentStep = journeySteps[activeJourneyStep];

  return (
    <div className="min-h-screen bg-[#f8fafd] text-[#0f2342]">
      <SiteNavbar />
      <main>
        {/* 1. HERO SECTION */}
        <section className="border-b border-[#dce6f4] bg-white">
          <div className="mx-auto grid max-w-[1320px] items-center gap-10 px-5 py-12 sm:px-9 sm:py-16 lg:grid-cols-[1.08fr_.92fr] lg:gap-14 lg:px-12 lg:py-20">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-[#edf4ff] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#086bd8]">
                <GraduationCap size={14} /> Campus Ambassador Program
              </p>
              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-[#0f2342] sm:text-5xl lg:text-[54px]">
                Lead Your Campus With <span className="text-[#086bd8]">Jenovate</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#435772]">
                Represent Jenovate in your college, create learning conversations, build your personal brand, and earn rewards while helping students discover better opportunities.
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5 text-xs font-bold text-[#0f2342]">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dce6f4] bg-[#f8fafd] px-3.5 py-2">
                  <Share2 size={13} className="text-[#086bd8]" /> Reach
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dce6f4] bg-[#f8fafd] px-3.5 py-2">
                  <UsersRound size={13} className="text-[#086bd8]" /> Referrals
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dce6f4] bg-[#f8fafd] px-3.5 py-2">
                  <Gift size={13} className="text-[#086bd8]" /> Rewards
                </span>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => setIsApplyOpen(true)}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#086bd8] px-7 text-sm font-bold text-white shadow-sm transition hover:bg-[#0557b5]"
                >
                  Apply Now <ArrowRight size={16} />
                </button>
                <a
                  href="#earnings-calculator"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#c5d6ec] bg-white px-6 text-sm font-bold text-[#0f2342] transition hover:border-[#086bd8] hover:text-[#086bd8]"
                >
                  Estimate Rewards
                </a>
              </div>
              <p className="mt-4 text-xs text-[#647892]">
                Trusted by 10k+ learners · Simple payouts · Live progress tracking
              </p>
            </div>

            {/* Ambassador Dashboard & Campus Visual */}
            <div className="grid gap-4">
              <div className="overflow-hidden rounded-2xl border border-[#dce6f4] bg-[#edf4ff] shadow-md">
                <img
                  src={heroPhoto}
                  alt="Jenovate campus ambassador connecting with students"
                  width={900}
                  height={540}
                  loading="eager"
                  fetchPriority="high"
                  className="aspect-[1.65] w-full object-cover object-center"
                />
              </div>

              <div className="rounded-2xl border border-[#dce6f4] bg-[#f8fafd] p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dce6f4] pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-9 place-items-center rounded-xl bg-[#086bd8] text-white">
                      <BarChart3 size={17} />
                    </span>
                    <div>
                      <strong className="block font-display text-sm font-extrabold text-[#0f2342]">
                        Ambassador Progress View
                      </strong>
                      <span className="text-[11px] font-semibold text-[#647892]">
                        Illustrative activity &amp; reward potential
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f2342] px-3 py-1 text-xs font-extrabold text-white">
                    <Trophy size={13} className="text-[#f5c542]" /> Campus Rank #08
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-[#dce6f4] bg-white p-3">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#647892]">Reach</span>
                    <strong className="mt-1 block font-display text-base font-extrabold text-[#0f2342]">Campus</strong>
                  </div>
                  <div className="rounded-xl border border-[#dce6f4] bg-white p-3">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#647892]">Referrals</span>
                    <strong className="mt-1 block font-display text-base font-extrabold text-[#086bd8]">Tracked</strong>
                  </div>
                  <div className="rounded-xl border border-[#dce6f4] bg-white p-3">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#647892]">Potential</span>
                    <strong className="mt-1 block font-display text-base font-extrabold text-[#0f2342]">Up to ₹10L*</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. AMBASSADOR PERKS AND REWARDS (4 distinct layouts) */}
        <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-9 lg:px-12">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#086bd8]">Ambassador Rewards</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#0f2342] sm:text-4xl">
              Perks That Feel Worth Showing Up For
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#435772]">
              Recognition, rewards, and useful experience designed for active student leaders. All rewards are subject to active participation and meeting verified campaign milestones.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            {/* Perk A: Featured wide split card */}
            <article className="grid overflow-hidden rounded-2xl border border-[#dce6f4] bg-white shadow-sm sm:grid-cols-[1.1fr_.9fr] lg:col-span-7">
              <div className="flex flex-col justify-between p-6 sm:p-7">
                <div>
                  <span className="inline-flex size-11 items-center justify-center rounded-xl bg-[#edf4ff] text-[#086bd8]">
                    <Award size={20} />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-extrabold text-[#0f2342]">
                    Letter of Recommendation &amp; Certificate
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-[#435772]">
                    Proof of contribution for your resume and campus portfolio—recognizing consistent outreach, event support, and student leadership upon meeting program milestones.
                  </p>
                </div>
                <p className="mt-5 border-t border-[#eef3fa] pt-3 text-[11px] font-semibold text-[#647892]">
                  Condition: Issued upon completing verified ambassador activity milestones.
                </p>
              </div>
              <div className="relative min-h-[200px] bg-[#edf4ff]">
                <img
                  src={workshopPhoto}
                  alt="Student building portfolio credentials"
                  width={600}
                  height={440}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            </article>

            {/* Perk B: Milestone dark accent card */}
            <article className="flex flex-col justify-between rounded-2xl bg-[#0f2342] p-6 text-white shadow-sm sm:p-7 lg:col-span-5">
              <div>
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-white/10 text-[#f5c542]">
                  <Gift size={20} />
                </span>
                <h3 className="mt-4 font-display text-xl font-extrabold">
                  Gift Vouchers &amp; OTT Subscriptions
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-white/80">
                  Unlock milestone rewards as your campus activity grows—from digital vouchers to popular OTT perks when you hit campaign targets.
                </p>
              </div>
              <p className="mt-5 border-t border-white/15 pt-3 text-[11px] font-semibold text-[#8ec9ff]">
                Condition: Unlocked at verified referral &amp; activity milestones.
              </p>
            </article>

            {/* Perk C: Merchandise horizontal highlight */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#dce6f4] bg-[#edf4ff] p-6 sm:p-7 lg:col-span-5">
              <div>
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-white text-[#086bd8] shadow-sm">
                  <Shirt size={20} />
                </span>
                <h3 className="mt-4 font-display text-xl font-extrabold text-[#0f2342]">
                  Jenovate Branded T-shirts
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-[#435772]">
                  Wear the community and stand out as a campus voice with official Jenovate ambassador merchandise.
                </p>
              </div>
              <p className="mt-5 border-t border-[#c5d6ec] pt-3 text-[11px] font-semibold text-[#435772]">
                Condition: Awarded to active ambassadors meeting outreach criteria.
              </p>
            </article>

            {/* Perk D: Mentor Trainings */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#dce6f4] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:gap-6 sm:p-7 lg:col-span-7">
              <div className="flex-1">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-[#edf4ff] text-[#086bd8]">
                  <GraduationCap size={20} />
                </span>
                <h3 className="mt-4 font-display text-xl font-extrabold text-[#0f2342]">
                  Unified Mentor Trainings
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-[#435772]">
                  Build confidence in communication, outreach, and leadership through guided sessions and campaign feedback from the Jenovate team.
                </p>
              </div>
              <div className="mt-4 shrink-0 rounded-xl border border-[#dce6f4] bg-[#f8fafd] p-4 sm:mt-0 sm:w-52">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#086bd8]">Focus Areas</span>
                <ul className="mt-2 space-y-1.5 text-xs font-semibold text-[#0f2342]">
                  <li>• Student outreach</li>
                  <li>• Clear communication</li>
                  <li>• Campus leadership</li>
                </ul>
              </div>
            </article>
          </div>
        </section>

        {/* 3. HOW IT WORKS — INTERACTIVE 4-STEP JOURNEY */}
        <section className="border-y border-[#dce6f4] bg-white">
          <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-9 lg:px-12">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#086bd8]">How It Works</p>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-[#0f2342] sm:text-4xl">
                  Simple Steps To Start Leading
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-[#435772]">
                Everything is structured so you can participate without confusion.
              </p>
            </div>

            {/* Interactive Stepper */}
            <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
              <div className="grid gap-2.5">
                {journeySteps.map((item, idx) => {
                  const isActive = idx === activeJourneyStep;
                  return (
                    <button
                      key={item.number}
                      type="button"
                      onClick={() => setActiveJourneyStep(idx)}
                      className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
                        isActive
                          ? "border-[#086bd8] bg-[#edf4ff] shadow-sm"
                          : "border-[#dce6f4] bg-[#f8fafd] hover:border-[#086bd8]/40 hover:bg-white"
                      }`}
                    >
                      <span
                        className={`grid size-10 shrink-0 place-items-center rounded-xl font-display text-xs font-extrabold ${
                          isActive ? "bg-[#086bd8] text-white" : "bg-white text-[#0f2342] border border-[#dce6f4]"
                        }`}
                      >
                        {item.number}
                      </span>
                      <span className="min-w-0 flex-1">
                        <strong className="block font-display text-sm font-bold text-[#0f2342]">
                          {item.title}
                        </strong>
                        <span className="mt-0.5 block truncate text-xs text-[#647892]">
                          Step {item.number} · {item.shortLabel}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-[#dce6f4] bg-[#f8fafd] p-6 sm:p-8">
                <span className="inline-block rounded-full bg-[#086bd8] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  Step {currentStep.number}
                </span>
                <h3 className="mt-4 font-display text-2xl font-extrabold text-[#0f2342]">
                  {currentStep.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#435772]">{currentStep.description}</p>
                <ul className="mt-6 space-y-2.5 border-t border-[#dce6f4] pt-5">
                  {currentStep.checklist.map((point) => (
                    <li key={point} className="flex items-center gap-2.5 text-xs font-semibold text-[#0f2342]">
                      <CheckCircle2 size={15} className="shrink-0 text-[#086bd8]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={activeJourneyStep === 0}
                    onClick={() => setActiveJourneyStep((s) => Math.max(0, s - 1))}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#c5d6ec] bg-white px-4 text-xs font-bold text-[#0f2342] transition hover:border-[#086bd8] disabled:opacity-45"
                  >
                    <ArrowLeft size={14} /> Previous
                  </button>
                  {activeJourneyStep < journeySteps.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setActiveJourneyStep((s) => Math.min(journeySteps.length - 1, s + 1))}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#086bd8] px-5 text-xs font-bold text-white transition hover:bg-[#0557b5]"
                    >
                      Next <ArrowRight size={14} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsApplyOpen(true)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#0f2342] px-5 text-xs font-bold text-white transition hover:bg-[#086bd8]"
                    >
                      Apply Now <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. INTERACTIVE EARNINGS CALCULATOR */}
        <section id="earnings-calculator" className="mx-auto max-w-[1320px] px-5 py-16 sm:px-9 lg:px-12">
          <div className="rounded-3xl border border-[#dce6f4] bg-white p-6 shadow-sm sm:p-10">
            <div className="grid gap-10 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#086bd8]">Reward Estimator</p>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-[#0f2342] sm:text-4xl">
                  How Much Can You Earn?
                </h2>
                <p className="mt-2 text-sm text-[#435772]">
                  Drag the sliders or enter values to estimate your possible ambassador rewards.
                </p>

                <div className="mt-8 space-y-6">
                  {/* Slider 1: Number of courses */}
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <label htmlFor="ca-courses-input" className="text-xs font-bold text-[#0f2342]">
                        Number of courses sold
                      </label>
                      <input
                        id="ca-courses-input"
                        type="number"
                        min={0}
                        max={200}
                        value={coursesCount}
                        onChange={(e) => setCoursesCount(clampCourses(e.target.value))}
                        className="w-24 rounded-lg border border-[#c5d6ec] bg-[#f8fafd] px-2.5 py-1 text-right font-display text-sm font-extrabold text-[#086bd8]"
                      />
                    </div>
                    <input
                      aria-label="Number of courses slider"
                      type="range"
                      min={0}
                      max={200}
                      step={1}
                      value={coursesCount}
                      onChange={(e) => setCoursesCount(Number(e.target.value))}
                      className="mt-3 h-2 w-full cursor-pointer accent-[#086bd8]"
                    />
                    <div className="mt-1 flex justify-between text-[11px] font-semibold text-[#647892]">
                      <span>0</span>
                      <span>200</span>
                    </div>
                  </div>

                  {/* Slider 2: Average order value */}
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <label htmlFor="ca-order-input" className="text-xs font-bold text-[#0f2342]">
                        Average order value (₹)
                      </label>
                      <input
                        id="ca-order-input"
                        type="number"
                        min={4000}
                        max={20000}
                        value={avgOrderValue}
                        onChange={(e) => setAvgOrderValue(clampOrderValue(e.target.value))}
                        className="w-28 rounded-lg border border-[#c5d6ec] bg-[#f8fafd] px-2.5 py-1 text-right font-display text-sm font-extrabold text-[#086bd8]"
                      />
                    </div>
                    <input
                      aria-label="Average order value slider"
                      type="range"
                      min={4000}
                      max={20000}
                      step={1}
                      value={avgOrderValue}
                      onChange={(e) => setAvgOrderValue(Number(e.target.value))}
                      className="mt-3 h-2 w-full cursor-pointer accent-[#086bd8]"
                    />
                    <div className="mt-1 flex justify-between text-[11px] font-semibold text-[#647892]">
                      <span>₹4,000</span>
                      <span>₹20,000</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Output Panel */}
              <div className="rounded-2xl bg-[#0f2342] p-6 text-white sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#8ec9ff]">Estimated Rewards</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-white">
                    <TrendingUp size={13} className="text-[#f5c542]" /> 8% Commission
                  </span>
                </div>

                <p className="mt-4 text-xs font-semibold text-white/70">Upto</p>
                <p id="earningAmount" className="mt-1 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                  {formatInr(estimatedRewards)}*
                </p>

                <div className="mt-6 grid gap-3 border-t border-white/15 pt-5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-white/75">Total estimated sales value</span>
                    <strong className="font-display text-sm text-white">{formatInr(totalSalesValue)}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/75">Applicable ambassador commission</span>
                    <strong className="font-display text-sm text-[#8ec9ff]">8% of sales value</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/75">Formula</span>
                    <span className="font-mono text-[11px] text-white/85">
                      {coursesCount} × {formatInr(avgOrderValue)} × 8%
                    </span>
                  </div>
                </div>

                <p className="mt-5 flex items-start gap-2 rounded-xl bg-white/10 p-3 text-[11px] leading-5 text-white/80">
                  <Info size={14} className="mt-0.5 shrink-0 text-[#8ec9ff]" />
                  <span>
                    *Earning estimates are illustrative and depend on campaign performance. Total sales value represents course revenue, not ambassador payout. Projected rewards are not guaranteed income.
                  </span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. AMBASSADOR REVIEWS */}
        <section className="border-y border-[#dce6f4] bg-white">
          <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-9 lg:px-12">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#086bd8]">Ambassador Reviews</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[#0f2342] sm:text-4xl">
                Words From Our Ambassadors
              </h2>
              <p className="mt-2 text-sm text-[#435772]">
                Hear directly from students and creators who are growing with the Jenovate programme.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {ambassadorReviews.map((review) => (
                <article
                  key={review.name}
                  className="flex flex-col justify-between rounded-2xl border border-[#dce6f4] bg-[#f8fafd] p-6"
                >
                  <blockquote className="text-sm leading-relaxed text-[#0f2342]">
                    “{review.quote}”
                  </blockquote>
                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#dce6f4] pt-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#086bd8] font-display text-xs font-extrabold text-white">
                        {review.initials}
                      </span>
                      <div>
                        <strong className="block text-sm font-bold text-[#0f2342]">{review.name}</strong>
                        <span className="text-xs text-[#647892]">{review.role}</span>
                      </div>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#086bd8] border border-[#dce6f4]">
                      {review.program}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. MEANINGFUL LEARNING OUTCOMES */}
        <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-9 lg:px-12">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#086bd8]">Practical Skill Growth</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#0f2342] sm:text-4xl">
              What You Develop Through Campus Activities
            </h2>
            <p className="mt-2 text-sm text-[#435772]">
              Every skill connects directly to real ambassador responsibilities rather than passive theory.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {learningOutcomes.map(({ icon: Icon, skill, responsibility }) => (
              <article key={skill} className="rounded-2xl border border-[#dce6f4] bg-white p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-[#edf4ff] text-[#086bd8]">
                  <Icon size={18} />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-[#0f2342]">{skill}</h3>
                <p className="mt-1.5 text-xs leading-5 text-[#435772]">{responsibility}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 7. FAQs */}
        <section className="border-t border-[#dce6f4] bg-white">
          <div className="mx-auto max-w-[960px] px-5 py-14 sm:px-9">
            <h2 className="font-display text-2xl font-extrabold text-[#0f2342] sm:text-3xl">
              Campus Ambassador FAQs
            </h2>
            <div className="mt-6 divide-y divide-[#dce6f4] border-y border-[#dce6f4]">
              {faqs.map(([q, a]) => (
                <details key={q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-[#0f2342]">
                    <span>{q}</span>
                    <ChevronDown size={16} className="shrink-0 text-[#435772] transition group-open:rotate-180" />
                  </summary>
                  <p className="pt-3 text-xs leading-6 text-[#435772]">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 8. FINAL CTA */}
        <section className="bg-[#086bd8] px-5 py-14 text-white sm:px-9">
          <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-100">
                Jenovate Campus Ambassador
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
                Ready to Represent Jenovate?
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-white/90">
                Start small, lead consistently, and turn your campus presence into real growth.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsApplyOpen(true)}
              className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-white px-7 text-sm font-bold text-[#0f2342] shadow-sm transition hover:bg-sky-50"
            >
              Apply Now <ArrowRight size={16} />
            </button>
          </div>
        </section>
      </main>
      <SiteFooter />
      <ApplicationModal isOpen={isApplyOpen} onClose={() => setIsApplyOpen(false)} />
    </div>
  );
}

export default CampusAmbassadorPage;
