import { useMemo, useState } from "react";
import { ArrowRight, Award, CalendarDays, Check, ChevronDown, Layers, Rocket, Sparkles } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";
import ApplyCouponBox from "../lms/components/ApplyCouponBox.jsx";
import { getWhatsAppUrl, launchpadPlans } from "../data/jenovateData.js";

const launchpadFaqs = [
  [
    "What is the difference between Basics, Pro, and Advanced?",
    "Basics focuses on 1 track over 12 weeks with 4 projects. Pro lets you tailor 3 tracks over 18 weeks with 9 projects. Advanced unlocks all tracks over 24 weeks with 12 projects, 1:1 mentor guidance, and resume & LinkedIn optimization.",
  ],
  [
    "Can I switch tracks in Jenovate Pro?",
    "Yes, Jenovate Pro includes an optional swap (such as AI Tools for Career) so you can align your 3 tracks to your target role.",
  ],
  [
    "Do I receive a certificate and project portfolio?",
    "Every Launchpad plan includes portfolio-worthy hands-on projects and a verified Jenovate completion certificate.",
  ],
];

function LaunchpadPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPlan = searchParams.get("plan") || "pro";
  const [selectedPlanId, setSelectedPlanId] = useState(
    launchpadPlans.some((p) => p.id === initialPlan) ? initialPlan : "pro",
  );
  const [currency, setCurrency] = useState("INR");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const activePlan = useMemo(
    () => launchpadPlans.find((p) => p.id === selectedPlanId) || launchpadPlans[1],
    [selectedPlanId],
  );

  function selectPlan(planId) {
    setSelectedPlanId(planId);
    setAppliedCoupon(null);
    setSearchParams({ plan: planId }, { replace: true });
  }

  const activeInrAmount = Number(String(activePlan.priceInr || "").replace(/[^\d]/g, "")) || 0;
  const finalInrAmount = appliedCoupon ? Number(appliedCoupon.final_amount) : activeInrAmount;
  const displayPrice =
    currency === "INR"
      ? `₹${finalInrAmount.toLocaleString("en-IN")}`
      : appliedCoupon
        ? `$${Math.round(finalInrAmount / 83)}`
        : activePlan.priceUsd;

  return (
    <div className="min-h-screen bg-[#f4f8ff] text-[#10254a]">
      <SiteNavbar />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#0d2447] via-[#133568] to-[#1a4b8f] text-white">
          <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-9 lg:px-12 lg:py-20">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-sky-200">
                <Rocket size={13} /> Jenovate Launchpad
              </p>
              <div className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 p-1" role="group" aria-label="Currency selector">
                <button
                  type="button"
                  onClick={() => setCurrency("INR")}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                    currency === "INR" ? "bg-white text-[#10254a]" : "text-white/80 hover:text-white"
                  }`}
                >
                  ₹ INR
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency("USD")}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                    currency === "USD" ? "bg-white text-[#10254a]" : "text-white/80 hover:text-white"
                  }`}
                >
                  $ USD
                </button>
              </div>
            </div>

            <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
              <div>
                <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                  {activePlan.headline}
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/80">
                  {activePlan.tagline} Build industry-grade projects with live mentor feedback and graduate with a portfolio that stands out.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  {[
                    [CalendarDays, activePlan.duration],
                    [Layers, activePlan.tracksCount],
                    [Sparkles, activePlan.projectsCount],
                    [Award, activePlan.certificatesCount],
                  ].map(([Icon, label]) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Icon size={14} className="text-sky-300" /> {label}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href={getWhatsAppUrl(
                      `Hi Jenovate team, I want to join ${activePlan.fullName} (${displayPrice})${
                        appliedCoupon ? ` with coupon ${appliedCoupon.code} (${appliedCoupon.discount_percent}% OFF)` : ""
                      }.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#8ec9ff] px-6 text-sm font-bold text-[#10254a] transition hover:bg-white"
                  >
                    Join {activePlan.title} — {displayPrice} <ArrowRight size={16} />
                  </a>
                  <Link
                    to="/courses"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/30 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Browse All Courses
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-200">Included Tracks</p>
                <ul className="mt-4 space-y-3">
                  {activePlan.tracks.map((track) => (
                    <li key={track} className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white">
                      <Check size={16} className="shrink-0 text-lime-300" />
                      <span>{track}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5">
                  <ApplyCouponBox
                    productType="launchpad"
                    productId={activePlan.id}
                    originalAmount={activeInrAmount}
                    currency={currency}
                    appliedCoupon={appliedCoupon}
                    onApply={setAppliedCoupon}
                    onRemove={() => setAppliedCoupon(null)}
                    compact
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Plan Comparison */}
        <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-9 lg:px-12">
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#086bd8]">Compare Plans</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#10254a] sm:text-4xl">
              Choose Your Tailored Launchpad
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {launchpadPlans.map((plan) => {
              const isSelected = plan.id === activePlan.id;
              const price = currency === "INR" ? plan.priceInr : plan.priceUsd;
              const numericInr = Number(String(plan.priceInr || "").replace(/[^\d]/g, "")) || 0;
              const numericUsd = Number(String(plan.priceUsd || "").replace(/[^\d]/g, "")) || 0;
              const originalPrice = currency === "INR"
                ? `₹${(numericInr + 2000).toLocaleString("en-IN")}`
                : `$${numericUsd + 18}`;
              return (
                <article
                  key={plan.id}
                  className={`relative flex flex-col justify-between rounded-2xl border bg-white p-6 transition sm:p-7 ${
                    isSelected
                      ? plan.popular
                        ? "border-[#086bd8] ring-2 ring-[#086bd8]/20 shadow-xl"
                        : "border-[#086bd8] ring-2 ring-[#086bd8]/20 shadow-xl"
                      : "border-[#dce6f4] shadow-sm hover:border-[#086bd8]/40 hover:shadow-md"
                  }`}
                  style={plan.popular ? { background: "linear-gradient(160deg, #eff6ff 0%, #ffffff 58%, #eaf3ff 100%)" } : undefined}
                >
                  {plan.popular && (
                    <span className="absolute -top-3 right-6 rounded-full bg-[#086bd8] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                      Popular
                    </span>
                  )}
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-2xl font-extrabold text-[#10254a]">{plan.fullName}</h3>
                      <span className="font-display text-2xl font-extrabold text-[#086bd8]">{price}</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#64748b]">
                      <span className="line-through">{originalPrice}</span><span className="ml-2 text-[#086bd8]">Save {currency === "INR" ? "₹2,000" : "$18"}</span>
                    </p>
                    <p className="mt-2 text-xs font-semibold text-[#596d86]">
                      {plan.duration} · {plan.tracksCount} · {plan.projectsCount}
                    </p>
                    <p className="mt-3 text-sm text-[#425571]">{plan.tagline}</p>

                    <ul className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5 text-xs leading-5 text-[#364b68]">
                          <Check size={15} className="mt-0.5 shrink-0 text-[#086bd8]" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => selectPlan(plan.id)}
                      className={`min-h-11 rounded-full px-4 text-xs font-bold transition ${
                        isSelected
                          ? "bg-[#10254a] text-white"
                          : "border border-[#086bd8] text-[#086bd8] hover:bg-[#edf4ff]"
                      }`}
                    >
                      {isSelected ? "Currently Viewing" : `Preview ${plan.title} Details`}
                    </button>
                    <a
                      href={getWhatsAppUrl(`Hi Jenovate team, I want to enroll in ${plan.fullName} (${price}).`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#086bd8] px-4 text-xs font-bold text-white transition hover:bg-[#0557b5]"
                    >
                      Enroll via WhatsApp <ArrowRight size={14} />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* FAQs */}
        <section className="border-t border-[#dce6f4] bg-white">
          <div className="mx-auto max-w-[960px] px-5 py-14 sm:px-9">
            <h2 className="font-display text-2xl font-extrabold text-[#10254a] sm:text-3xl">Launchpad FAQs</h2>
            <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
              {launchpadFaqs.map(([q, a]) => (
                <details key={q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-[#10254a]">
                    <span>{q}</span>
                    <ChevronDown size={16} className="shrink-0 text-slate-500 transition group-open:rotate-180" />
                  </summary>
                  <p className="pt-3 text-xs leading-6 text-[#54657d]">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default LaunchpadPage;
