import { useState } from "react";
import { ArrowRight, BadgeCheck, Check, ChevronRight, FileCheck2, ShieldCheck, Sparkles, Target, WandSparkles } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";
import { createEntryId, createResumeDraft, resumePlans } from "../data/resumeBuilder.js";
import { realisticScenePhotos } from "../data/realisticPhotos.js";
const heroPhoto = realisticScenePhotos.careerReadyGraduate;
const planningPhoto = realisticScenePhotos.focusedCodingLaptop;

const steps = [
  ["01", Target, "Pick your plan", "Choose a clean template, guided writing support, or the placement preparation pack."],
  ["02", WandSparkles, "Build your profile", "Add your experience, skills, education, and projects. Your preview updates as you go."],
  ["03", FileCheck2, "Export and apply", "Review your resume, check profile completeness, and export a print-ready PDF."],
];

function PlanCard({ plan }) {
  const popular = plan.id === "ai";
  const saving = Math.round((1 - plan.price / plan.originalPrice) * 100);

  return (
    <article className={`relative flex flex-col rounded-lg border bg-white p-5 sm:p-6 ${popular ? "border-blue-800 shadow-[0_18px_50px_rgba(22,68,48,0.13)]" : "border-slate-200"}`}>
      {popular && <span className="absolute -top-3 left-5 inline-flex items-center gap-1.5 rounded-sm bg-blue-800 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white"><Sparkles size={11} /> Most popular</span>}
      {plan.id === "mastery" && <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-amber-800"><BadgeCheck size={13} /> Career support</span>}
      <p className={`text-[10px] font-bold uppercase tracking-[0.15em] ${popular ? "mt-3 text-blue-800" : "text-slate-500"}`}>{plan.label}</p>
      <h3 className="mt-2 font-display text-xl font-bold text-slate-950">{plan.name}</h3>
      <p className="mt-2 min-h-12 text-xs leading-5 text-slate-600">{plan.description}</p>
      <div className="mt-5 flex items-end gap-2">
        <span className="font-display text-4xl font-semibold tracking-normal text-slate-950">₹{plan.price}</span>
        <span className="pb-1 text-xs text-slate-400 line-through">₹{plan.originalPrice}</span>
        <span className="mb-1 ml-auto rounded-sm bg-amber-100 px-2 py-1 text-[9px] font-bold text-amber-900">SAVE {saving}%</span>
      </div>
      <span className="mt-1 text-[10px] text-slate-500">one-time</span>
      <ul className="mt-5 flex-1 space-y-3 border-t border-slate-100 pt-5">
        {plan.features.map((feature) => <li key={feature} className="flex items-start gap-2.5 text-xs leading-5 text-slate-700"><Check size={14} className="mt-0.5 shrink-0 text-blue-800" />{feature}</li>)}
      </ul>
      <Link to={`/resume-builder/start?plan=${plan.id}`} className={`mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-xs font-bold transition ${popular ? "bg-blue-800 text-white hover:bg-blue-900" : "bg-slate-900 text-white hover:bg-slate-700"}`}>
        Get started <ArrowRight size={15} />
      </Link>
    </article>
  );
}

function ResumeLanding() {
  return (
    <div className="min-h-screen bg-[#eff2f6] text-slate-900">
      <SiteNavbar />
      <main>
        <section className="overflow-hidden bg-gradient-to-br from-[#0b214a] to-[#11488e] text-white">
          <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 pr-16 py-10 sm:px-9 sm:pr-24 sm:py-14 lg:grid-cols-[.95fr_1.05fr] lg:gap-14 lg:px-16 lg:pr-16 lg:py-16">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.19em] text-sky-200"><span className="h-px w-7 bg-sky-300" />Jenovate / RESUME STUDIO</p>
              <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-[58px]">Your next opportunity<br /><span className="text-sky-200">starts on one page.</span></h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">Create a polished, ATS-friendly resume with guided prompts and a live preview. Your experience deserves to stand out.</p>
              <a href="#resume-plans" className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-md bg-[#0865dc] px-5 text-sm font-bold text-white transition hover:bg-[#0754b8]">Build your resume <ArrowRight size={17} /></a>
              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-medium text-white/75">
                <span className="inline-flex items-center gap-2"><ShieldCheck size={15} className="text-sky-200" /> ATS-conscious layouts</span>
                <span className="inline-flex items-center gap-2"><FileCheck2 size={15} className="text-sky-200" /> Live resume preview</span>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[620px]">
              <div className="relative h-[300px] overflow-hidden rounded-2xl sm:h-[390px] lg:h-[420px]">
                <img src={heroPhoto} alt="A young professional looking ahead in a city business district" className="h-full w-full object-cover object-[40%_center]" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081e40]/55 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 rounded-full border border-white/25 bg-[#102950]/70 px-4 py-2 text-[10px] font-semibold tracking-wide text-white backdrop-blur-sm sm:bottom-7 sm:left-7">
                  YOUR EXPERIENCE. YOUR NEXT MOVE.
                </div>
              </div>
              <div className="absolute -bottom-5 right-3 w-[min(48%,230px)] rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-2xl sm:right-6 sm:p-5">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-blue-900"><FileCheck2 size={14} /> Resume preview</span>
                  <span className="rounded-full bg-blue-50 px-2 py-1 text-[8px] font-bold text-blue-800">READY</span>
                </div>
                <div className="mt-3 h-2 w-2/3 rounded-full bg-slate-800" />
                <div className="mt-2 h-1.5 w-1/2 rounded-full bg-slate-300" />
                <div className="mt-4 space-y-2">
                  <div className="h-1 w-full rounded-full bg-slate-200" />
                  <div className="h-1 w-11/12 rounded-full bg-slate-200" />
                  <div className="h-1 w-4/5 rounded-full bg-slate-200" />
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-[9px] font-semibold text-slate-600"><Sparkles size={13} className="text-blue-500" /> Clear, confident, career-ready</div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-9 lg:px-16 lg:py-16">
          <div className="mx-auto max-w-2xl text-center"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-800">Three steps to a stronger application</p><h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">From blank page to ready to apply.</h2></div>
          <div className="mt-9 grid gap-4 sm:grid-cols-3">
            {steps.map(([number, Icon, title, description]) => <article key={number} className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(37,34,30,0.04)] sm:p-6"><div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-900"><Icon size={19} /></span><span className="font-display text-sm font-bold text-slate-400">{number}</span></div><h3 className="mt-5 font-display text-lg font-semibold">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-600">{description}</p></article>)}
          </div>
        </section>

        <section id="resume-plans" className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-9 lg:px-16 lg:py-20">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-800">Choose your level of support</p><h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Unlock your career journey.</h2></div><p className="max-w-md text-sm leading-6 text-slate-600">Start simple and add more support when you need it. Every plan opens the same live resume workspace.</p></div>
            <div className="mt-10 grid items-stretch gap-5 md:grid-cols-3">
              {resumePlans.map((plan) => <PlanCard key={plan.id} plan={plan} />)}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1440px] items-center gap-8 px-5 py-12 sm:px-9 lg:grid-cols-[.9fr_1.1fr] lg:px-16 lg:py-16">
          <div className="relative min-h-[260px] overflow-hidden rounded-2xl sm:min-h-[340px]">
            <img src={planningPhoto} alt="A student planning their goals at a desk" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#17251e]/65 to-transparent" />
            <p className="absolute bottom-5 left-5 max-w-xs font-display text-xl font-semibold text-white sm:bottom-7 sm:left-7 sm:text-2xl">Tell your story with confidence.</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-800">Built for your next step</p>
            <h2 className="mt-2 max-w-lg font-display text-3xl font-semibold">A stronger first impression starts with a clear story.</h2>
            <div className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {[
              [ShieldCheck, "ATS-conscious layouts", "Clear hierarchy and straightforward sections designed to be easy to scan."],
              [WandSparkles, "Guided writing", "Turn your real work into concise, specific resume language."],
              [FileCheck2, "Live preview", "See your resume update while you fill in your information."],
              [BadgeCheck, "Ready to export", "Review a clean document and print or save it as a PDF."],
            ].map(([Icon, title, copy]) => <article key={title} className="border-t border-slate-200 pt-4"><Icon size={19} className="text-blue-800" /><h3 className="mt-3 text-sm font-bold">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-600">{copy}</p></article>)}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function LeadForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const plan = resumePlans.find((item) => item.id === searchParams.get("plan")) || resumePlans[1];
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", college: "", degree: "", year: "", interest: "" });

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const lead = { ...form, plan: plan.id, createdAt: new Date().toISOString() };
    const draft = createResumeDraft();
    draft.fullName = form.fullName.trim();
    draft.email = form.email.trim();
    draft.phone = form.phone.trim();
    draft.jobTitle = form.interest.trim();
    draft.education = [{
      id: createEntryId(),
      school: form.college.trim(),
      degree: form.degree.trim(),
      year: form.year,
      startDate: "",
      endDate: "",
      details: "",
    }];
    window.sessionStorage.setItem("uncap_resume_lead", JSON.stringify(lead));
    window.localStorage.setItem("uncap_resume_draft", JSON.stringify(draft));
    navigate("/resume-builder/editor");
  }

  const inputClass = "mt-1.5 min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-800 focus:ring-2 focus:ring-blue-800/10";

  return (
    <div className="min-h-screen bg-[#eff2f6] text-slate-900">
      <SiteNavbar />
      <main className="mx-auto grid min-h-[calc(100vh-68px)] max-w-[1100px] items-center gap-8 px-5 py-10 sm:px-9 lg:grid-cols-[.85fr_1.15fr] lg:gap-14 lg:px-12">
        <div>
          <Link to="/resume-builder" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-950"><ChevronRight size={14} className="rotate-180" /> Back to plans</Link>
          <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.17em] text-blue-800">One quick step</p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-tight">Let’s make this personal.</h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">Tell us a little about yourself so we can start your resume with the right details.</p>
          <div className="mt-7 border-l-2 border-blue-800 pl-4"><span className="text-[10px] font-bold uppercase tracking-[0.13em] text-slate-500">Selected plan</span><p className="mt-1 font-display text-lg font-semibold">{plan.name}</p><span className="text-xs text-slate-600">₹{plan.price} / one-time</span></div>
        </div>
        <form onSubmit={handleSubmit} className="rounded-lg border border-slate-200 bg-white p-5 shadow-[0_14px_50px_rgba(37,34,30,0.06)] sm:p-8">
          <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Full name *<input autoComplete="name" required name="fullName" value={form.fullName} onChange={updateField} className={inputClass} placeholder="Your name" /></label>
            <label className="text-xs font-semibold text-slate-700">Email *<input autoComplete="email" required type="email" name="email" value={form.email} onChange={updateField} className={inputClass} placeholder="you@example.com" /></label>
            <label className="text-xs font-semibold text-slate-700">Phone *<input autoComplete="tel" required type="tel" name="phone" value={form.phone} onChange={updateField} className={inputClass} placeholder="+91 98765 43210" /></label>
            <label className="text-xs font-semibold text-slate-700 sm:col-span-2">College / University *<input required name="college" value={form.college} onChange={updateField} className={inputClass} placeholder="College or university name" /></label>
            <label className="text-xs font-semibold text-slate-700">Degree / Course *<input required name="degree" value={form.degree} onChange={updateField} className={inputClass} placeholder="e.g. B.Com, B.Tech" /></label>
            <label className="text-xs font-semibold text-slate-700">Year of study *<select required name="year" value={form.year} onChange={updateField} className={inputClass}><option value="" disabled>Select year</option><option>1st year</option><option>2nd year</option><option>3rd year</option><option>4th year</option><option>Recent graduate</option><option>Other</option></select></label>
            <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Job / career interest *<input required name="interest" value={form.interest} onChange={updateField} className={inputClass} placeholder="e.g. Product designer, data analyst" /></label>
          </div>
          <button type="submit" className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-blue-800 px-5 text-sm font-bold text-white transition hover:bg-blue-900">Continue to builder <ArrowRight size={17} /></button>
          <p className="mt-3 text-center text-[10px] leading-5 text-slate-500">Your details prefill your resume and stay in this browser session. No spam.</p>
        </form>
      </main>
      <SiteFooter />
    </div>
  );
}

function ResumeBuilderPage() {
  const [searchParams] = useSearchParams();
  const isLeadForm = window.location.pathname.endsWith("/start");
  return isLeadForm ? <LeadForm key={searchParams.get("plan")} /> : <ResumeLanding />;
}

export default ResumeBuilderPage;