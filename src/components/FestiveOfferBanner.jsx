import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import "./FestiveOffer.css";

export default function FestiveOfferBanner() {
  return (
    <div className="festive-offer-banner" role="region" aria-label="Christmas and New Year Offer">
      <span className="festive-pill-badge"><Sparkles size={12} aria-hidden="true" /> Year-end offer</span>
      <span>Save <strong className="font-extrabold text-[#FDE68A]">₹1,000</strong> on courses &amp; Launchpad plans</span>
      <span className="festive-code-chip">Automatically applied</span>
      <Link to="/courses" className="festive-offer-cta">
        Explore programs <ArrowRight size={13} aria-hidden="true" />
      </Link>
    </div>
  );
}
