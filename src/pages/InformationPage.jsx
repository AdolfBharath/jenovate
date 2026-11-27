import { useState } from "react";
import { ArrowLeft, ArrowRight, BadgeHelp, ChevronDown, MapPin, MessageCircle, Phone, Send, ShieldCheck } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";
import { companyInfo, getWhatsAppUrl } from "../data/jenovateData.js";

const pageContent = {
  "privacy-policy": {
    title: "Privacy Policy",
    intro: `This Privacy Policy explains how ${companyInfo.legalEntity} ("Jenovate") collects, uses, shares, and protects your information.`,
    updated: "June 12, 2026",
    sections: [
      {
        heading: "1. Information Collected",
        paragraphs: [
          "We may collect contact information (such as your name, phone number, email address, and college or background details), learning and program participation data, payment reference records, and standard website usage information.",
        ],
      },
      {
        heading: "2. How We Use Information",
        paragraphs: [
          "Information is used to deliver courses and Launchpad programs, coordinate mentor sessions and project reviews, provide learner support, process enrollment records, and improve our learning experience.",
        ],
      },
      {
        heading: "3. Information Sharing",
        paragraphs: [
          "Jenovate does not sell your personal information. Relevant details may be shared with trusted service providers, mentors, and program teams strictly as needed to deliver your enrolled learning experience or comply with applicable law.",
        ],
      },
      {
        heading: "4. Data Protection",
        paragraphs: [
          "We maintain reasonable administrative and technical safeguards to protect learner data. Resume Builder drafts are stored locally in your browser storage and can be cleared anytime using the Reset Data control.",
        ],
      },
      {
        heading: "5. Your Rights",
        paragraphs: [
          `You may request access, correction, deletion, or opt out of non-essential communications by contacting our team via WhatsApp or phone at ${companyInfo.phoneDisplay}.`,
        ],
      },
      {
        heading: "6. Children's Privacy",
        paragraphs: [
          "Where learners are minors under applicable law, we encourage parent or guardian involvement when registering for programs or submitting contact details.",
        ],
      },
    ],
  },
  "terms-of-service": {
    title: "Terms and Conditions",
    intro: `These Terms and Conditions govern your access to and use of the Jenovate website and programs operated by ${companyInfo.legalEntity}.`,
    updated: "June 12, 2026",
    sections: [
      {
        heading: "1. Welcome & Acceptance",
        paragraphs: [
          "By accessing or using Jenovate, you agree to be bound by these Terms and Conditions and our published policies. If you do not agree, please discontinue use of the website.",
        ],
      },
      {
        heading: "2. Changes to Terms",
        paragraphs: [
          "We may update these terms as our programs, platform features, or legal obligations evolve. Continued use of the website following any update constitutes acceptance of the revised terms.",
        ],
      },
      {
        heading: "3. Use of Content & User License",
        paragraphs: [
          "All website text, branding, course curricula, project briefs, and learning materials are the intellectual property of Jenovate or used with permission. You are granted a limited, personal, non-commercial license for your own learning. Commercial redistribution or unauthorized sharing is prohibited.",
        ],
      },
      {
        heading: "4. Acceptable Use",
        paragraphs: [
          "You agree to use the website and learning sessions lawfully and respectfully, without attempting unauthorized access, disrupting platform services, or misrepresenting your identity.",
        ],
      },
      {
        heading: "5. Indemnity",
        paragraphs: [
          `You agree to indemnify and hold harmless ${companyInfo.legalEntity}, its mentors, and partners from claims arising out of your misuse of the platform or violation of these terms.`,
        ],
      },
      {
        heading: "6. Limitation of Liability",
        paragraphs: [
          "To the maximum extent permitted by law, Jenovate shall not be liable for indirect, incidental, or consequential damages resulting from your use of the website or educational programs. Learning participation does not guarantee specific employment or salary outcomes.",
        ],
      },
      {
        heading: "7. Disclaimer",
        paragraphs: [
          `The website and materials are provided on an "as-is" and "as-available" basis. For questions or official support, reach out to us at ${companyInfo.phoneDisplay} or visit our Bengaluru office: ${companyInfo.address}.`,
        ],
      },
    ],
  },
  "refund-policy": {
    title: "Payments, Refunds & Reschedule Policy",
    intro: "Please review our pricing, strict no-refund policy, and batch rescheduling rules carefully before completing any payment.",
    updated: "June 12, 2026",
    highlight: "Strict No-Refund Policy: All confirmed enrolments, admin/gateway fees, platform access, onboarding, downloaded resources, certificates, mentor time, and project support are strictly non-refundable once payment is completed and service starts.",
    sections: [
      {
        heading: "1. Pricing & Payments",
        paragraphs: [
          "Program and Launchpad prices are displayed on official Jenovate channels. Payments must be made only through official Jenovate payment channels and authorized links.",
        ],
      },
      {
        heading: "2. Refund of Courses & Strict No-Refund Policy",
        paragraphs: [
          "Once a payment is successfully completed and enrollment or onboarding begins, all fees—including administrative and payment gateway charges, course access, downloaded materials, certificates, mentor sessions, and project support—are strictly non-refundable. Refunds are not issued for change of mind, missed sessions, or discontinuation.",
        ],
      },
      {
        heading: "3. Rescheduling Policy",
        paragraphs: [
          "Requests to reschedule to another batch before your batch starts may be accommodated subject to seat availability. Requests after a batch has started are subject to mentor and batch capacity.",
        ],
      },
      {
        heading: "4. Alternative Resolution",
        paragraphs: [
          "Where a learner faces genuine scheduling constraints, our team may evaluate batch transfer or alternative learning support options at its discretion.",
        ],
      },
      {
        heading: "5. Dispute Procedure",
        paragraphs: [
          `If you believe a duplicate charge or unauthorized payment occurred, contact our team immediately at ${companyInfo.phoneDisplay} with your transaction reference so we can investigate the payment record.`,
        ],
      },
      {
        heading: "6. Learner Acknowledgement",
        paragraphs: [
          "By completing payment for any Jenovate course or Launchpad plan, you acknowledge that you have read, understood, and accepted this Payments, Refunds & Reschedule Policy.",
        ],
      },
    ],
  },
};

