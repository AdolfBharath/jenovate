export const resumePlans = [
  {
    id: "basic",
    name: "Basic Resume",
    label: "Clean and ready",
    price: 9,
    originalPrice: 199,
    description: "A polished, ATS-friendly resume you can shape by hand and export as a clean PDF.",
    features: ["Professional ATS-friendly templates", "Custom sections and formatting", "Clean PDF export", "No watermark"],
  },
  {
    id: "ai",
    name: "AI Resume Assistant",
    label: "Most popular",
    price: 99,
    originalPrice: 499,
    description: "Get a strong first draft with guided writing support for summaries, experience, and projects.",
    features: ["Everything in Basic", "Writing assistance for your content", "Action-led experience bullets", "Summary and project prompts"],
  },
  {
    id: "mastery",
    name: "Placement Mastery Pack",
    label: "Career support",
    price: 999,
    originalPrice: 1999,
    description: "Pair your resume with focused placement lessons, interview practice, and a profile review.",
    features: ["Everything in AI Assistant", "Self-paced placement course", "Understand ATS and recruiter reviews", "Interview and resume preparation", "Profile assessment and support"],
  },
];

export const resumeTemplates = [
  { id: "professional", name: "Professional", description: "Balanced and polished" },
  { id: "ats", name: "ATS Modern", description: "Simple, parser-friendly" },
  { id: "modern", name: "Modern", description: "Contemporary with color" },
  { id: "creative", name: "Creative", description: "Expressive and structured" },
];

export function createEntryId() {
  return globalThis.crypto?.randomUUID?.() || `entry-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createResumeDraft() {
  return {
    fullName: "",
    jobTitle: "",
    phone: "",
    email: "",
    location: "",
    linkedIn: "",
    website: "",
    summary: "",
    skills: [],
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    template: "professional",
  };
}

export function calculateResumeScore(resume) {
  const checks = [
    [Boolean(resume.fullName.trim()), 10],
    [Boolean(resume.jobTitle.trim()), 10],
    [Boolean(resume.email.trim()), 10],
    [Boolean(resume.phone.trim()), 5],
    [Boolean(resume.location.trim()), 5],
    [resume.summary.trim().length >= 40, 15],
    [resume.skills.length >= 3, 10],
    [resume.experience.some((item) => item.title.trim() && item.company.trim() && item.description.trim()), 15],
    [resume.education.some((item) => item.degree.trim() && item.school.trim()), 10],
    [resume.projects.some((item) => item.name.trim() && item.description.trim()), 5],
    [resume.certifications.some((item) => item.name.trim()), 5],
  ];

  return checks.reduce((score, [complete, weight]) => score + (complete ? weight : 0), 0);
}