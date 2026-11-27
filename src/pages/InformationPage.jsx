import { useState } from "react";
import { ArrowLeft, ArrowRight, BadgeHelp, ChevronDown, Clock3, Mail, Send, ShieldCheck } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";

const supportEmail = "info@uncapacademy.com";

const pageContent = {
  "privacy-policy": {
    title: "Privacy Policy",
    intro: "This policy explains what information is handled when you use Jenovate and the choices available to you.",
    updated: "September 27, 2026",
    sections: [
      { heading: "Information you provide", paragraphs: ["If you contact us, the details and message you include are used to respond to your request. Contact forms on this site open a prefilled email in your email application; the site does not submit that message to a server." ] },
      { heading: "Resume Builder information", paragraphs: ["Resume drafts are saved in local storage on the device and browser you use. Lead-form details needed to prefill a draft are held in that browser session. The resume builder does not send this information to Jenovate servers. Clearing browser storage or using another device may remove or hide a draft."] },
      { heading: "Technical information", paragraphs: ["Your browser may request website assets such as fonts and images from third-party providers. Those providers may receive standard connection information as part of serving the requested asset; their own privacy terms apply."] },
      { heading: "How we use information", paragraphs: ["Information you email to us is used to respond, provide requested support, and follow up on the inquiry. We do not sell personal information submitted through the contact experience."] },
      { heading: "Your choices and questions", paragraphs: [`You can choose what information to include in a message and can remove locally saved resume data using the builder’s Reset Data control. For privacy questions or a request concerning information you emailed us, contact ${supportEmail}.`] },
    ],
  },
  "terms-and-condition": {
    title: "Terms and Condition",
    intro: "These terms cover your access to and use of the Jenovate website and learning information.",
    updated: "September 27, 2026",
    sections: [
      { heading: "Using this website", paragraphs: ["You may use this site for lawful personal, educational, and informational purposes. Do not interfere with site operation, attempt unauthorized access, or use the site to distribute harmful or unlawful material."] },
      { heading: "Programs and learning information", paragraphs: ["Course descriptions, durations, prices, availability, and learning outcomes are presented for general information and may change. Please confirm current details with our team before making a purchase. Learning participation does not guarantee a job, internship, placement, salary, or specific outcome."] },
      { heading: "Payments", paragraphs: ["Prices and payment terms will be shown before a transaction is completed. A payment is treated as complete when it has been successfully processed. Completed payments are non-refundable, subject to applicable law and the Payment and Refund Policy."] },
      { heading: "Website materials", paragraphs: ["Website text, branding, design, and learning materials are owned by Jenovate or used with permission. You may not reproduce or commercially distribute protected materials without prior permission."] },
      { heading: "Third-party services", paragraphs: ["Links or assets provided by third parties are governed by those providers’ terms and privacy policies. Jenovate is not responsible for third-party sites or services outside its control."] },
      { heading: "Updates and contact", paragraphs: [`We may update these terms as the website and services change. Continued use after an update means you accept the revised terms. Questions can be sent to ${supportEmail}.`] },
    ],
  },
  "payment-and-refund-policy": {
    title: "Payment and Refund Policy",
    intro: "Please review the payment terms before placing an order. Once a payment is successfully processed, it cannot be refunded.",
    updated: "September 27, 2026",
    highlight: "All completed payments are final and non-refundable. We do not offer refunds, partial refunds, or payment reversals because you change your mind, do not use a service, or stop participating after purchase.",
    sections: [
      { heading: "Before you pay", paragraphs: ["Review the selected course or plan, its price, and any applicable terms before confirming payment. If you have questions about what is included, contact us before purchasing at info@uncapacademy.com."] },
      { heading: "After payment", paragraphs: ["Once the payment has been successfully processed, the purchase is final. There is no refund option for completed purchases, including unused access, missed sessions, a change of mind, or a decision to discontinue a course or service."] },
      { heading: "Payment processing issues", paragraphs: ["If you believe you were charged more than once for the same order or a transaction was made without your authorization, contact info@uncapacademy.com with the transaction reference and relevant details so we can investigate the payment record. This review is not a general refund option."] },
      { heading: "Applicable law", paragraphs: ["Nothing in this policy removes a right that cannot legally be excluded under applicable law. Where a mandatory legal requirement conflicts with this policy, that requirement will apply to the extent of the conflict."] },
      { heading: "Need help before purchasing?", paragraphs: ["Please contact our team before paying if you need clarification about a course, plan, or payment."] },
    ],
  },
};