pageContent["terms-and-condition"] = pageContent["terms-of-service"];
pageContent["payment-and-refund-policy"] = pageContent["refund-policy"];

const faqs = [
  ["What makes Jenovate different from traditional learning platforms?", "Jenovate is built for Gen Z learners with outcome-driven tracks, live mentor guidance, hands-on portfolio projects, and structured career support."],
  ["Why choose Jenovate Launchpad?", "Launchpad bundles curated skill tracks (Basics, Pro, or Advanced) with real projects, mentor doubt-solving, certificates, and career readiness in one clear roadmap."],
  ["How does progress and mentor support work?", "You learn alongside experienced industry mentors who review your projects, guide your doubts, and help you build proof of your skills."],
  ["Are the programs affordable for students?", "Yes. Courses and Launchpad plans start from ₹5,999 ($72 USD), making mentor-led project learning accessible for students and early-career learners."],
  ["Can I get a refund after I pay?", "No. Under our Strict No-Refund Policy, all completed enrolments are final and non-refundable once payment is processed. Batch rescheduling is subject to availability."],
  ["Where is my resume draft saved?", "Resume Builder drafts are saved locally in your browser storage on the device you are using and can be exported anytime."],
];

function SupportPage() {
  const [form, setForm] = useState({ name: "", email: "", reason: "General Inquiry", message: "" });
  const [status, setStatus] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const message = `Hi Jenovate Support (${form.reason}),\nName: ${form.name}\nEmail: ${form.email}\n\n${form.message}`;
    window.open(getWhatsAppUrl(message), "_blank", "noopener,noreferrer");
    setStatus("WhatsApp should open with your support message ready to send.");
  }

  const fieldClass = "mt-1.5 min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-800 focus:ring-2 focus:ring-blue-800/10";

  return (
    <div className="min-h-screen bg-[#eef5ff] text-slate-900">
      <SiteNavbar />
      <main>
        <section className="bg-[#122d51] text-white">
          <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-9 lg:px-16 lg:py-20">
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-sky-200">We’re here to help</p>
            <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Support</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75">Talk with our team about courses, Launchpad plans, rescheduling, or general questions.</p>
          </div>
        </section>
        <section className="mx-auto grid max-w-[1200px] gap-10 px-5 py-12 sm:px-9 lg:grid-cols-[.75fr_1.25fr] lg:px-16 lg:py-16">
          <div className="space-y-6">
            <a href={getWhatsAppUrl()} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 border-b border-slate-200 pb-5 text-slate-800 hover:text-blue-900">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-blue-100 text-blue-900"><MessageCircle size={17} /></span>
              <span><strong className="block text-sm">WhatsApp Support</strong><small className="mt-1 block text-xs text-slate-600">{companyInfo.phoneDisplay}</small></span>
            </a>
            <a href={companyInfo.phoneHref} className="flex items-start gap-3 border-b border-slate-200 pb-5 text-slate-800 hover:text-blue-900">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-blue-100 text-blue-900"><Phone size={17} /></span>
              <span><strong className="block text-sm">Phone</strong><small className="mt-1 block text-xs text-slate-600">{companyInfo.phoneDisplay}</small></span>
            </a>
            <div className="flex items-start gap-3 text-slate-800">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-blue-100 text-blue-900"><MapPin size={17} /></span>
              <span><strong className="block text-sm">Registered Office</strong><small className="mt-1 block text-xs leading-5 text-slate-600">{companyInfo.legalEntity}<br />{companyInfo.address}</small></span>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="rounded-lg border border-slate-200 bg-white p-5 sm:p-8">
            <h2 className="font-display text-2xl font-semibold">Send a message</h2>
            <p className="mt-2 text-xs leading-5 text-slate-600">Submitting opens WhatsApp with your support request ready to send.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-700">Full name *<input name="name" required autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={fieldClass} /></label>
              <label className="text-xs font-semibold text-slate-700">Email id *<input name="email" required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={fieldClass} /></label>
              <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Reason<select name="reason" value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} className={fieldClass}><option>General Inquiry</option><option>Course Support</option><option>Launchpad Plans</option><option>Partnership</option></select></label>
              <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Message *<textarea name="message" required rows={5} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} className={`${fieldClass} resize-y py-3`} /></label>
            </div>
            <button type="submit" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md bg-blue-800 px-5 text-xs font-bold text-white hover:bg-blue-900">Send message <Send size={14} /></button>
            {status && <p role="status" className="mt-3 text-xs text-blue-900">{status}</p>}
          </form>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function FaqPage() {
  return (
    <div className="min-h-screen bg-[#eef5ff] text-slate-900">
      <SiteNavbar />
      <main>
        <section className="bg-[#122d51] text-white">
          <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-9 lg:px-16 lg:py-20">
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-sky-200">Answers and guidance</p>
            <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Questions? We&apos;ve Got You.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75">Quick answers about Jenovate courses, Launchpad plans, mentor support, and policies.</p>
          </div>
        </section>
        <section className="mx-auto grid max-w-[1200px] gap-10 px-5 py-12 sm:px-9 lg:grid-cols-[.65fr_1.35fr] lg:px-16 lg:py-16">
          <aside>
            <BadgeHelp size={25} className="text-blue-800" />
            <h2 className="mt-4 font-display text-2xl font-semibold">Need another answer?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Our team can help point you in the right direction.</p>
            <Link to="/contact" className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-blue-900">Contact us <ArrowRight size={14} /></Link>
          </aside>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {faqs.map(([question, answer]) => (
              <details key={question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900">
                  <span>{question}</span>
                  <ChevronDown size={16} className="shrink-0 text-slate-500 transition group-open:rotate-180" />
                </summary>
                <p className="max-w-2xl pt-3 text-xs leading-6 text-slate-600">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function LegalDocument({ content, slug }) {
  return (
    <div className="min-h-screen bg-[#eef5ff] text-slate-900">
      <SiteNavbar />
      <main>
        <section className="bg-[#122d51] text-white">
          <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-9 lg:px-16 lg:py-16">
            <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-white/70 hover:text-white"><ArrowLeft size={14} /> Home</Link>
            <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.17em] text-sky-200">Policies / {companyInfo.legalEntity}</p>
            <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">{content.title}</h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-white/75">{content.intro}</p>
          </div>
        </section>
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-10 sm:px-9 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-16 lg:px-16 lg:py-14">
          <article className="max-w-3xl">
            {content.highlight && (
              <div className="mb-8 flex gap-3 rounded-md border border-rose-200 bg-rose-50 p-4 text-rose-950">
                <ShieldCheck size={18} className="mt-0.5 shrink-0" />
                <p className="text-sm font-semibold leading-6">{content.highlight}</p>
              </div>
            )}
            {content.sections.map((section) => (
              <section key={section.heading} className="border-b border-slate-200 py-6 first:pt-0 last:border-0">
                <h2 className="font-display text-xl font-semibold">{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-3 text-sm leading-7 text-slate-600">{paragraph}</p>
                ))}
              </section>
            ))}
            <p className="mt-8 text-[10px] text-slate-500">Last updated: {content.updated}</p>
          </article>
          <aside className="self-start border-t border-slate-300 pt-5 lg:sticky lg:top-24">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-blue-800">Related pages</p>
            <nav className="mt-4 grid gap-3 text-xs font-semibold text-slate-700">
              {[
                ["Privacy Policy", "/privacy-policy"],
                ["Terms of Service", "/terms-of-service"],
                ["Refund Policy", "/refund-policy"],
                ["Support", "/support"],
                ["FAQ", "/faq"],
              ]
                .filter(([, path]) => path !== `/${slug}`)
                .map(([label, path]) => (
                  <Link key={path} to={path} className="flex items-center justify-between gap-3 hover:text-blue-900">
                    {label}
                    <ArrowRight size={13} />
                  </Link>
                ))}
            </nav>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 border-t border-slate-200 pt-5 text-xs font-semibold text-blue-900"
            >
              <MessageCircle size={14} /> {companyInfo.phoneDisplay}
            </a>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function InformationPage() {
  const slug = useLocation().pathname.slice(1);
  if (slug === "support") return <SupportPage />;
  if (slug === "faq") return <FaqPage />;
  const content = pageContent[slug] || pageContent["terms-of-service"];
  return <LegalDocument content={content} slug={slug} />;
}

export default InformationPage;
