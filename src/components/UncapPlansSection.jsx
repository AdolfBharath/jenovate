import { ArrowRight, Check } from "lucide-react";
import jenovateLogo from "../../logo/logonew.png";
import "./UncapPlansSection.css";

const tabletArtwork = "https://unlox.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2FtabLandscape.43f8bf74.png&w=3840&q=75";

const publications = [
  {
    name: "Google News",
    logo: "https://unlox.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Ffeat1.b424420f.png&w=828&q=75",
    article: "https://news.google.com/search?q=Title+A+Career+Roadmap+for+Engineering+Students+From+College+Confusion+to+Job+Market+Clarity&hl=en-IN&gl=IN&ceid=IN:en",
  },
  {
    name: "Yahoo Search",
    logo: "https://unlox.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Ffeat2.d0014874.png&w=828&q=75",
    article: "https://search.yahoo.com/search?p=Title+A+Career+Roadmap+for+Engineering+Students+From+College+Confusion+to+Job+Market+Clarity",
  },
  {
    name: "Business Standard",
    logo: "https://unlox.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Ffeat3.76b89fd7.png&w=828&q=75",
    article: "https://www.business-standard.com/content/press-releases-ani/a-career-roadmap-for-engineering-students-from-college-confusion-to-job-market-clarity-125070400577_1.html",
  },
  {
    name: "South India News",
    logo: "https://unlox.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Ffeat4.202fd838.png&w=828&q=75",
    article: "https://www.southindianews.in/news/a-career-roadmap-for-engineering-students-from-college-confusion-to-job-market-clarity20250704133700/",
  },
  {
    name: "Karnataka Live",
    logo: "https://unlox.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Ffeat5.50c060e7.png&w=828&q=75",
    article: "https://www.karnatakalive.in/news/a-career-roadmap-for-engineering-students-from-college-confusion-to-job-market-clarity20250704133700/",
  },
  {
    name: "Karnataka Live",
    logo: "https://unlox.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Ffeat6.e118132c.png&w=828&q=75",
    article: "https://www.karnatakalive.in/news/a-career-roadmap-for-engineering-students-from-college-confusion-to-job-market-clarity20250704133700/",
  },
  {
    name: "European Sun Times",
    logo: "https://unlox.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Ffeat7.1160f8b7.png&w=828&q=75",
    article: "https://www.europeansuntimes.com/news/a-career-roadmap-for-engineering-students-from-college-confusion-to-job-market-clarity20250704133700/",
  },
  {
    name: "Himachal Patrika",
    logo: "https://unlox.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Ffeat8.d2a429ab.png&w=828&q=75",
    article: "https://www.himachalpatrika.com/news/a-career-roadmap-for-engineering-students-from-college-confusion-to-job-market-clarity20250704133700/",
  },
  {
    name: "ANI News",
    logo: "https://unlox.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Ffeat9.e53fa51c.png&w=828&q=75",
    article: "https://aninews.in/news/business/a-career-roadmap-for-engineering-students-from-college-confusion-to-job-market-clarity20250704133708/",
  },
  {
    name: "ThePrint",
    logo: "https://unlox.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Ffeat10.82469c85.png&w=828&q=75",
    article: "https://theprint.in/ani-press-releases/a-career-roadmap-for-engineering-students-from-college-confusion-to-job-market-clarity/2679400/",
  },
  {
    name: "Latestly",
    logo: "https://unlox.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Ffeat11.5f6eb24c.png&w=828&q=75",
    article: "https://www.latestly.com/agency-news/business-news-a-career-roadmap-for-engineering-students-from-college-confusion-to-job-market-clarity-6972502.html",
  },
];

