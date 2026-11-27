import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import brandLogo from "../../logo/logonew.png";
import "./SiteFooter.css";

function SiteFooter() {
  const [email, setEmail] = useState("");
  const [signupMessage, setSignupMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const subject = encodeURIComponent("Jenovate newsletter subscription");
    const body = encodeURIComponent(`Please add ${email.trim()} to the Jenovate newsletter.`);
    window.location.href = `mailto:info@uncapacademy.com?subject=${subject}&body=${body}`;
    setSignupMessage("Your email app should open with a subscription request ready to send.");
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-newsletter">
          <form className="footer-email-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="footer-email">Enter your email address</label>
            <input
              id="footer-email"
              type="email"
              value={email}
              onChange={(event) => { setEmail(event.target.value); setSignupMessage(""); }}
              placeholder="Enter your email address"
              required
            />
            <button type="submit" aria-label="Submit email address"><ArrowUpRight size={20} /></button>
            {signupMessage && <span className="footer-signup-message" role="status">{signupMessage}</span>}
          </form>
          <h2>Let&apos;s Talk<br />To Our Mentor</h2>
        </div>

        <div className="footer-main">
          <div className="footer-brand-block">
            <Link to="/" aria-label="Jenovate home">
              <img src={brandLogo} alt="Jenovate" />
            </Link>
            <p>A skill-focused learning platform for practical courses, real projects, and mentor-guided growth.</p>
          </div>
          <nav className="footer-link-column" aria-label="Explore Jenovate">
            <h3>Explore Jenovate</h3>
            <Link to="/">Home</Link>
            <Link to="/about">About Us</Link>
            <Link to="/courses">All Courses</Link>
            <Link to="/#learning-journey">Learning Journey</Link>
            <Link to="/#career-steps">Career Roadmap</Link>
          </nav>
          <nav className="footer-link-column" aria-label="Learner resources">
            <h3>Learner Resources</h3>
            <Link to="/#learner-stories">Learner Stories</Link>
            <Link to="/#alumni-partners">Alumni Outcomes</Link>
            <a href="https://wa.me/918904626494" target="_blank" rel="noopener noreferrer">Talk to a Mentor</a>
            <Link to="/#community-title">Our Community</Link>
          </nav>
          <nav className="footer-link-column" aria-label="Legals">
            <h3>Legals</h3>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-and-condition">Terms and Condition</Link>
            <Link to="/support">Support</Link>
            <Link to="/faq">FAQ</Link>
            <Link to="/payment-and-refund-policy">Payment and Refund Policy</Link>
          </nav>
        </div>

        <div className="footer-bottom">
          <p>Skill-focused learning, real projects, and mentor-guided growth.</p>
          <p>© 2026 Jenovate. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
