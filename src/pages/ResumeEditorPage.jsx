import { useEffect, useMemo, useState } from "react";
import { Award, ArrowLeft, ArrowRight, BadgeCheck, BriefcaseBusiness, Check, ChevronDown, Download, FileText, FolderKanban, GraduationCap, ListChecks, Plus, RotateCcw, Sparkles, Trash2, UserRound, WandSparkles, Wrench } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import SiteNavbar from "../components/SiteNavbar.jsx";
import { calculateResumeScore, createEntryId, createResumeDraft, resumePlans, resumeTemplates } from "../data/resumeBuilder.js";
import "./ResumeEditor.css";

const sectionOptions = [
  ["basic", "Basic info", UserRound],
  ["summary", "Summary", FileText],
  ["skills", "Skills", Wrench],
  ["experience", "Experience", BriefcaseBusiness],
  ["education", "Education", GraduationCap],
  ["projects", "Projects", FolderKanban],
  ["certifications", "Certifications", Award],
];

const entrySchemas = {
  experience: {
    title: "Position",
    addLabel: "Add Position",
    empty: "No experience added yet.",
    fields: [
      ["title", "Job title", "e.g. Marketing Intern"],
      ["company", "Company", "Company or organization"],
      ["location", "Location", "City, Country"],
      ["startDate", "Start date", "e.g. Jun 2024"],
      ["endDate", "End date", "e.g. Present"],
      ["description", "Impact and responsibilities", "Describe what you worked on and the result.", "textarea"],
    ],
  },
  education: {
    title: "Education",
    addLabel: "Add Education",
    empty: "No education history added yet.",
    fields: [
      ["degree", "Degree / course", "e.g. B.Tech in Computer Science"],
      ["school", "College / university", "Institution name"],
      ["location", "Location", "City, Country"],
      ["startDate", "Start date", "e.g. 2022"],
      ["endDate", "End date", "e.g. 2026"],
      ["details", "Details", "Relevant coursework, honors, or achievements.", "textarea"],
    ],
  },
  projects: {
    title: "Project",
    addLabel: "Add Project",
    empty: "No projects added yet.",
    fields: [
      ["name", "Project name", "Project title"],
      ["link", "Project link", "https://"],
      ["description", "What you made", "Describe the problem, your contribution, and the outcome.", "textarea"],
    ],
  },
  certifications: {
    title: "Certification",
    addLabel: "Add Certification",
    empty: "No certifications added yet.",
    fields: [
      ["name", "Certification", "Certification name"],
      ["issuer", "Issuing organization", "Organization name"],
      ["date", "Date", "e.g. 2025"],
      ["link", "Credential link", "https://"],
    ],
  },
};

const templateClasses = {
  professional: "border-t-[7px] border-emerald-800",
  ats: "border-t-[3px] border-slate-900 font-sans",
  modern: "border-t-[7px] border-sky-800",
  creative: "border-l-[7px] border-rose-700",
};

const templateAccent = {
  professional: "text-emerald-900",
  ats: "text-slate-900",
  modern: "text-sky-900",
  creative: "text-rose-900",
};

function readResumeDraft() {
  try {
    const stored = JSON.parse(window.localStorage.getItem("uncap_resume_draft") || "null");
    if (!stored || typeof stored !== "object") return createResumeDraft();
    return {
      ...createResumeDraft(),
      ...stored,
      skills: Array.isArray(stored.skills) ? stored.skills : [],
      experience: Array.isArray(stored.experience) ? stored.experience : [],
      education: Array.isArray(stored.education) ? stored.education : [],
      projects: Array.isArray(stored.projects) ? stored.projects : [],
      certifications: Array.isArray(stored.certifications) ? stored.certifications : [],
    };
  } catch {
    return createResumeDraft();
  }
}

function Field({ label, value, onChange, placeholder, type = "text", multiline = false, required = false }) {
  const className = "mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10";
  return (
    <label className="block min-w-0 text-[11px] font-semibold text-slate-700">
      {label}{required && <span className="text-rose-700"> *</span>}
      {multiline ? <textarea rows={4} value={value || ""} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={`${className} min-h-24 resize-y leading-5`} /> : <input type={type} value={value || ""} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={`${className} min-h-10`} />}
    </label>
  );
}

