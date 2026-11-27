import { FileText, Mail, MessageCircle, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { companyInfo, getWhatsAppUrl } from "../data/jenovateData.js";
import "./FloatingSocialRail.css";

function FloatingSocialRail() {
  return (
    <aside className="floating-social-rail" aria-label="Quick contact and tools">
      <Link
        to="/resume-builder"
        className="floating-social-booking"
        aria-label="Open the Resume Builder"
        title="Resume Builder"
      >
        <FileText size={20} />
      </Link>
      <nav className="floating-social-links" aria-label="Jenovate quick contact">
        <a
          href={getWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Jenovate on WhatsApp"
          title="WhatsApp"
        >
          <MessageCircle size={19} />
        </a>
        <a href={companyInfo.phoneHref} aria-label="Call Jenovate" title={`Call ${companyInfo.phoneDisplay}`}>
          <Phone size={19} />
        </a>
        <Link to="/contact" aria-label="Contact Jenovate" title="Contact Us">
          <Mail size={19} />
        </Link>
      </nav>
    </aside>
  );
}

export default FloatingSocialRail;
