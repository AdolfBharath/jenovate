import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Mail, PhoneCall, Sparkles, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import JenovateLogo from "./JenovateLogo.jsx";
import OptimizedImage from "./OptimizedImage.jsx";
import { realisticScenePhotos } from "../data/realisticPhotos.js";
const callbackBannerImage = realisticScenePhotos.guidedMentorshipSession;
import { companyInfo, getWhatsAppUrl } from "../data/jenovateData.js";
import "./LeadCapturePrompt.css";

const promptDelay = 30000;
const promptSeenKey = "uncap_lead_prompt_seen";

function LeadCapturePrompt() {
  const { pathname } = useLocation();
  const closeButtonRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [source, setSource] = useState("Homepage hero");
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", interest: "" });

  useEffect(() => {
    if (pathname !== "/") return undefined;
    if (window.localStorage.getItem(promptSeenKey)) return undefined;

    let timeoutId;
    function openPromptWhenVisible() {
      if (document.visibilityState !== "visible") {
        timeoutId = window.setTimeout(openPromptWhenVisible, promptDelay);
        return;
      }

      window.localStorage.setItem(promptSeenKey, "1");
      setSource("Homepage");
      setIsOpen(true);
    }

    timeoutId = window.setTimeout(openPromptWhenVisible, promptDelay);
    return () => window.clearTimeout(timeoutId);
  }, [pathname]);

  useEffect(() => {
    function handleOpenPrompt(event) {
      window.localStorage.setItem(promptSeenKey, "1");
      setSource(event.detail?.source || "Website");
      setForm({ name: "", email: "", phone: "", interest: event.detail?.interest || "" });
      setSubmitted(false);
      setIsOpen(true);
    }

    window.addEventListener("uncap:open-lead-prompt", handleOpenPrompt);
    return () => window.removeEventListener("uncap:open-lead-prompt", handleOpenPrompt);
  }, []);

  function dismissPrompt() {
    window.localStorage.setItem(promptSeenKey, "1");
    setIsOpen(false);
  }

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") dismissPrompt();
    }

    closeButtonRef.current?.focus();
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleSubmit(event) {
    event.preventDefault();

    const message = `Hi Jenovate team, I'd like a callback.\nName: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\nInterest: ${form.interest || source}`;
    window.open(getWhatsAppUrl(message), "_blank", "noopener,noreferrer");
    setSubmitted(true);
  }

  const fieldClass = "lead-capture-field";

  return (
    <>
      {!isOpen && (
        <aside className="uncap-callback-bar" aria-label="Request a callback from Jenovate">
          <span className="uncap-callback-message"><span className="uncap-callback-icon" aria-hidden="true"><PhoneCall size={18} strokeWidth={1.8} /></span>Need help choosing a program?</span>
          <button
            type="button"
            className="uncap-callback-trigger" aria-haspopup="dialog"
            onClick={() => {
              setSource("Callback request");
              setForm({ name: "", email: "", phone: "", interest: "" });
              setSubmitted(false);
              setIsOpen(true);
            }}
          >
            Request a callback <ArrowRight size={15} />
          </button>
        </aside>
      )}

      {isOpen && (
        <div
          className="uncap-lead-overlay"
          onMouseDown={(event) => { if (event.target === event.currentTarget) dismissPrompt(); }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="lead-prompt-title" className="uncap-lead-dialog">
            <div className="uncap-lead-banner">
              <OptimizedImage
                className="uncap-lead-banner-image"
                src={callbackBannerImage}
                alt="A learner studying at a laptop in a bright workspace"
                width={220}
                height={160}
                priority
              />
              <div className="uncap-lead-banner-image-shade" aria-hidden="true" />
              <div className="uncap-lead-banner-orbit" aria-hidden="true"><span /><i /></div>
              <div className="uncap-lead-banner-brand">
                <JenovateLogo variant="badge" style={{ height: "26px" }} />
              </div>
              <div className="uncap-lead-banner-copy">
                <p><Sparkles size={13} /> A QUICK INTRODUCTION</p>
                <h3>Let’s find a path<br />that fits you.</h3>
                <span>Share a few details. Our team can help with programs and next steps.</span>
              </div>
              <button ref={closeButtonRef} type="button" onClick={dismissPrompt} className="uncap-lead-close" aria-label="Close enquiry form"><X size={18} /></button>
            </div>

            <div className="uncap-lead-content">
              <div className="uncap-lead-heading">
                <div>
                  <p className="uncap-lead-eyebrow">Jenovate / GET STARTED</p>
                  <h2 id="lead-prompt-title">Request a callback</h2>
                  <p>Tell us how to reach you and what you’re exploring.</p>
                </div>
              </div>
              <p className="uncap-lead-source">You were exploring: <strong>{source}</strong></p>

              {submitted ? (
                <div className="uncap-lead-success">
                  <p><Check size={17} /> Your enquiry is ready</p>
                  <span>WhatsApp should open with your details addressed to our team ({companyInfo.phoneDisplay}). You can also call us directly anytime.</span>
                  <button type="button" onClick={() => setIsOpen(false)}>Close</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="uncap-lead-form">
                  <label><span>Full name <b>*</b></span><input required autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={fieldClass} placeholder="Enter your full name" /></label>
                  <label><span>Email ID <b>*</b></span><input required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={fieldClass} placeholder="you@example.com" /></label>
                  <label><span>Mobile number <b>*</b></span><input required type="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={fieldClass} placeholder="Enter your phone number" /></label>
                  <label><span>Which program are you interested in? <b>*</b></span><div className="uncap-lead-select-wrap"><select required value={form.interest} onChange={(event) => setForm({ ...form, interest: event.target.value })} className={fieldClass}><option value="" disabled>Choose a program</option><optgroup label="Career programs"><option>Computer Science &amp; IT</option><option>Jenovate AI Systems Engineer</option><option>Electronics &amp; Communication Engineering</option><option>Mech &amp; Civil Eng</option><option>Business &amp; Finance</option><option>Creative &amp; Design</option><option>Life Sciences</option></optgroup><optgroup label="Career support"><option>Career Packs</option><option>Resume Builder</option><option>Not sure yet</option></optgroup></select></div></label>
                  <label className="uncap-lead-consent"><input required type="checkbox" /><span>I agree that Jenovate may contact me about this enquiry. See our <Link to="/privacy-policy" onClick={() => setIsOpen(false)}>Privacy Policy</Link>.</span></label>
                  <button type="submit" className="uncap-lead-submit">Request a callback <ArrowRight size={16} /></button>
                  <p className="uncap-lead-privacy"><Mail size={12} /> Your details will only be used to follow up about this enquiry.</p>
                </form>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}

export default LeadCapturePrompt;