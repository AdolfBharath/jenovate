import { useState } from "react";
import { ArrowUpRight, Globe, MapPin, MessageCircle, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import brandAssets from "../data/brandAssets.js";
import { companyInfo, getWhatsAppUrl } from "../data/jenovateData.js";
import "./SiteFooter.css";

function SiteFooter() {
  const [email, setEmail] = useState("");
  const [signupMessage, setSignupMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setSignupMessage("Opening WhatsApp to connect you with a Jenovate mentor.");
    window.open(
      getWhatsAppUrl(`Hi Jenovate team, my email is ${trimmed} and I'd like to talk to a mentor about courses and Launchpad.`),
      "_blank",
      "noopener,noreferrer",
    );
    setEmail("");
  }

  return (
    <footer className="jv-footer">
      <div className="jv-footer-inner">
        {/* Top Advisor Strip */}
        <div className="jv-footer-top">
          <div className="jv-footer-top-copy">
            <span className="jv-footer-eyebrow">Guidance &amp; Mentorship</span>
            <h2>Not sure where to start? Talk to a Jenovate mentor.</h2>
          </div>
          <form className="jv-footer-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="footer-email">Enter your email address</label>
            <input
              id="footer-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setSignupMessage("");
              }}
              placeholder="Enter your email for a quick callback"
              required
            />
            <button type="submit" aria-label="Connect with a mentor on WhatsApp">
              <span>Connect</span>
              <ArrowUpRight size={16} />
            </button>
            {signupMessage && (
              <span className="jv-footer-status" role="status">
                {signupMessage}
              </span>
            )}
          </form>
        </div>

        {/* 5-Section Grid */}
        <div className="jv-footer-grid">
          {/* Section 1: Brand Introduction */}
          <div className="jv-footer-brand">
            <Link to="/" className="jv-footer-logo-badge" aria-label="Jenovate home">
              <img
                src={brandAssets.logo}
                alt={brandAssets.logoAlt}
                width={brandAssets.logoWidth}
                height={brandAssets.logoHeight}
              />
            </Link>
            <p className="jv-footer-desc">
              {companyInfo.tagline}. Guided courses, real-world projects, and industry mentors built for ambitious learners.
            </p>
            <a
              href={getWhatsAppUrl("Hi Jenovate team, I want to know more about your courses and Launchpad.")}
              target="_blank"
              rel="noopener noreferrer"
              className="jv-footer-wa-pill"
            >
              <MessageCircle size={15} />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          {/* Section 2: Explore */}
          <nav className="jv-footer-col" aria-label="Explore Jenovate">
            <h3>Explore</h3>
            <Link to="/">Home</Link>
            <Link to="/about">About Us</Link>
            <Link to="/courses">Courses</Link>
            <Link to="/mentors">Mentors</Link>
            <Link to="/testimonials">Testimonials</Link>
            <Link to="/contact">Contact Us</Link>
          </nav>

          {/* Section 3: Programs */}
          <nav className="jv-footer-col" aria-label="Jenovate Programs">
            <h3>Programs</h3>
            <Link to="/launchpad">Career Launchpad</Link>
            <Link to="/campus-ambassador">Campus Ambassador</Link>
            <Link to="/career-packs">Career Packs</Link>
            <Link to="/courses/uncap-ai-systems-engineer">AI Systems Engineer</Link>
          </nav>

          {/* Section 4: Resources */}
          <nav className="jv-footer-col" aria-label="Learner Resources">
            <h3>Resources</h3>
            <Link to="/resume-builder">Resume Builder</Link>
            <Link to="/make-your-own-pack">Build Custom Pack</Link>
            <Link to="/faq">FAQs</Link>
            <Link to="/support">Support</Link>
          </nav>

          {/* Section 5: Contact Information */}
          <div className="jv-footer-col jv-footer-contact">
            <h3>Contact</h3>
            <p className="jv-footer-contact-item">
              <MapPin size={15} aria-hidden="true" />
              <span>{companyInfo.address}</span>
            </p>
            <a href={companyInfo.phoneHref} className="jv-footer-contact-link">
              <Phone size={15} aria-hidden="true" />
              <span>{companyInfo.phoneDisplay}</span>
            </a>
            <a
              href={companyInfo.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="jv-footer-contact-link"
            >
              <Globe size={15} aria-hidden="true" />
              <span>jenovate.in</span>
            </a>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="jv-footer-contact-link"
            >
              <MessageCircle size={15} aria-hidden="true" />
              <span>WhatsApp Support</span>
            </a>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="jv-footer-bottom">
          <p>{companyInfo.copyright}</p>
          <div className="jv-footer-legal-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-of-service">Terms of Service</Link>
            <Link to="/refund-policy">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
