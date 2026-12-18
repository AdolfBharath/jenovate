import { useEffect, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  Bot,
  Boxes,
  CalendarDays,
  Github,
  Layers3,
  LockKeyhole,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { realisticScenePhotos } from "../data/realisticPhotos.js";
const showcaseImage = realisticScenePhotos.aiEngineeringLab;
import "./UncapAiShowcase.css";

const stages = [
  {
    number: "01",
    title: "Learn",
    description: "Build a strong foundation in the systems behind modern AI.",
    icon: Sparkles,
    items: ["AI Engineering", "GenAI", "RAG", "AI Agents", "Multi-Agent Systems", "Cloud", "AI Operations", "AI Security"],
  },
  {
    number: "02",
    title: "Build",
    description: "Turn core concepts into useful, working AI experiences.",
    icon: Bot,
    items: ["AI Applications", "AI Agents", "Business Automation", "Production AI Systems"],
  },
  {
    number: "03",
    title: "Prove",
    description: "Make your work visible through projects and a public portfolio.",
    icon: Github,
    items: ["Real Projects", "GitHub Portfolio", "AI Product Lab", "Demo Day"],
  },
];

function UncapAiShowcase() {
  const showcaseRef = useRef(null);
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const el = showcaseRef.current;
    if (!el) return undefined;
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / total));
      el.style.setProperty("--ai-scroll", progress.toFixed(3));
      const stageIdx = progress < 0.42 ? 0 : progress < 0.62 ? 1 : 2;
      setActiveStage((prev) => (prev === stageIdx ? prev : stageIdx));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section ref={showcaseRef} className="uncap-ai-showcase" aria-labelledby="uncap-ai-showcase-title">
      <div className="uncap-ai-showcase-glow" aria-hidden="true" />
      <div className="uncap-ai-showcase-shell">
        <div className="uncap-ai-showcase-main">
          <div className="uncap-ai-showcase-copy">
            <p className="uncap-ai-eyebrow"><span /> INTRODUCING Jenovate <b>FLAGSHIP / 01</b></p>
            <h2 id="uncap-ai-showcase-title">AI Systems<br /><span>Engineer</span></h2>
            <p className="uncap-ai-showcase-headline">Build the AI Workforce of 2030</p>
            <p className="uncap-ai-showcase-description">
              Go beyond prompts. Learn to design, build, and ship intelligent systems through a focused four-month learning experience.
            </p>
            <div className="uncap-ai-showcase-meta">
              <span><CalendarDays size={16} /> 4 Months</span>
              <i aria-hidden="true" />
              <span><Boxes size={16} /> Live Training + AI Product Lab</span>
            </div>
            <div className="uncap-ai-showcase-actions">
              <Link to="/courses/uncap-ai-systems-engineer" className="uncap-ai-primary-cta">
                Explore Jenovate <ArrowRight size={16} />
              </Link>
              <Link to="/courses/uncap-ai-systems-engineer#uncap-curriculum" className="uncap-ai-secondary-cta">
                Discover the Curriculum <ArrowDownRight size={15} />
              </Link>
            </div>
            <p className="uncap-ai-showcase-note"><span /> Learn by building. Show what you can do.</p>
          </div>

          <div className="uncap-ai-showcase-visual" aria-label="A glimpse into the AI Product Lab">
            <div className="uncap-ai-visual-image">
              <img src={showcaseImage} alt="A learner developing skills and tracking progress" loading="lazy" />
            </div>
            <div className="uncap-ai-visual-shade" aria-hidden="true" />
            <div className="uncap-ai-visual-index"><span>Jenovate</span><i /> AI SYSTEMS / 01</div>
            <div className="uncap-ai-visual-caption">
              <span className="uncap-ai-caption-icon"><Layers3 size={17} /></span>
              <span><b>Learn by building</b><small>From concepts to connected systems</small></span>
              <ArrowRight size={17} />
            </div>
            <div className="uncap-ai-visual-chip uncap-ai-chip-top"><span /> SYSTEMS THINKING</div>
            <div className="uncap-ai-visual-chip uncap-ai-chip-bottom"><LockKeyhole size={13} /> BUILT FOR THE REAL WORLD</div>
            <div className="uncap-ai-visual-orbit" aria-hidden="true"><span /><i /></div>
          </div>
        </div>

        <div className="uncap-ai-roadmap-heading">
          <div>
            <p className="uncap-ai-roadmap-label">THE LEARNING JOURNEY</p>
            <h3>Learn it. Build it. Show it.</h3>
          </div>
          <p>Three connected stages. One practical path into AI engineering.</p>
        </div>

        <div className="uncap-ai-stages" aria-label="Learn, Build, Prove">
          {stages.map(({ number, title, description, icon: Icon, items }, index) => (
            <article className={`uncap-ai-stage ${activeStage >= index ? "is-lit" : ""}`} key={title}>
              <div className="uncap-ai-stage-top">
                <span className="uncap-ai-stage-number">{number}<i /></span>
                <span className="uncap-ai-stage-icon"><Icon size={18} /></span>
              </div>
              <h4>{title}</h4>
              <p className="uncap-ai-stage-description">{description}</p>
              <div className="uncap-ai-stage-topics" aria-label={`${title} topics`}>
                {items.map((item) => <span key={item}>{item}</span>)}
              </div>
              {index < stages.length - 1 && <span className="uncap-ai-stage-connector" aria-hidden="true"><ArrowRight size={14} /></span>}
            </article>
          ))}
        </div>
        <div className="uncap-ai-showcase-footer"><span /> A focused four-month experience <i /> Learn by doing <i /> Keep the work</div>
      </div>
    </section>
  );
}

export default UncapAiShowcase;