const faqs = [
  ["How do I find a course or learning path?", "Explore the Programs catalog or browse Career Packs to compare learning paths. If you are unsure where to begin, email our team with your goals."],
  ["Are courses suitable for beginners?", "Course levels vary. Review the level and prerequisites shown with the course, and contact support if you want help choosing a starting point."],
  ["Do courses guarantee a job or placement?", "No. Learning and career support can help you prepare, but employment, internship, salary, or placement outcomes are not guaranteed."],
  ["How can I contact support?", `Email ${supportEmail}, or use the Support page to send our team a message.`],
  ["Can I get a refund after I pay?", "No. Successfully processed payments are final and non-refundable. Please review the course and price before paying, and read the Payment and Refund Policy."],
  ["Where is my resume draft saved?", "Resume Builder drafts are saved in the local browser storage on the device you are using. They are not synced between devices and may be removed if browser storage is cleared."],
  ["How can I update or delete information I emailed?", `Contact ${supportEmail} from the same email address and describe your request. Please avoid sending sensitive identity or payment credentials by email.`],
];

function SupportPage() {
  const [form, setForm] = useState({ name: "", email: "", reason: "General Inquiry", message: "" });
  const [status, setStatus] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const subject = encodeURIComponent(`${form.reason} | Jenovate Support`);
    const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\nReason: ${form.reason}\n\n${form.message}`);
    window.location.href = `mailto:${supportEmail}?subject=${subject}&body=${body}`;
    setStatus("Your email app should open with your message ready to send.");
  }

  const fieldClass = "mt-1.5 min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-800 focus:ring-2 focus:ring-blue-800/10";

  return (
    <div className="min-h-screen bg-[#eef5ff] text-slate-900">
      <SiteNavbar />
      <main>
        <section className="bg-[#122d51] text-white"><div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-9 lg:px-16 lg:py-20"><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-sky-200">We’re here to help</p><h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Support</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-white/75">Talk with our team about courses, partnerships, or general questions.</p></div></section>
        <section className="mx-auto grid max-w-[1200px] gap-10 px-5 py-12 sm:px-9 lg:grid-cols-[.7fr_1.3fr] lg:px-16 lg:py-16">
          <div className="space-y-6">
            <a href={`mailto:${supportEmail}`} className="flex items-start gap-3 border-b border-slate-200 pb-5 text-slate-800 hover:text-blue-900"><span className="grid h-10 w-10 place-items-center rounded-md bg-blue-100 text-blue-900"><Mail size={17} /></span><span><strong className="block text-sm">Email</strong><small className="mt-1 block text-xs text-slate-600">{supportEmail}</small></span></a>
          </div>
          <form onSubmit={handleSubmit} className="rounded-lg border border-slate-200 bg-white p-5 sm:p-8"><h2 className="font-display text-2xl font-semibold">Send a message</h2><p className="mt-2 text-xs leading-5 text-slate-600">Submitting opens your email application with the message addressed to our team.</p><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-xs font-semibold text-slate-700">Full name *<input name="name" required autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={fieldClass} /></label><label className="text-xs font-semibold text-slate-700">Email id *<input name="email" required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={fieldClass} /></label><label className="text-xs font-semibold text-slate-700 sm:col-span-2">Reason<select name="reason" value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} className={fieldClass}><option>General Inquiry</option><option>Course Support</option><option>Partnership</option><option>Careers</option></select></label><label className="text-xs font-semibold text-slate-700 sm:col-span-2">Message *<textarea name="message" required rows={5} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} className={`${fieldClass} resize-y py-3`} /></label></div><button type="submit" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md bg-blue-800 px-5 text-xs font-bold text-white hover:bg-blue-900">Send message <Send size={14} /></button>{status && <p role="status" className="mt-3 text-xs text-blue-900">{status}</p>}</form>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function FaqPage() {
  return (
    <div className="min-h-screen bg-[#eef5ff] text-slate-900"><SiteNavbar /><main><section className="bg-[#122d51] text-white"><div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-9 lg:px-16 lg:py-20"><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-sky-200">Answers and guidance</p><h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Frequently asked questions</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-white/75">Quick answers about learning paths, support, payments, and the resume builder.</p></div></section><section className="mx-auto grid max-w-[1200px] gap-10 px-5 py-12 sm:px-9 lg:grid-cols-[.65fr_1.35fr] lg:px-16 lg:py-16"><aside><BadgeHelp size={25} className="text-blue-800" /><h2 className="mt-4 font-display text-2xl font-semibold">Need another answer?</h2><p className="mt-2 text-sm leading-6 text-slate-600">Our team can help point you in the right direction.</p><Link to="/support" className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-blue-900">Contact support <ArrowRight size={14} /></Link></aside><div className="divide-y divide-slate-200 border-y border-slate-200">{faqs.map(([question, answer]) => <details key={question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900"><span>{question}</span><ChevronDown size={16} className="shrink-0 text-slate-500 transition group-open:rotate-180" /></summary><p className="max-w-2xl pt-3 text-xs leading-6 text-slate-600">{answer}</p></details>)}</div></section></main><SiteFooter /></div>
  );
}

function LegalDocument({ content, slug }) {
  return (
    <div className="min-h-screen bg-[#eef5ff] text-slate-900"><SiteNavbar /><main><section className="bg-[#122d51] text-white"><div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-9 lg:px-16 lg:py-16"><Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-white/70 hover:text-white"><ArrowLeft size={14} /> Home</Link><p className="mt-8 text-[10px] font-bold uppercase tracking-[0.17em] text-sky-200">Legals / Jenovate</p><h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">{content.title}</h1><p className="mt-4 max-w-3xl text-sm leading-7 text-white/75">{content.intro}</p></div></section><div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-10 sm:px-9 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-16 lg:px-16 lg:py-14"><article className="max-w-3xl">{content.highlight && <div className="mb-8 flex gap-3 rounded-md border border-rose-200 bg-rose-50 p-4 text-rose-950"><ShieldCheck size={18} className="mt-0.5 shrink-0" /><p className="text-sm font-semibold leading-6">{content.highlight}</p></div>}{content.sections.map((section) => <section key={section.heading} className="border-b border-slate-200 py-6 first:pt-0 last:border-0"><h2 className="font-display text-xl font-semibold">{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph} className="mt-3 text-sm leading-7 text-slate-600">{paragraph}</p>)}{section.bullets && <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600">{section.bullets.map((item) => <li key={item}>{item}</li>)}</ul>}</section>)}<p className="mt-8 text-[10px] text-slate-500">Last updated: {content.updated}</p></article><aside className="self-start border-t border-slate-300 pt-5 lg:sticky lg:top-24"><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-blue-800">Related pages</p><nav className="mt-4 grid gap-3 text-xs font-semibold text-slate-700">{[["Privacy Policy", "/privacy-policy"], ["Terms and Condition", "/terms-and-condition"], ["Support", "/support"], ["FAQ", "/faq"], ["Payment and Refund Policy", "/payment-and-refund-policy"]].filter(([, path]) => path !== `/${slug}`).map(([label, path]) => <Link key={path} to={path} className="flex items-center justify-between gap-3 hover:text-blue-900">{label}<ArrowRight size={13} /></Link>)}</nav><a href={`mailto:${supportEmail}`} className="mt-7 inline-flex items-center gap-2 border-t border-slate-200 pt-5 text-xs font-semibold text-blue-900"><Mail size={14} />{supportEmail}</a></aside></div></main><SiteFooter /></div>
  );
}

function InformationPage() {
  const slug = useLocation().pathname.slice(1);
  if (slug === "support") return <SupportPage />;
  if (slug === "faq") return <FaqPage />;
  const content = pageContent[slug] || pageContent["terms-and-condition"];
  return <LegalDocument content={content} slug={slug} />;
}

export default InformationPage;
