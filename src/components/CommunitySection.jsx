const partnerLogo = (fileName) => `/partners/${fileName.toLowerCase()}`;

const certificationPartners = [
  { name: "Microsoft", logo: partnerLogo("Microsoft.svg") },
  { name: "Adobe", logo: partnerLogo("Adobe.svg") },
  { name: "Unity", logo: partnerLogo("Unity.svg") },
  { name: "Meta", logo: partnerLogo("Meta.svg") },
  { name: "ESB", logo: partnerLogo("Esb.svg") },
  { name: "Autodesk", logo: partnerLogo("Autodesk.svg") },
  { name: "Agriscience & Technology", logo: "https://www.internzlearn.com/assets/agriscience-logo-_JFRzPLJ.png" },
  { name: "Apple", logo: partnerLogo("Apple.svg") },
  { name: "Cisco", logo: partnerLogo("Cisco.svg") },
  { name: "CSB", logo: partnerLogo("csb.svg") },
  { name: "PMI", logo: partnerLogo("pmi.svg") },
  { name: "Google for Education", wordmark: true },
];

const otherPartners = [
  { name: "Startup India", logo: "/startupIndia.png" },
  { name: "MSME", logo: "/msme.jpg" },
];

function CommunitySection() {
  const partnerRows = [certificationPartners.slice(0, 6), certificationPartners.slice(6)];

  return (
    <section className="community-section" id="about-us" aria-labelledby="community-title">
      <div className="community-ripple-backdrop" aria-hidden="true">
        <span className="community-ripple-ring is-ring-4" />
        <span className="community-ripple-ring is-ring-3" />
        <span className="community-ripple-ring is-ring-2" />
        <span className="community-ripple-ring is-ring-1" />
      </div>
      <div className="community-inner">
        <header className="community-heading">
          <p className="community-eyebrow">RECOGNITIONS &amp; PARTNERS</p>
          <h2 id="community-title">Your Trust Is Our Priority</h2>
          <p className="community-subtitle">We are proudly certified by these organizations</p>
        </header>

        <div className="community-partner-group">
          <div className="community-group-heading">
            <h3>Our Official Certification Partners</h3>
            <span aria-hidden="true"></span>
          </div>
          <div className="community-partner-marquee" aria-label="Official certification partners">
            {partnerRows.map((partners, rowIndex) => (
              <div className={`community-partner-row ${rowIndex === 1 ? "is-reversed" : ""}`} key={rowIndex}>
                <div className="community-partner-track">
                  {[0, 1].map((copyIndex) => (
                    <div className="community-partner-set" role="list" aria-hidden={copyIndex === 1} key={copyIndex}>
                      {partners.map((partner) => (
                        <div className="community-partner-mark" role="listitem" key={partner.name}>
                          {partner.logo ? (
                            <img src={partner.logo} alt={partner.name} width={140} height={48} loading={copyIndex === 0 ? "eager" : "lazy"} decoding="async" />
                          ) : (
                            <span className="google-education-mark" role="img" aria-label={partner.name}>
                              <strong>G</strong><span>Google<small>for Education</small></span>
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="community-partner-group is-other-partners">
          <div className="community-group-heading">
            <h3>Our Other Partners</h3>
            <span aria-hidden="true"></span>
          </div>
          <div className="community-other-partners" role="list" aria-label="Other partners">
            {otherPartners.map((partner) => (
              <div className="community-other-partner" role="listitem" key={partner.name}>
                <img src={partner.logo} alt={partner.name} width={140} height={48} loading="lazy" decoding="async" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default CommunitySection;
