import { ArrowRight, Gift, Snowflake, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import "./FestiveOffer.css";

export default function FestiveOfferBanner() {
  return (
    <div className="festive-offer-banner" role="region" aria-label="Christmas and New Year Offer">
      <Snowflake size={14} className="hidden text-[#93C5FD] opacity-85 sm:inline-block" aria-hidden="true" />
      <span className="festive-pill-badge">
        <Sparkles size={12} /> CHRISTMAS &amp; NEW YEAR SPECIAL
      </span>
      <span>
        Flat <strong className="font-extrabold text-[#FDE68A]">₹1,000 OFF</strong> on all Courses &amp; Launchpad Plans
      </span>
      <span className="festive-code-chip">FESTIVE1000 · AUTO-APPLIED</span>
      <Link to="/courses" className="festive-offer-cta">
        <Gift size={12} /> Claim ₹1,000 OFF <ArrowRight size={12} />
      </Link>
      <Snowflake size={14} className="hidden text-[#93C5FD] opacity-85 sm:inline-block" aria-hidden="true" />
    </div>
  );
}
