import { ArrowRight, BookOpen, ChevronDown, GraduationCap, Lightbulb, Megaphone, Network, Sparkles, UsersRound } from "lucide-react";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";
import heroPhoto from "../assets/Small Lessons · Big Momentum.png";

const responsibilities = [
  {
    icon: Megaphone,
    title: "Share opportunities",
    description: "Introduce classmates to Jenovate programs, learning resources, and career events.",
  },
  {
    icon: UsersRound,
    title: "Bring students together",
    description: "Help create a welcoming campus community for people building career-ready skills.",
  },
  {
    icon: Lightbulb,
    title: "Host and support activities",
    description: "Help coordinate student sessions, workshops, and conversations with Jenovate.",
  },
  {
    icon: Network,
    title: "Be a campus voice",
    description: "Share student questions and feedback so learning opportunities stay relevant.",
  },
];

const benefits = [
  ["01", "Grow your leadership", "Practice communication, initiative, and event coordination in a real student community."],
  ["02", "Build your network", "Connect with learners and the Jenovate team around shared career goals."],
  ["03", "Strengthen your profile", "Develop practical experience you can reflect on in future applications."],
];

const steps = [
  ["01", "Tell us about yourself", "Share your details and the campus community you want to represent."],
  ["02", "Connect with our team", "We’ll follow up to learn more about your interests and availability."],
  ["03", "Get started", "If it’s a fit, we’ll share the program details and next steps with you."],
];

const faqs = [
  ["Who can apply?", "Students who are currently part of a college or university community and are interested in helping peers discover career-focused learning can express interest."],
  ["What would I do as a campus ambassador?", "You may share Jenovate learning opportunities, help organize student activities, and bring questions and feedback from your campus to our team."],
  ["How much time does it take?", "Activities can be planned around your studies. The expected time commitment and responsibilities will be discussed with you before you decide to participate."],
  ["Is this a paid opportunity?", "Any compensation, rewards, or other program terms will be clearly discussed by the Jenovate team during follow-up. This page does not promise a stipend or specific reward."],
  ["Do I need prior experience?", "No formal ambassador experience is required. We’re interested in students who communicate well, take initiative, and want to support their peers."],
];

function openApplicationPrompt() {
  window.dispatchEvent(new CustomEvent("uncap:open-lead-prompt", {
    detail: {
      source: "Campus Ambassador Program",
      interest: "Campus Ambassador Program",
    },
  }));
}

