import { useState } from "react";
import { ArrowRight, ArrowUpRight, Award, BookOpenCheck, Compass, Mail, Send, Sparkles, Target, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";

const heroImage = "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=2000&q=88";

const stats = [
  ["35,000+", "Fresh graduates"],
  ["100+", "Brand partners"],
  ["10+", "Years of experience"],
  ["15,000+", "Happy learners"],
];

const principles = [
  [BookOpenCheck, "Visionary education", "We bring current technology and practical experience into learning paths shaped for the work ahead."],
  [UsersRound, "Expert-led learning", "Industry practitioners and experienced mentors share the context behind the concepts."],
  [Compass, "Personalized growth", "Flexible learning journeys make room for different goals, starting points, and ambitions."],
  [Target, "Career empowerment", "We connect learning with projects, confidence, and the next opportunity learners want to pursue."],
];

const values = [
  ["01", "Inclusivity", "Education for everyone, everywhere."],
  ["02", "Innovation", "Constantly evolving how we teach and learn."],
  ["03", "Curiosity", "Fueling the desire to keep exploring."],
  ["04", "Impact", "Helping turn learning into career momentum."],
];

const journey = [
  ["Our story", "A shared beginning", "Our journey began with educators and technology enthusiasts asking how learning could feel closer to the real work people want to do. That idea grew into practical programs shaped around doing, reflecting, and trying again."],
  ["Team and culture", "People who make room", "Educators, industry practitioners, and curious builders work together with an open, collaborative mindset. We value useful feedback, thoughtful mentorship, and progress that learners can see."],
  ["Milestones", "Progress worth sharing", "Every new learning path, mentor, and learner success story is a marker of progress. We keep improving the experience by listening to the people who learn and teach with us."],
  ["Our impact", "Learning beyond a classroom", "Our goal is to help people become more confident applying what they know. Projects and guided practice make learning tangible and give learners a stronger story to share."],
  ["Future vision", "Always learning forward", "We continue to explore better teaching methods and useful technologies, keeping human guidance and practical learning at the center."],
];

const testimonials = [
  ["Mansi", "Web Development", "Jenovate has been a game-changer for my career. The mentorship and guidance helped me shape my skills and feel ready for industry work."],
  ["Harshit Singh", "Cyber Security", "The mentorship exceeded my expectations. The focus on helping students become industry-ready really stood out."],
  ["Rahul Kumar", "Artificial Intelligence", "I’m grateful for the support and the experience. The guidance helped me feel more confident about my next steps."],
  ["Suraj Sharma", "Data Science", "The mentorship and practical learning made a real difference. I’m thankful for the support along the way."],
  ["Rohit", "VLSI", "The guidance I received was valuable and thoughtful. It helped me keep moving forward with confidence."],
  ["Harendra", "Sales & Marketing", "The team’s commitment to helping students grow came through in every part of the program."],
  ["Yash", "Cloud Computing", "The mentorship was a cornerstone of my career growth. I felt supported as I built new skills."],
  ["Apurv", "Python", "Thank you for the encouragement and guidance. It helped make my learning journey more focused."],
  ["Yashpal", "Digital Marketing", "The mentoring helped me connect what I was learning with the kind of work I want to do."],
];

const inputClass = "mt-1.5 min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-800 focus:ring-2 focus:ring-blue-800/10";

function AboutPage() {
  const [form, setForm] = useState({ name: "", email: "", reason: "General Inquiry", message: "" });
  const [formMessage, setFormMessage] = useState("");

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const subject = encodeURIComponent(`${form.reason} | About Jenovate`);
    const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\nReason: ${form.reason}\n\n${form.message}`);
    window.location.href = `mailto:info@uncapacademy.com?subject=${subject}&body=${body}`;
    setFormMessage("Your email app should open with your message ready to send.");
  }

  return (
    <div className="min-h-screen bg-[#eef5ff] text-slate-900">
      <SiteNavbar />
      <main>
        <section className="relative isolate flex min-h-[480px] items-end overflow-hidden bg-[#132b4c] text-white sm:min-h-[560px] lg:min-h-[620px]">
          <img src={heroImage} alt="Learners sharing ideas in a classroom" className="absolute inset-0 z-0 h-full w-full object-cover object-center" />
          <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#102542]/90 via-[#102542]/65 to-[#102542]/15" />
          <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 pb-12 pt-24 sm:px-9 sm:pb-16 lg:px-16 lg:pb-20">
            <p className="mb-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-sky-200"><span className="h-px w-7 bg-lime-300" />About Jenovate</p>
            <h1 className="max-w-4xl font-display text-4xl font-semibold leading-[1.04] sm:text-6xl lg:text-[76px]">Reshaping the future<br />of education.</h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">Welcome to Jenovate, where learning meets innovation. We help people build industry-aligned skills through practical experience, mentorship, and room to grow.</p>
            <a href="#our-story" className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-md bg-lime-300 px-4 text-xs font-bold text-slate-950 transition hover:bg-lime-200">Our story <ArrowRight size={15} /></a>
          </div>
        </section>

        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-5 gap-y-7 px-5 py-8 sm:grid-cols-4 sm:px-9 lg:px-16 lg:py-10">
            {stats.map(([value, label]) => <div key={label} className="border-l-2 border-blue-800 pl-3"><strong className="font-display text-2xl font-semibold text-slate-950 sm:text-3xl">{value}</strong><span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.11em] text-slate-500">{label}</span></div>)}
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-5 py-14 sm:px-9 lg:px-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[.78fr_1.22fr] lg:gap-16">
            <div><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-blue-800">Learning that moves with you</p><h2 className="mt-3 max-w-md font-display text-3xl font-semibold leading-tight sm:text-4xl">Education should open doors, not stop at the classroom.</h2></div>
            <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {principles.map(([Icon, title, copy]) => <article key={title} className="border-t border-slate-300 pt-4"><Icon size={20} className="text-blue-800" /><h3 className="mt-4 font-display text-lg font-semibold">{title}</h3><p className="mt-2 text-xs leading-6 text-slate-600">{copy}</p></article>)}
            </div>
          </div>
        </section>

        <section className="bg-[#e8eee6]">
          <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 sm:px-9 lg:grid-cols-[.85fr_1.15fr] lg:gap-16 lg:px-16 lg:py-20">
            <div><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-blue-900">Mission and values</p><h2 className="mt-3 max-w-lg font-display text-3xl font-semibold leading-tight sm:text-4xl">Make learning a lifelong practice.</h2><p className="mt-5 text-sm leading-7 text-slate-700">At Jenovate, we believe learning extends far beyond a classroom. We’re building an ecosystem rooted in curiosity, innovation, and hands-on experience, where people can keep growing through every stage of their careers.</p><p className="mt-4 text-sm leading-7 text-slate-700">Inclusivity, adaptability, and a commitment to continuous growth guide how we work. We want learning to feel engaging, diverse, and ready to evolve with the world around us.</p></div>
            <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {values.map(([number, title, copy]) => <article key={title} className="flex gap-4 border-t border-blue-900/20 py-5"><span className="font-display text-xs font-bold text-blue-900">{number}</span><div><h3 className="font-display text-lg font-semibold">{title}</h3><p className="mt-1 text-xs leading-5 text-slate-600">{copy}</p></div></article>)}
            </div>
          </div>
        </section>

        <section id="our-story" className="mx-auto max-w-[1440px] px-5 py-14 sm:px-9 lg:px-16 lg:py-20">
          <div className="max-w-2xl"><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-blue-800">Embarking on excellence</p><h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Our evolutionary journey.</h2><p className="mt-3 text-sm leading-6 text-slate-600">The work is ongoing: learn from people, improve the experience, and keep making practical education more accessible.</p></div>
          <div className="mt-9 grid gap-x-9 sm:grid-cols-2 lg:grid-cols-3">
            {journey.map(([eyebrow, title, copy], index) => <article key={eyebrow} className={`relative border-t border-slate-300 py-5 ${index === 4 ? "sm:col-span-2 lg:col-span-1" : ""}`}><span className="text-[9px] font-bold uppercase tracking-[0.15em] text-blue-800">{eyebrow}</span><h3 className="mt-2 font-display text-xl font-semibold">{title}</h3><p className="mt-3 text-xs leading-6 text-slate-600">{copy}</p></article>)}
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-9 lg:px-16 lg:py-20">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-blue-800">Learner voices</p><h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">They tried it. They loved it.</h2></div><p className="max-w-md text-xs leading-5 text-slate-600">A few words from learners about the guidance and practical experience they found along the way.</p></div>
            <div className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map(([name, course, quote], index) => <figure key={`${name}-${course}`} className="flex min-h-[205px] flex-col border-t border-slate-200 py-5"><div className="flex items-center gap-1 text-amber-600" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, star) => <span key={star} aria-hidden="true">★</span>)}</div><blockquote className="mt-3 flex-1 text-xs leading-6 text-slate-700">“{quote}”</blockquote><figcaption className="mt-4 flex items-center gap-3"><span className={`grid h-9 w-9 place-items-center rounded-full text-[10px] font-bold ${index % 3 === 0 ? "bg-[#d5e4f6] text-blue-900" : index % 3 === 1 ? "bg-[#d8e3f2] text-amber-900" : "bg-[#e3e9ef] text-sky-900"}`}>{name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><span><strong className="block text-xs text-slate-900">{name}</strong><small className="mt-0.5 block text-[10px] text-slate-500">{course}</small></span></figcaption></figure>)}
            </div>
          </div>
        </section>

        <section id="contact" className="bg-[#122d51] text-white">
          <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 sm:px-9 lg:grid-cols-[.8fr_1.2fr] lg:gap-16 lg:px-16 lg:py-20">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-sky-200">Contact Jenovate</p><h2 className="mt-3 max-w-md font-display text-3xl font-semibold leading-tight sm:text-4xl">Chat with our friendly team.</h2><p className="mt-4 max-w-md text-sm leading-6 text-white/70">We’d love to hear from you. Fill out the form or reach out directly and our team will be happy to help.</p>
              <div className="mt-8 space-y-6">
                <a href="mailto:info@uncapacademy.com" className="flex items-start gap-3 text-white/85 hover:text-sky-200"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-white/10"><Mail size={16} /></span><span><strong className="block text-xs text-white">Email</strong><small className="mt-1 block text-xs">Our friendly team is here to help.<br />info@uncapacademy.com</small></span><ArrowUpRight size={14} className="ml-auto mt-1" /></a>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="rounded-lg bg-[#eef5ff] p-5 text-slate-900 sm:p-8">
              <h3 className="font-display text-xl font-semibold">Send us a message.</h3><p className="mt-1 text-xs text-slate-600">We’ll open a new email with your details ready to send.</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-700">Full name *<input name="name" required autoComplete="name" value={form.name} onChange={handleChange} placeholder="Your name" className={inputClass} /></label>
                <label className="text-xs font-semibold text-slate-700">Email id *<input name="email" required type="email" autoComplete="email" value={form.email} onChange={handleChange} placeholder="you@example.com" className={inputClass} /></label>
                <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Reason<select name="reason" value={form.reason} onChange={handleChange} className={inputClass}><option>General Inquiry</option><option>Course Support</option><option>Partnership</option><option>Careers</option></select></label>
                <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Message *<textarea name="message" required rows={5} value={form.message} onChange={handleChange} placeholder="How can we help?" className={`${inputClass} resize-y py-3`} /></label>
              </div>
              <button type="submit" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md bg-blue-800 px-5 text-xs font-bold text-white transition hover:bg-blue-900">Send a message <Send size={14} /></button>
              {formMessage && <p role="status" className="mt-3 text-xs text-blue-900">{formMessage}</p>}
            </form>
          </div>
        </section>

        <section className="mx-auto flex max-w-[1440px] flex-col justify-between gap-5 px-5 py-10 sm:flex-row sm:items-center sm:px-9 lg:px-16">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-md bg-blue-100 text-blue-900"><Sparkles size={18} /></span><div><h2 className="font-display text-lg font-semibold">Make room for your next step.</h2><p className="mt-1 text-xs text-slate-600">Explore a practical learning path and start building.</p></div></div>
          <Link to="/courses" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#086bd8] px-4 text-xs font-bold text-white hover:bg-[#0557b5]">Explore programs <ArrowRight size={14} /></Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default AboutPage;