function ResumePreview({ resume, accent, template }) {
  const contact = [resume.email, resume.phone, resume.location, resume.linkedIn, resume.website].filter(Boolean);

  return (
    <article className={`resume-print-area mx-auto min-h-[740px] w-full max-w-[560px] bg-white p-7 text-slate-800 shadow-[0_14px_45px_rgba(30,35,30,0.12)] sm:p-10 ${templateClasses[template]}`}>
      <header className="border-b border-slate-200 pb-5">
        <h2 className={`break-words font-display text-2xl font-bold leading-tight ${accent}`}>{resume.fullName || "YOUR NAME"}</h2>
        <p className="mt-1 text-sm font-medium text-slate-600">{resume.jobTitle || "Target role"}</p>
        {contact.length > 0 ? <p className="mt-3 break-words text-[9px] leading-4 text-slate-500">{contact.join("  /  ")}</p> : <p data-print-empty className="mt-3 text-[9px] text-slate-400 print:hidden">Email / Phone / Location / Links</p>}
      </header>

      <section className="resume-preview-section mt-5">
        <h3 className={`text-[9px] font-bold uppercase tracking-[0.14em] ${accent}`}>Profile</h3>
        {resume.summary ? <p className="mt-2 whitespace-pre-wrap text-[10px] leading-[1.65] text-slate-700">{resume.summary}</p> : <p data-print-empty className="mt-2 text-[10px] italic text-slate-400 print:hidden">Your professional summary will appear here.</p>}
      </section>

      <section className="resume-preview-section mt-5">
        <h3 className={`text-[9px] font-bold uppercase tracking-[0.14em] ${accent}`}>Skills</h3>
        {resume.skills.length ? <p className="mt-2 text-[10px] leading-[1.7] text-slate-700">{resume.skills.join("  ·  ")}</p> : <p data-print-empty className="mt-2 text-[10px] italic text-slate-400 print:hidden">Add skills to complete this section.</p>}
      </section>

      <section className="resume-preview-section mt-5">
        <h3 className={`text-[9px] font-bold uppercase tracking-[0.14em] ${accent}`}>Experience</h3>
        {resume.experience.filter((item) => item.title || item.company || item.description).length ? resume.experience.filter((item) => item.title || item.company || item.description).map((item) => <div key={item.id} className="mt-3 break-inside-avoid"><div className="flex flex-wrap items-baseline justify-between gap-x-3"><strong className="text-[10px] text-slate-800">{item.title || "Position"}</strong><span className="text-[9px] text-slate-500">{[item.startDate, item.endDate].filter(Boolean).join(" – ")}</span></div><p className="mt-0.5 text-[9px] text-slate-600">{[item.company, item.location].filter(Boolean).join(" / ")}</p>{item.description && <p className="mt-1 whitespace-pre-wrap text-[9px] leading-[1.6] text-slate-700">{item.description}</p>}</div>) : <p data-print-empty className="mt-2 text-[10px] italic text-slate-400 print:hidden">Your experience will appear here.</p>}
      </section>

      <section className="resume-preview-section mt-5">
        <h3 className={`text-[9px] font-bold uppercase tracking-[0.14em] ${accent}`}>Education</h3>
        {resume.education.filter((item) => item.degree || item.school).length ? resume.education.filter((item) => item.degree || item.school).map((item) => <div key={item.id} className="mt-3 break-inside-avoid"><div className="flex flex-wrap items-baseline justify-between gap-x-3"><strong className="text-[10px] text-slate-800">{item.degree || "Degree / course"}</strong><span className="text-[9px] text-slate-500">{item.endDate || item.year}</span></div><p className="mt-0.5 text-[9px] text-slate-600">{[item.school, item.location].filter(Boolean).join(" / ")}</p>{item.details && <p className="mt-1 text-[9px] leading-[1.6] text-slate-700">{item.details}</p>}</div>) : <p data-print-empty className="mt-2 text-[10px] italic text-slate-400 print:hidden">Your education will appear here.</p>}
      </section>

      {(resume.projects.some((item) => item.name || item.description) || resume.certifications.some((item) => item.name)) && <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {resume.projects.some((item) => item.name || item.description) && <section className="resume-preview-section"><h3 className={`text-[9px] font-bold uppercase tracking-[0.14em] ${accent}`}>Projects</h3>{resume.projects.filter((item) => item.name || item.description).map((item) => <div key={item.id} className="mt-2 break-inside-avoid"><strong className="text-[10px]">{item.name}</strong>{item.description && <p className="mt-1 whitespace-pre-wrap text-[9px] leading-[1.6] text-slate-600">{item.description}</p>}{item.link && <p className="mt-1 break-all text-[8px] text-slate-500">{item.link}</p>}</div>)}</section>}
        {resume.certifications.some((item) => item.name) && <section className="resume-preview-section"><h3 className={`text-[9px] font-bold uppercase tracking-[0.14em] ${accent}`}>Certifications</h3>{resume.certifications.filter((item) => item.name).map((item) => <div key={item.id} className="mt-2 break-inside-avoid"><strong className="text-[10px]">{item.name}</strong><p className="mt-0.5 text-[9px] text-slate-600">{[item.issuer, item.date].filter(Boolean).join(" / ")}</p></div>)}</section>}
      </div>}
    </article>
  );
}