function CampusAmbassadorPage() {
  return (
    <div className="min-h-screen bg-[#eff5fe] text-slate-900">
      <SiteNavbar />
      <main>
        <section className="overflow-hidden bg-[#062f76] text-white">
          <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 pr-16 py-12 sm:px-9 sm:pr-24 sm:py-16 lg:grid-cols-[1fr_.9fr] lg:gap-16 lg:px-16 lg:pr-16 lg:py-20">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8ec9ff]"><span className="h-px w-7 bg-[#8ec9ff]" />Jenovate / CAMPUS LEADERSHIP</p>
              <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-[60px]">Bring career learning<br /><span className="text-[#8ec9ff]">to your campus.</span></h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">Become a Jenovate Campus Ambassador. Help students discover practical learning opportunities while growing your own leadership and community-building skills.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={openApplicationPrompt} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#8ec9ff] px-5 text-sm font-bold text-[#132744] transition hover:bg-[#b7ddff]">Express interest <ArrowRight size={16} /></button>
                <a href="#ambassador-role" className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/30 px-5 text-sm font-semibold text-white transition hover:bg-white/10">Explore the role</a>
              </div>
              <p className="mt-4 text-[11px] text-white/55">No fixed schedule is promised. Responsibilities and program details are discussed with applicants.</p>
            </div>
            <div className="relative mx-auto w-full max-w-[580px]">
              <div className="relative h-[280px] overflow-hidden rounded-2xl sm:h-[380px]">
                <img src={heroPhoto} alt="A student planning goals and learning at a desk" className="h-full w-full object-cover object-center" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#062f76]/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white sm:bottom-7 sm:left-7 sm:right-7">
                  <div><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#f8d77d]">Learn together</p><p className="mt-1 font-display text-xl font-semibold">Lead from where you are.</p></div>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/40 bg-white/15 backdrop-blur-sm"><GraduationCap size={21} /></span>
                </div>
              </div>
              <div className="absolute -bottom-5 right-3 flex items-center gap-3 rounded-xl border border-slate-100 bg-white px-4 py-3 text-slate-900 shadow-xl sm:right-6 sm:px-5">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#dde7f5] text-[#8a5a00]"><Sparkles size={18} /></span>
                <span><strong className="block text-xs">Make learning visible</strong><small className="mt-1 block text-[10px] text-slate-500">For your campus community</small></span>
              </div>
            </div>
          </div>
        </section>

        <section id="ambassador-role" className="mx-auto grid max-w-[1240px] gap-8 px-5 py-14 sm:px-9 lg:grid-cols-[.75fr_1.25fr] lg:gap-16 lg:px-12 lg:py-20">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#086de5]">The role</p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">A student voice for career-focused learning.</h2>
          </div>
          <div>
            <p className="text-sm leading-7 text-slate-600">As a Jenovate Campus Ambassador, you help connect your college community with practical learning and career development opportunities. You’ll share relevant updates, help students find the right information, and bring campus feedback back to Jenovate.</p>
            <p className="mt-4 text-sm leading-7 text-slate-600">It’s an opportunity to take initiative, collaborate with peers, and contribute to a culture where students keep learning beyond the classroom.</p>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-9 lg:px-12 lg:py-18">
            <div className="max-w-2xl"><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#086de5]">Your contribution</p><h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Make a meaningful campus impact.</h2><p className="mt-3 text-sm leading-6 text-slate-600">A flexible, student-led role built around sharing, connecting, and learning.</p></div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {responsibilities.map(({ icon: Icon, title, description }) => <article key={title} className="rounded-xl border border-slate-200 bg-[#fbfdff] p-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#eaeff5] text-[#1b375f]"><Icon size={19} /></span><h3 className="mt-5 font-display text-base font-semibold">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-600">{description}</p></article>)}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1240px] px-5 py-14 sm:px-9 lg:px-12 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
            <div><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#086de5]">What you can build</p><h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Leadership that grows with you.</h2><p className="mt-4 text-sm leading-6 text-slate-600">The role is designed to help you practice useful skills while making learning opportunities easier to find on campus.</p></div>
            <div className="grid gap-4 sm:grid-cols-3">
              {benefits.map(([number, title, description]) => <article key={number} className="rounded-xl border border-slate-200 bg-white p-5"><span className="text-xs font-bold text-[#086de5]">{number}</span><h3 className="mt-4 font-display text-lg font-semibold">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-600">{description}</p></article>)}
            </div>
          </div>
        </section>

        <section className="bg-[#eaedf2]">
          <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-9 lg:px-12 lg:py-18">
            <div className="mx-auto max-w-2xl text-center"><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#086de5]">Getting started</p><h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Your path to representing Jenovate.</h2></div>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {steps.map(([number, title, description]) => <article key={number} className="rounded-xl bg-white p-5 sm:p-6"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#062f76] text-xs font-bold text-white">{number}</span><h3 className="mt-5 font-display text-lg font-semibold">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-600">{description}</p></article>)}
            </div>
            <p className="mt-5 text-center text-[11px] text-slate-600">Submitting an enquiry is an expression of interest, not a guarantee of selection or program benefits.</p>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 sm:px-9 lg:grid-cols-[.7fr_1.3fr] lg:gap-16 lg:px-12 lg:py-20">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#086de5]">Good to know</p><h2 className="mt-3 font-display text-3xl font-semibold">Questions, answered.</h2><div className="mt-5 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4"><BookOpen size={18} className="mt-0.5 shrink-0 text-[#086de5]" /><p className="text-xs leading-5 text-slate-600">We’ll explain the current program expectations and terms before you decide whether to take part.</p></div></div>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {faqs.map(([question, answer]) => <details key={question} className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold"><span>{question}</span><ChevronDown size={16} className="shrink-0 text-slate-500 transition group-open:rotate-180" /></summary><p className="max-w-2xl pt-3 text-xs leading-6 text-slate-600">{answer}</p></details>)}
          </div>
        </section>

        <section className="bg-[#062f76] px-5 py-14 text-white sm:px-9 lg:py-16">
          <div className="mx-auto flex max-w-[1100px] flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#8ec9ff]">Jenovate Campus Ambassador</p><h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Ready to lead on your campus?</h2><p className="mt-3 max-w-xl text-sm leading-6 text-white/70">Tell us a little about yourself and your student community. Our team will follow up with the next steps.</p></div>
            <button type="button" onClick={openApplicationPrompt} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-md bg-[#8ec9ff] px-5 text-sm font-bold text-[#132744] transition hover:bg-[#b7ddff]">Express interest <ArrowRight size={16} /></button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default CampusAmbassadorPage;