const uncapPlans = [
  {
    id: "basics",
    prefix: "Jenovate",
    title: "Basics",
    tagline: "Build your skills in one mentor-led program.",
    price: "₹5,999",
    popular: false,
    features: [
      "Access to 1 selected program",
      "Live mentor-led sessions",
      "Real-time case studies",
      "Portfolio Worthy projects",
      "Certificates & Badges",
      "Letter of Recommendations",
      "Lifetime Community Access",
    ],

  },
  {
    id: "pro",
    prefix: "Jenovate",
    title: "Pro",
    tagline: "Build your own path with three programs.",
    price: "₹7,999",
    popular: true,
    badge: "Popular",
    features: [
      "Everything in Basics, plus:",
      "Access to multiple programs",
      "Advanced, real-world projects",
      "Mentor doubt-solving sessions",
      "Career guidance & roadmap",
      "Priority support",
      "Free Masterclasses",
    ],

  },
  {
    id: "advanced",
    prefix: "Jenovate",
    title: "Advanced",
    tagline: "Explore every program with one-to-one career guidance.",
    price: "₹11,999",
    popular: false,
    features: [
      "All Pro Features",
      "Unlimited program access",
      "1:1 mentor guidance",
      "Expert Resume Review",
      "Resume & LinkedIn profile optimization",
      "On demand Live classes",
      "Simulations Exercises",
    ],

  },
];

function UncapPlansSection() {
  const publicationColumns = [0, 1].map((columnIndex) =>
    publications.filter((_, publicationIndex) => publicationIndex % 2 === columnIndex),
  );

  return (
    <section className="uncap-plans-section" aria-label="Jenovate program pricing plans">
      <div className="uncap-plans-inner">
        <section className="uncap-featured-media" aria-labelledby="uncap-featured-title">
          <header className="uncap-featured-heading">
            <p>IN THE NEWS</p>
            <h3 id="uncap-featured-title">Publications That Have Featured Jenovate</h3>
          </header>
          <div className="uncap-featured-device">
            <img className="uncap-featured-device-art" src={tabletArtwork} alt="" />
            <div className="uncap-featured-screen" aria-label="Publication coverage">
              {publicationColumns.map((column, columnIndex) => (
                <div className={`uncap-publication-column ${columnIndex === 1 ? "is-reversed" : ""}`} key={columnIndex}>
                  <div className="uncap-publication-track">
                    {[0, 1].map((copyIndex) => (
                      <div className="uncap-publication-set" key={copyIndex} aria-hidden={copyIndex === 1}>
                        {column.map((publication, publicationIndex) => (
                          <a
                            className="uncap-publication-link"
                            href={publication.article}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Read ${publication.name} coverage`}
                            key={`${copyIndex}-${publication.name}-${publicationIndex}`}
                          >
                            <img src={publication.logo} alt={publication.name} loading="lazy" />
                          </a>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="uncap-plans-container">
          <header className="uncap-plans-header-block">
            <span className="uncap-plans-eyebrow">CHOOSE YOUR PLAN</span>
            <h2 className="uncap-plans-main-title">Choose your Jenovate plan</h2>
            <p className="uncap-plans-subtitle">
              Compare program access, mentorship, and career support.
            </p>
          </header>

          <div className="uncap-plans-tier-grid">
            {uncapPlans.map((plan) => {
              const whatsappUrl = `https://wa.me/918904626494?text=${encodeURIComponent(
                `Hi, I want to get started with ${plan.prefix} ${plan.title} (${plan.price}).`
              )}`;

              return (
                <article
                  key={plan.id} data-tier={plan.id}
                  className={`uncap-tier-card ${plan.popular ? "is-popular" : ""}`}
                >
                  {plan.popular && (
                    <div className="uncap-tier-popular-tag">
                      <span>{plan.badge}</span>
                    </div>
                  )}

                  <div className="uncap-tier-top">
                    <div className="plan-wordmark">
                      <img src={jenovateLogo} alt="" />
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
                    <span className="uncap-tier-price">{plan.price}</span>
                  </div>

                  <ul className="uncap-tier-features-list">
                    {plan.features.map((feature, idx) => {
                      const isBoldHighlight = feature.startsWith("Everything in Basics") || feature.startsWith("All Pro Features");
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

                  <div className="uncap-tier-cta-box">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`uncap-tier-btn ${plan.popular ? "is-popular-btn" : ""}`}
                    >
                      <span>Choose {plan.title}</span>
                      <ArrowRight size={17} className="uncap-btn-arrow" />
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