function EntryCollection({ section, items, onAdd, onChange, onRemove }) {
  const schema = entrySchemas[section];
  const emptyEntry = () => ({ id: createEntryId(), ...Object.fromEntries(schema.fields.map(([key]) => [key, ""])) });

  return (
    <div>
      <div className="flex items-end justify-between gap-4"><div><h2 className="font-display text-xl font-semibold">{schema.title}</h2><p className="mt-1 text-xs text-slate-500">Add clear details that show what you contributed.</p></div><button type="button" onClick={() => onAdd(section, emptyEntry())} className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-md bg-slate-900 px-3 text-[10px] font-bold text-white hover:bg-emerald-900"><Plus size={14} />{schema.addLabel}</button></div>
      {items.length === 0 ? <div className="mt-5 rounded-md border border-dashed border-slate-300 px-4 py-8 text-center"><p className="text-xs font-semibold text-slate-700">{schema.empty}</p><p className="mt-1 text-[10px] text-slate-500">Add an entry to show it in your resume preview.</p></div> : <div className="mt-5 space-y-4">{items.map((item, index) => <article key={item.id} className="rounded-md border border-slate-200 bg-white p-4 sm:p-5"><div className="mb-4 flex items-center justify-between gap-3"><h3 className="text-xs font-bold text-slate-800">{schema.title} {index + 1}</h3><button type="button" onClick={() => onRemove(section, item.id)} className="grid h-8 w-8 place-items-center rounded-md text-slate-500 hover:bg-rose-50 hover:text-rose-700" aria-label={`Remove ${schema.title.toLowerCase()} ${index + 1}`}><Trash2 size={15} /></button></div><div className="grid gap-3 sm:grid-cols-2">{schema.fields.map(([key, label, placeholder, type]) => <div key={key} className={type === "textarea" ? "sm:col-span-2" : ""}><Field label={label} value={item[key]} placeholder={placeholder} multiline={type === "textarea"} onChange={(value) => onChange(section, item.id, key, value)} /></div>)}</div></article>)}</div>}
    </div>
  );
}

