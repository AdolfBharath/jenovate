import { useState } from "react";
import { Building2, MapPin, Phone, Send } from "lucide-react";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";
import WhatsAppIcon from "../components/WhatsAppIcon.jsx";
import { companyInfo, getWhatsAppUrl } from "../data/jenovateData.js";

function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", topic: "Courses & Launchpad", message: "" });
  const [status, setStatus] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const message = `Hi Jenovate team (${form.topic}),\nName: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\n\n${form.message}`;
    window.open(getWhatsAppUrl(message), "_blank", "noopener,noreferrer");
    setStatus("WhatsApp should open with your message ready to send to our team.");
  }

  const inputClass =
    "mt-1.5 min-h-11 w-full rounded-xl border border-[#d6e4f5] bg-white px-3.5 text-sm text-[#10254a] outline-none transition placeholder:text-slate-400 focus:border-[#086bd8] focus:ring-2 focus:ring-[#086bd8]/15";

  return (
    <div className="min-h-screen bg-[#f4f8ff] text-[#10254a]">
      <SiteNavbar />
      <main>
        <section className="bg-gradient-to-br from-[#0d2447] via-[#133568] to-[#1a4b8f] text-white">
          <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-9 lg:px-12 lg:py-20">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-200">Contact Us</p>
            <h1 className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">Get in touch with Jenovate.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
              Have questions about courses, Launchpad plans, Campus Ambassador, or partnerships? Reach out directly to our Bengaluru team.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1320px] gap-10 px-5 py-12 sm:px-9 lg:grid-cols-[0.85fr_1.15fr] lg:px-12 lg:py-16">
          <div className="space-y-5">
            <div className="rounded-2xl border border-[#dce6f4] bg-white p-6 shadow-sm">
              <div className="flex items-start gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#ebf3fd] text-[#086bd8]">
                  <Building2 size={20} />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-[#10254a]">Legal Entity</h2>
                  <p className="mt-1 text-sm text-[#54657d]">{companyInfo.legalEntity}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#dce6f4] bg-white p-6 shadow-sm">
              <div className="flex items-start gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#ebf3fd] text-[#086bd8]">
                  <MapPin size={20} />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-[#10254a]">Registered Office</h2>
                  <p className="mt-1 text-sm leading-6 text-[#54657d]">{companyInfo.address}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <a
                href={companyInfo.phoneHref}
                className="flex items-start gap-3.5 rounded-2xl border border-[#dce6f4] bg-white p-5 shadow-sm transition hover:border-[#086bd8]"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#ebf3fd] text-[#086bd8]">
                  <Phone size={18} />
                </span>
                <div>
                  <strong className="block text-sm font-bold text-[#10254a]">Phone</strong>
                  <span className="mt-0.5 block text-xs font-semibold text-[#086bd8]">{companyInfo.phoneDisplay}</span>
                </div>
              </a>

              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3.5 rounded-2xl border border-[#dce6f4] bg-white p-5 shadow-sm transition hover:border-[#086bd8]"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e9fbf0] text-[#16a34a]">
                  <WhatsAppIcon size={19} />
                </span>
                <div>
                  <strong className="block text-sm font-bold text-[#10254a]">WhatsApp</strong>
                  <span className="mt-0.5 block text-xs font-semibold text-[#086bd8]">Chat with Advisors</span>
                </div>
              </a>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="rounded-2xl border border-[#dce6f4] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-display text-2xl font-extrabold text-[#10254a]">Send us a message</h2>
            <p className="mt-1.5 text-xs text-[#596d86]">Submitting opens WhatsApp with your message prefilled for our support team.</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-bold text-[#364b68]">
                Full Name *
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter your name"
                  className={inputClass}
                />
              </label>
              <label className="text-xs font-bold text-[#364b68]">
                Email Address *
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </label>
              <label className="text-xs font-bold text-[#364b68]">
                Phone Number *
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 9XXXXXXXXX"
                  className={inputClass}
                />
              </label>
              <label className="text-xs font-bold text-[#364b68]">
                Topic
                <select
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  className={inputClass}
                >
                  <option>Courses &amp; Launchpad</option>
                  <option>Campus Ambassador</option>
                  <option>Mentorship</option>
                  <option>Payment &amp; Rescheduling</option>
                  <option>Other Inquiry</option>
                </select>
              </label>
              <label className="text-xs font-bold text-[#364b68] sm:col-span-2">
                Message *
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How can we help you?"
                  className={`${inputClass} resize-y py-3`}
                />
              </label>
            </div>

            <button
              type="submit"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#086bd8] px-6 text-xs font-bold text-white transition hover:bg-[#0557b5]"
            >
              Send via WhatsApp <Send size={14} />
            </button>

            {status && (
              <p role="status" className="mt-3 text-xs font-semibold text-[#086bd8]">
                {status}
              </p>
            )}
          </form>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default ContactPage;
