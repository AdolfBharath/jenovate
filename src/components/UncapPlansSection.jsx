import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Link } from "react-router-dom";
import JenovateLogo from "./JenovateLogo.jsx";
import { getWhatsAppUrl, launchpadPlans } from "../data/jenovateData.js";
import "./UncapPlansSection.css";

function UncapPlansSection() {
  const [currency, setCurrency] = useState("INR");

  return (
    <section className="uncap-plans-section" id="launchpad" aria-label="Jenovate Launchpad pricing plans">
      <div className="uncap-plans-inner">
        <div className="uncap-plans-container">
          <header className="uncap-plans-header-block">
            <span className="uncap-plans-eyebrow">JENOVATE LAUNCHPAD</span>
            <h2 className="uncap-plans-main-title">Choose Your Tailored Plan</h2>
            <p className="uncap-plans-subtitle">
              Structured tracks, real projects, and direct mentor guidance built for career readiness.
            </p>
            <div className="mt-5 inline-flex items-center gap-1 rounded-full border border-[#d0def0] bg-white p-1 shadow-sm" role="group" aria-label="Currency selector">
              <button
                type="button"
                onClick={() => setCurrency("INR")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  currency === "INR" ? "bg-[#086bd8] text-white" : "text-[#425571] hover:text-[#086bd8]"
                }`}
              >
                ₹ INR
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  currency === "USD" ? "bg-[#086bd8] text-white" : "text-[#425571] hover:text-[#086bd8]"
                }`}
              >
                $ USD
              </button>
            </div>
          </header>

          <div className="uncap-plans-tier-grid">
            {launchpadPlans.map((plan) => {
              const displayPrice = currency === "INR" ? plan.priceInr : plan.priceUsd;
              const numericInr = Number(String(plan.priceInr || "").replace(/[^\d]/g, "")) || 0;
              const numericUsd = Number(String(plan.priceUsd || "").replace(/[^\d]/g, "")) || 0;
              const originalPrice = currency === "INR"
                ? `₹${(numericInr + 2000).toLocaleString("en-IN")}`
                : `$${numericUsd + 18}`;
              const whatsappUrl = getWhatsAppUrl(
                `Hi Jenovate team, I want to get started with ${plan.fullName} (${displayPrice}).`,
              );

              return (
                <article
                  key={plan.id}
                  data-tier={plan.id}
                  className={`uncap-tier-card ${plan.popular ? "is-popular" : ""}`}
                >
                  {plan.popular && (
                    <div className="uncap-tier-popular-tag">
                      <span>{plan.badge}</span>
                    </div>
                  )}

                  <div className="uncap-tier-top">
                    <div className="plan-wordmark">
                      <JenovateLogo />
                    </div>

                    <div className="uncap-tier-title-wrap">
                      <h3 className="uncap-tier-name">
                        <span className="sr-only">{plan.prefix}</span>{" "}
                        <span className={`uncap-tier-name-title ${plan.popular ? "highlight-accent" : ""}`}>
                          {plan.title}
                        </span>
                      </h3>
                      <p className="uncap-tier-tagline">{plan.tagline}</p>
                    </div>
                  </div>

                  <div className="uncap-tier-price-box">
                    <div className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-[#0373FF]/12 px-2.5 py-0.5 text-[10.5px] font-extrabold tracking-wide text-[#0373FF]">
                      Launchpad Offer · Save {currency === "INR" ? "₹2,000" : "$18"}
                    </div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="uncap-tier-price">{displayPrice}</span>
                      <span className="text-sm font-semibold opacity-60 line-through">{originalPrice}</span>
                    </div>
                    <span className="mt-1.5 block text-xs font-semibold text-[#596d86]">
                      {plan.duration} · {plan.tracksCount} · {plan.projectsCount}
                    </span>
                  </div>

                  <ul className="uncap-tier-features-list">
                    {plan.features.map((feature, idx) => {
                      const isBoldHighlight =
                        feature.startsWith("Everything in Basics") || feature.startsWith("All Pro features");
                      return (
                        <li
                          key={idx}
                          className={`uncap-tier-feature-item ${isBoldHighlight ? "is-highlight-item" : ""}`}
                        >
                          <span className="uncap-feature-text">{feature}</span>
                          <span className="uncap-feature-bullet-check">
                            <Check size={13} strokeWidth={3} />
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="uncap-tier-cta-box flex flex-col gap-2.5">
                    <Link
                      to={`/launchpad?plan=${plan.id}`}
                      className={`uncap-tier-btn ${plan.popular ? "is-popular-btn" : ""}`}
                    >
                      <span>Explore {plan.title}</span>
                      <ArrowRight size={17} className="uncap-btn-arrow" />
                    </Link>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-center text-xs font-semibold text-[#086bd8] hover:underline"
                    >
                      Or chat on WhatsApp →
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default UncapPlansSection;