function ResumeEditor({ lead }) {
  const [resume, setResume] = useState(readResumeDraft);
  const [activeSection, setActiveSection] = useState("basic");
  const [skillDraft, setSkillDraft] = useState("");
  const [saved, setSaved] = useState(true);
  const score = useMemo(() => calculateResumeScore(resume), [resume]);
  const selectedPlan = resumePlans.find((plan) => plan.id === lead.plan) || resumePlans[0];
  const accent = templateAccent[resume.template] || templateAccent.professional;

  useEffect(() => {
    setSaved(false);
    const timeoutId = window.setTimeout(() => {
      window.localStorage.setItem("uncap_resume_draft", JSON.stringify(resume));
      setSaved(true);
    }, 250);
    return () => window.clearTimeout(timeoutId);
  }, [resume]);

  function updateField(field, value) {
    setResume((current) => ({ ...current, [field]: value }));
  }

  function updateEntry(section, id, field, value) {
    setResume((current) => ({ ...current, [section]: current[section].map((item) => item.id === id ? { ...item, [field]: value } : item) }));
  }

  function addEntry(section, entry) {
    setResume((current) => ({ ...current, [section]: [...current[section], entry] }));
  }

  function removeEntry(section, id) {
    setResume((current) => ({ ...current, [section]: current[section].filter((item) => item.id !== id) }));
  }

  function addSkill(value = skillDraft) {
    const skill = value.trim().replace(/,$/, "");
    if (!skill || resume.skills.some((item) => item.toLowerCase() === skill.toLowerCase())) return;
    updateField("skills", [...resume.skills, skill]);
    setSkillDraft("");
  }

  function writeSummary() {
    const skillText = resume.skills.length ? ` Core strengths include ${resume.skills.slice(0, 5).join(", ")}.` : " Brings a curious, thoughtful approach to solving problems and learning new tools.";
    const educationText = resume.education.find((item) => item.degree)?.degree;
    const backgroundText = educationText ? ` with a background in ${educationText}` : " with a growing foundation of practical skills";
    const roleText = resume.jobTitle || lead.interest || "early-career professional";
    updateField("summary", `${roleText}${backgroundText}.${skillText} Interested in contributing to collaborative teams and delivering thoughtful, measurable work.`);
  }

  function resetDraft() {
    if (!window.confirm("Reset your resume draft? This clears the saved resume from this browser.")) return;
    const blank = createResumeDraft();
    blank.fullName = lead.fullName;
    blank.email = lead.email;
    blank.phone = lead.phone;
    blank.jobTitle = lead.interest;
    setResume(blank);
    window.localStorage.setItem("uncap_resume_draft", JSON.stringify(blank));
    setActiveSection("basic");
  }

  function exportResume() {
    window.print();
  }

  const inputClass = "mt-1.5 min-h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10";

  return (
    <div className="resume-editor-shell min-h-screen bg-[#f2f2ed] text-slate-900">
      <SiteNavbar />
      <main className="mx-auto max-w-[1600px] px-4 pb-12 pt-5 sm:px-7 lg:px-10">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="flex min-w-0 items-center gap-3"><Link to="/resume-builder" className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-slate-300 bg-white text-slate-600 hover:text-slate-950" aria-label="Back to resume plans"><ArrowLeft size={16} /></Link><div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-[0.15em] text-emerald-800">Jenovate / RESUME STUDIO</p><h1 className="mt-1 truncate font-display text-xl font-semibold sm:text-2xl">Resume Builder <span className="hidden font-sans text-xs font-medium text-slate-500 sm:inline">/ {selectedPlan.name}</span></h1></div></div>
          <div className="flex items-center gap-2 sm:gap-3"><span className="hidden items-center gap-1.5 text-[10px] text-slate-500 sm:inline-flex">{saved ? <Check size={13} className="text-emerald-800" /> : <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />}{saved ? "Saved on this device" : "Saving…"}</span><button type="button" onClick={resetDraft} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 text-[10px] font-semibold text-slate-600 hover:border-slate-500 hover:text-slate-900 sm:px-3"><RotateCcw size={13} />Reset data</button><button type="button" onClick={exportResume} className="inline-flex h-9 items-center gap-1.5 rounded-md bg-emerald-800 px-3 text-[10px] font-bold text-white hover:bg-emerald-900 sm:px-4"><Download size={14} />Download PDF</button></div>
        </header>

        <section className="mb-5 grid gap-4 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:px-5">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-emerald-50 text-emerald-900"><ListChecks size={18} /></span><div><h2 className="text-xs font-bold">Resume score</h2><p className="mt-1 text-[10px] text-slate-500">A checklist of the details you’ve added, not a hiring prediction.</p></div></div>
          <div className="flex items-center gap-3"><div className="h-2 w-32 overflow-hidden rounded-full bg-slate-100 sm:w-44"><span className={`block h-full rounded-full transition-all duration-500 ${score >= 70 ? "bg-emerald-700" : score >= 40 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${score}%` }} /></div><strong className="min-w-12 text-right font-display text-lg">{score}<span className="text-xs font-medium text-slate-400">/100</span></strong></div>
        </section>

        <div className="grid items-start gap-5 lg:grid-cols-[180px_minmax(280px,.9fr)_minmax(360px,1.1fr)] xl:gap-7">
          <nav aria-label="Resume sections" className="flex gap-1 overflow-x-auto rounded-md border border-slate-200 bg-white p-1.5 lg:sticky lg:top-24 lg:grid lg:gap-1 lg:overflow-visible lg:p-2">
            {sectionOptions.map(([id, label, Icon]) => <button key={id} type="button" aria-current={activeSection === id ? "step" : undefined} onClick={() => setActiveSection(id)} className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded px-2.5 text-left text-[10px] font-semibold transition lg:w-full lg:px-2.5 ${activeSection === id ? "bg-emerald-50 text-emerald-950" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`}><Icon size={14} /><span>{label}</span>{activeSection === id && <ChevronDown size={12} className="ml-auto hidden lg:block" />}</button>)}
          </nav>

          <section aria-label="Edit resume details" className="min-h-[520px] rounded-lg border border-slate-200 bg-[#fafaf7] p-4 sm:p-5">
            {activeSection === "basic" && <div><div className="mb-5"><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-800">Section 01 / 07</p><h2 className="mt-1 font-display text-xl font-semibold">Basic info</h2><p className="mt-1 text-[11px] leading-5 text-slate-500">Start with the details a recruiter needs to reach you.</p></div><div className="grid gap-3 sm:grid-cols-2"><Field required label="Full name" value={resume.fullName} placeholder="Your name" onChange={(value) => updateField("fullName", value)} /><Field label="Job title" value={resume.jobTitle} placeholder="Role you are targeting" onChange={(value) => updateField("jobTitle", value)} /><Field label="Phone" value={resume.phone} placeholder="+91 98765 43210" onChange={(value) => updateField("phone", value)} /><Field label="Email" value={resume.email} placeholder="you@example.com" onChange={(value) => updateField("email", value)} /><Field label="Location" value={resume.location} placeholder="City, Country" onChange={(value) => updateField("location", value)} /><Field label="LinkedIn URL" value={resume.linkedIn} placeholder="linkedin.com/in/yourname" onChange={(value) => updateField("linkedIn", value)} /><div className="sm:col-span-2"><Field label="Portfolio / website" value={resume.website} placeholder="yourportfolio.com" onChange={(value) => updateField("website", value)} /></div></div></div>}

            {activeSection === "summary" && <div><div className="mb-5"><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-800">Section 02 / 07</p><h2 className="mt-1 font-display text-xl font-semibold">Professional summary</h2><p className="mt-1 text-[11px] leading-5 text-slate-500">A concise introduction to your experience, strengths, and direction.</p></div><Field label="Summary" value={resume.summary} multiline placeholder="Write 2–4 sentences that connect your experience with the role you want." onChange={(value) => updateField("summary", value)} /><div className="mt-2 flex items-center justify-between gap-3"><span className="text-[10px] text-slate-500">{resume.summary.length}/500 characters</span><button type="button" onClick={writeSummary} className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-emerald-800/25 bg-emerald-50 px-2.5 text-[10px] font-bold text-emerald-900 hover:bg-emerald-100"><Sparkles size={13} />AI Assist</button></div><p className="mt-5 rounded-md bg-slate-100 p-3 text-[10px] leading-5 text-slate-600">Keep every statement accurate to your experience. Add specific outcomes where you can support them.</p></div>}

            {activeSection === "skills" && <div><div className="mb-5"><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-800">Section 03 / 07</p><h2 className="mt-1 font-display text-xl font-semibold">Skills</h2><p className="mt-1 text-[11px] leading-5 text-slate-500">Add role-relevant tools, methods, and strengths.</p></div><form onSubmit={(event) => { event.preventDefault(); addSkill(); }} className="flex gap-2"><input value={skillDraft} onChange={(event) => setSkillDraft(event.target.value)} onKeyDown={(event) => { if (event.key === ",") { event.preventDefault(); addSkill(); } }} placeholder="Add a skill and press Enter" className={`${inputClass} mt-0 min-w-0 flex-1`} /><button type="submit" className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-slate-900 text-white hover:bg-emerald-900" aria-label="Add skill"><Plus size={17} /></button></form>{resume.skills.length ? <div className="mt-5 flex flex-wrap gap-2">{resume.skills.map((skill) => <span key={skill} className="inline-flex items-center gap-1 rounded-sm border border-slate-200 bg-white py-1 pl-2.5 pr-1.5 text-[11px] text-slate-700">{skill}<button type="button" onClick={() => updateField("skills", resume.skills.filter((item) => item !== skill))} className="grid h-5 w-5 place-items-center rounded text-slate-400 hover:bg-rose-50 hover:text-rose-700" aria-label={`Remove ${skill}`}><Trash2 size={11} /></button></span>)}</div> : <div className="mt-5 rounded-md border border-dashed border-slate-300 px-4 py-9 text-center"><Wrench size={19} className="mx-auto text-slate-400" /><p className="mt-3 text-xs font-semibold text-slate-700">No skills added yet.</p><p className="mt-1 text-[10px] text-slate-500">Try skills that appear in the job description.</p></div>}</div>}

            {["experience", "education", "projects", "certifications"].includes(activeSection) && <div><p className="mb-5 text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-800">Section {sectionOptions.findIndex(([id]) => id === activeSection) + 1} / 07</p><EntryCollection section={activeSection} items={resume[activeSection]} onAdd={addEntry} onChange={updateEntry} onRemove={removeEntry} /></div>}

            <div className="mt-7 flex justify-between border-t border-slate-200 pt-4"><button type="button" disabled={activeSection === "basic"} onClick={() => setActiveSection(sectionOptions[Math.max(0, sectionOptions.findIndex(([id]) => id === activeSection) - 1)][0])} className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-[10px] font-semibold text-slate-600 hover:text-slate-950 disabled:opacity-35"><ArrowLeft size={14} />Previous</button><button type="button" disabled={activeSection === "certifications"} onClick={() => setActiveSection(sectionOptions[Math.min(sectionOptions.length - 1, sectionOptions.findIndex(([id]) => id === activeSection) + 1)][0])} className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-slate-900 px-3 text-[10px] font-bold text-white hover:bg-emerald-900 disabled:opacity-35">Next section <ArrowRight size={14} /></button></div>
          </section>

          <aside className="resume-preview-pane min-w-0 lg:sticky lg:top-24">
            <div className="mb-3 flex items-end justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-800">Live document</p><h2 className="mt-1 font-display text-lg font-semibold">Resume preview</h2></div><span className="text-[10px] text-slate-500">A4 / {resumeTemplates.find((item) => item.id === resume.template)?.name}</span></div>
            <div className="mb-3 grid grid-cols-2 gap-1 rounded-md border border-slate-200 bg-white p-1 sm:grid-cols-4">{resumeTemplates.map((template) => <button key={template.id} type="button" aria-pressed={resume.template === template.id} onClick={() => updateField("template", template.id)} title={template.description} className={`min-h-8 rounded text-[9px] font-semibold transition ${resume.template === template.id ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}>{template.name}</button>)}</div>
            <ResumePreview resume={resume} accent={accent} template={resume.template} />
            <p className="mt-3 text-center text-[10px] leading-5 text-slate-500">Use your browser’s print dialog and choose “Save as PDF”.</p>
          </aside>
        </div>
      </main>
    </div>
  );
}

function ResumeEditorPage() {
  let lead = null;
  try {
    lead = JSON.parse(window.sessionStorage.getItem("uncap_resume_lead") || "null");
  } catch {
    lead = null;
  }

  if (!lead) return <Navigate to="/resume-builder/start?plan=ai" replace />;
  return <ResumeEditor lead={lead} />;
}

export default ResumeEditorPage;