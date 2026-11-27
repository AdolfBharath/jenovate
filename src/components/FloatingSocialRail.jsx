import { FileText, Instagram, Linkedin, MessageCircle, Phone, Youtube } from "lucide-react";
import { Link } from "react-router-dom";
import { socialLinks } from "../data/socialLinks.js";
import "./FloatingSocialRail.css";

const socialIcons = {
  Instagram,
  LinkedIn: Linkedin,
  YouTube: Youtube,
};

function FloatingSocialRail() {
  return (
    <aside className="floating-social-rail" aria-label="Contact Jenovate and follow our social channels">
      <Link
        to="/resume-builder"
        className="floating-social-booking"
        aria-label="Open the Resume Builder"
        title="Resume Builder"
      >
        <FileText size={20} />
      </Link>
      <nav className="floating-social-links" aria-label="Jenovate social media">
        <a href="https://wa.me/918904626494" target="_blank" rel="noopener noreferrer" aria-label="Chat with Jenovate on WhatsApp" title="WhatsApp">
          <MessageCircle size={19} />
        </a>
        <a href="tel:+918904626494" aria-label="Call Jenovate" title="Call Jenovate">
          <Phone size={19} />
        </a>
        {socialLinks.map(({ label, href }) => {
          const Icon = socialIcons[label];
          return (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Follow Jenovate on ${label}`} title={label}>
              <Icon size={19} />
            </a>
          );
        })}
      </nav>
    </aside>
  );
}

export default FloatingSocialRail;
