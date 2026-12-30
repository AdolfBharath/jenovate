import { useState } from "react";

const alumniCompanies = [
  { name: "TCS", domain: "tcs.com", logo: "/partners/tcs.svg" },
  { name: "Infosys", domain: "infosys.com" },
  { name: "Google", domain: "google.com" },
  { name: "Microsoft", domain: "microsoft.com" },
  { name: "Amazon", domain: "amazon.com" },
  { name: "Wipro", domain: "wipro.com" },
  { name: "Accenture", domain: "accenture.com" },
  { name: "IBM", domain: "ibm.com", logo: "/partners/ibm.svg" },
  { name: "Deloitte", domain: "deloitte.com" },
  { name: "Adobe", domain: "adobe.com" },
];

function AlumniCompany({ company }) {
  const [logoUnavailable, setLogoUnavailable] = useState(false);

  return (
    <li className="alumni-company-card">
      <span className="alumni-company-mark">
        {!logoUnavailable ? (
          <img
            src={company.logo || `https://www.google.com/s2/favicons?domain=${company.domain}&sz=128`}
            alt=""
            width={48}
            height={48}
            loading="lazy"
            decoding="async"
            onError={() => setLogoUnavailable(true)}
          />
        ) : (
          <span aria-hidden="true">{company.name.slice(0, 1)}</span>
        )}
      </span>
      <span className="alumni-company-name">{company.name}</span>
    </li>
  );
}

function AlumniPartnersSection() {
  return (
    <section className="alumni-partners-section" id="alumni-partners" aria-labelledby="alumni-partners-title">
      <header className="career-section-heading">
        <p className="career-eyebrow">Where learning can take you</p>
        <h2 id="alumni-partners-title">Our Alumni Work At</h2>
        <p>Explore organizations where Jenovate alumni have built successful careers and continued to grow.</p>
      </header>
      <ul className="alumni-logo-row" aria-label="Companies where Jenovate alumni work">
        {alumniCompanies.map((company) => <AlumniCompany key={company.domain} company={company} />)}
      </ul>
    </section>
  );
}

export default AlumniPartnersSection;
