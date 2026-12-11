import { FileText, Mail, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import WhatsAppIcon from "./WhatsAppIcon.jsx";
import { companyInfo, getWhatsAppUrl } from "../data/jenovateData.js";
import "./FloatingSocialRail.css";

function FloatingSocialRail({ inline = false }) {
  return (
    <aside className={inline ? "floating-social-rail home-inline-tools" : "floating-social-rail"} aria-label="Quick contact and tools">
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
          className="floating-social-whatsapp"
          aria-label="Chat with Jenovate on WhatsApp"
          title="WhatsApp"
        >
          <WhatsAppIcon size={20} />
        </a>
        <a
          href={companyInfo.phoneHref}
          className="floating-social-call"
          aria-label="Call Jenovate"
          title={`Call ${companyInfo.phoneDisplay}`}
        >
          <Phone size={19} />
        </a>
        <Link
          to="/contact"
          className="floating-social-mail"
          aria-label="Contact Jenovate"
          title="Mail / Contact Us"
        >
          <Mail size={19} />
        </Link>
      </nav>
    </aside>
  );
}

export default FloatingSocialRail;
