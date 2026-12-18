import { useState } from "react";
import { ArrowDown, ArrowRight, Bot, Braces, Check, ChevronRight, Cloud, Code2, Cpu, Database, GitBranch, Layers3, LockKeyhole, Orbit, ShieldCheck, Sparkles, Workflow } from "lucide-react";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteNavbar from "../components/SiteNavbar.jsx";
import { realisticScenePhotos } from "../data/realisticPhotos.js";
const curriculumImage = realisticScenePhotos.focusedCodingLaptop;
const heroImage = realisticScenePhotos.aiEngineeringLab;
const buildImage = realisticScenePhotos.guidedMentorshipSession;
const labImage = realisticScenePhotos.teamProjectWorkshop;
import "./UncapAiSystemsEngineerPage.css";

const curriculum = [
  {
    title: "AI Engineering Foundations",
    icon: Cpu,
    description: "Build a working foundation for designing AI-powered software and understand the building blocks behind modern AI systems.",
    outcome: "Think in systems, not just prompts.",
  },
  {
    title: "Generative AI",
    icon: Sparkles,
    description: "Explore generative AI workflows and learn how to shape useful model interactions for real application needs.",
    outcome: "Turn model capabilities into product experiences.",
  },
  {
    title: "Retrieval-Augmented Generation (RAG)",
    icon: Database,
    description: "Connect language models with relevant knowledge sources and design retrieval-grounded experiences.",
    outcome: "Build context-aware AI applications.",
  },
  {
    title: "AI Agents",
    icon: Bot,
    description: "Work with agent patterns that plan and use tools to carry out clearly defined tasks.",
    outcome: "Move from a single response to a useful workflow.",
  },
  {
    title: "Multi-Agent Systems",
    icon: Orbit,
    description: "Explore how multiple specialized agents can coordinate around a larger task.",
    outcome: "Design collaborative agent systems.",
  },
  {
    title: "Cloud for AI Systems",
    icon: Cloud,
    description: "Understand the cloud foundations involved in running and connecting AI-powered applications.",
    outcome: "Prepare your system for a production-minded environment.",
  },
  {
    title: "AI Operations",
    icon: Workflow,
    description: "Learn operational thinking for observing, evaluating, and improving AI-enabled workflows.",
    outcome: "Build with iteration and reliability in mind.",
  },
  {
    title: "AI Security",
    icon: LockKeyhole,
    description: "Consider safety, privacy, and security risks when designing AI features and systems.",
    outcome: "Make responsible design part of the engineering process.",
  },
];

const deliveryStages = [
  { label: "LEARN", icon: Layers3, title: "Understand the system", copy: "AI Engineering → GenAI → RAG → AI Agents → Multi-Agent Systems → Cloud → AI Operations → AI Security" },
  { label: "BUILD", icon: Braces, title: "Make useful products", copy: "AI Applications → AI Agents → Business Automation → Production AI Systems" },
  { label: "PROVE", icon: GitBranch, title: "Show your work", copy: "Real Projects → GitHub Portfolio → AI Product Lab → Demo Day" },
];

const workExamples = [
  { title: "Knowledge assistant", tag: "RAG APPLICATION", description: "A grounded assistant experience that finds relevant information from a defined knowledge collection." },
  { title: "Task-focused AI agent", tag: "AGENT WORKFLOW", description: "An agent workflow that uses tools to complete a scoped task and report its progress." },
  { title: "Business workflow automation", tag: "AI AUTOMATION", description: "A practical automation concept that connects an AI capability to a repeatable business process." },
];

function openCourseEnquiry() {
  window.dispatchEvent(new CustomEvent("uncap:open-lead-prompt", {
    detail: { source: "Jenovate AI Systems Engineer", interest: "Jenovate AI Systems Engineer" },
  }));
}

function UncapAiSystemsEngineerPage() {
  const [activeTopic, setActiveTopic] = useState(0);
  const ActiveIcon = curriculum[activeTopic].icon;

  function handleTopicKeyDown(event, index) {
    let nextIndex = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") nextIndex = (index + 1) % curriculum.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") nextIndex = (index - 1 + curriculum.length) % curriculum.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = curriculum.length - 1;
    else return;

    event.preventDefault();
    setActiveTopic(nextIndex);
    document.getElementById(`uncap-topic-tab-${nextIndex}`)?.focus();
  }

  return (
    <div className="uncap-systems-page">
      <SiteNavbar />
      <main>
        <section className="uncap-systems-hero">
          <div className="uncap-systems-hero-grid" aria-hidden="true" />
          <div className="uncap-systems-hero-inner">
            <div className="uncap-systems-hero-copy">
              <p className="uncap-systems-kicker"><span /> Jenovate / FLAGSHIP COURSE</p>
              <h1>AI Systems<br /><span>Engineer</span></h1>
              <p className="uncap-systems-hero-title">Build the AI Workforce of 2030</p>
              <p className="uncap-systems-hero-description">Learn how to engineer AI-powered products and systems—from retrieval and agents to cloud, operations, and security.</p>
              <div className="uncap-systems-duration"><span><Check size={14} /> 4 Months</span><i /><span>Live Training + AI Product Lab</span></div>
              <div className="uncap-systems-price-card" aria-label="Course price: 60,000 Indian rupees">
                <div><span>PROGRAM FEE</span><small>4-month learning experience</small></div>
                <strong>₹60,000</strong>
              </div>
              <div className="uncap-systems-actions">
                <button type="button" onClick={openCourseEnquiry} className="uncap-systems-button is-accent">Enquire about the program <ArrowRight size={16} /></button>
                <a href="#uncap-curriculum" className="uncap-systems-button is-outline">Discover the curriculum <ArrowDown size={15} /></a>
              </div>
              <p className="uncap-systems-disclaimer">A four-month learning program. Details and schedules are confirmed by the Jenovate team.</p>
            </div>
            <div className="uncap-systems-hero-art" aria-label="AI engineering course visual">
              <div className="uncap-systems-art-image"><img src={heroImage} alt="A young professional looking toward a modern business district" /><div className="uncap-systems-art-shade" /></div>
              <div className="uncap-systems-art-orbit orbit-one" aria-hidden="true" />
              <div className="uncap-systems-art-orbit orbit-two" aria-hidden="true" />
              <div className="uncap-systems-art-center"><Bot size={31} /><span>AI SYSTEM<br />DESIGN</span></div>
              <div className="uncap-systems-art-node node-one"><Database size={13} /><span>RAG</span></div>
              <div className="uncap-systems-art-node node-two"><Workflow size={13} /><span>AGENTS</span></div>
              <div className="uncap-systems-art-node node-three"><ShieldCheck size={13} /><span>SECURE</span></div>
              <div className="uncap-systems-art-tag"><span className="uncap-systems-live-dot" /> THINK · BUILD · ITERATE</div>
            </div>
          </div>
          <div className="uncap-systems-flow" aria-label="Learn, Build, Prove course flow">
            {deliveryStages.map(({ label, icon: Icon, title, copy }, index) => (
              <div className="uncap-systems-flow-item" key={label}>
                <div className="uncap-systems-flow-top"><span>{label}</span><Icon size={18} /></div>
                <h2>{title}</h2>
                <p>{copy}</p>
                {index < deliveryStages.length - 1 && <ChevronRight className="uncap-systems-flow-arrow" size={18} aria-hidden="true" />}
              </div>
            ))}
          </div>
        </section>

        <section id="uncap-curriculum" className="uncap-systems-curriculum">
          <div className="uncap-systems-section-heading">
            <p className="uncap-systems-eyebrow">THE LEARNING ROADMAP</p>
            <h2>Eight steps. One connected system.</h2>
            <p>Explore the core topics in the AI Systems Engineer learning journey.</p>
          </div>
          <div className="uncap-systems-roadmap">
            <div className="uncap-systems-topic-list" role="tablist" aria-label="Curriculum topics" aria-orientation="vertical">
              {curriculum.map(({ title, icon: Icon }, index) => (
                <button
                  type="button"
                  role="tab"
                  id={`uncap-topic-tab-${index}`}
                  aria-selected={activeTopic === index}
                  aria-controls="uncap-topic-panel"
                  className={`uncap-systems-topic ${activeTopic === index ? "is-active" : ""}`}
                  key={title}
                  onClick={() => setActiveTopic(index)}
                  onKeyDown={(event) => handleTopicKeyDown(event, index)}
                  tabIndex={activeTopic === index ? 0 : -1}
                >
                  <span className="uncap-systems-topic-index">{String(index + 1).padStart(2, "0")}</span>
                  <Icon size={17} />
                  <span>{title}</span>
                  <ChevronRight size={15} className="uncap-systems-topic-chevron" />
                </button>
              ))}
            </div>
            <article className="uncap-systems-topic-panel" id="uncap-topic-panel" role="tabpanel" aria-labelledby={`uncap-topic-tab-${activeTopic}`}>
              <div className="uncap-systems-topic-panel-visual">
                <img src={curriculumImage} alt="" loading="lazy" />
                <div className="uncap-systems-topic-panel-overlay" />
                <span className="uncap-systems-topic-panel-count">MODULE {String(activeTopic + 1).padStart(2, "0")} / 08</span>
                <span className="uncap-systems-topic-panel-icon"><ActiveIcon size={22} /></span>
              </div>
              <div className="uncap-systems-topic-panel-copy">
                <p className="uncap-systems-eyebrow">CURRICULUM FOCUS</p>
                <h3>{curriculum[activeTopic].title}</h3>
                <p>{curriculum[activeTopic].description}</p>
                <div className="uncap-systems-outcome"><Sparkles size={15} /><span>{curriculum[activeTopic].outcome}</span></div>
                <div className="uncap-systems-topic-progress" aria-label={`${activeTopic + 1} of ${curriculum.length} topics`}>
                  {curriculum.map((topic, index) => <span key={topic.title} className={index <= activeTopic ? "is-complete" : ""} />)}
                </div>
              </div>
            </article>
          </div>
        </section>

        <section className="uncap-systems-build">
          <div className="uncap-systems-section-heading is-light">
            <p className="uncap-systems-eyebrow">ENGINEER WITH INTENT</p>
            <h2>Build AI that does more than talk.</h2>
            <p>Apply the learning journey to product ideas, agent workflows, and practical automation concepts.</p>
          </div>
          <div className="uncap-systems-build-layout">
            <div className="uncap-systems-build-image">
              <img src={buildImage} alt="A student planning and working through a focused project" loading="lazy" />
              <div className="uncap-systems-build-image-label"><span>Jenovate / BUILD STUDIO</span><strong>From concept<br />to working demo.</strong></div>
            </div>
            <div className="uncap-systems-work-grid">
              {workExamples.map(({ title, tag, description }, index) => (
                <article key={title} className="uncap-systems-work-card">
                  <div className="uncap-systems-work-head"><span>{tag}</span><span>0{index + 1}</span></div>
                  <div className="uncap-systems-mini-ui" aria-hidden="true">
                    <span /><span /><span /><i />
                  </div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <div className="uncap-systems-work-footer"><Code2 size={13} /> PRODUCT THINKING <ArrowRight size={13} /></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="uncap-systems-lab">
          <div className="uncap-systems-lab-copy">
            <p className="uncap-systems-eyebrow">THE AI PRODUCT LAB</p>
            <h2>Build with a product mindset.</h2>
            <p>Bring system design, AI capabilities, and user needs together in a focused product lab. Shape an idea, build iteratively, and prepare a demo of what you’ve made.</p>
            <ul>
              <li><Check size={15} /> Explore a problem and define a useful scope</li>
              <li><Check size={15} /> Connect AI components into an application flow</li>
              <li><Check size={15} /> Iterate on the product and prepare a demonstration</li>
            </ul>
            <a href="#uncap-projects" className="uncap-systems-text-link">See what you’ll build <ArrowRight size={15} /></a>
          </div>
          <div className="uncap-systems-lab-visual">
            <img src={labImage} alt="A learner studying and developing ideas at a laptop" loading="lazy" />
            <div className="uncap-systems-lab-screen">
              <div className="uncap-systems-screen-bar"><span /><span /><span /><small>PRODUCT LAB / WORKSPACE</small></div>
              <div className="uncap-systems-screen-body">
                <div className="uncap-systems-screen-sidebar"><i /><i /><i /><i /></div>
                <div className="uncap-systems-screen-main"><b /><i /><i /><span><Sparkles size={13} /> Prototype flow</span><i /><i /></div>
              </div>
              <div className="uncap-systems-screen-footer"><span><span className="uncap-systems-live-dot" /> ITERATION IN PROGRESS</span><span>BUILD 01</span></div>
            </div>
          </div>
        </section>

        <section id="uncap-projects" className="uncap-systems-proof">
          <div className="uncap-systems-section-heading">
            <p className="uncap-systems-eyebrow">MAKE YOUR WORK VISIBLE</p>
            <h2>Build. Document. Demonstrate.</h2>
            <p>Finish with practical work you can walk through and explain.</p>
          </div>
          <div className="uncap-systems-proof-grid">
            <article><span className="uncap-systems-proof-icon"><Braces size={20} /></span><p>01 / APPLY</p><h3>Real Projects</h3><span>Practice translating AI concepts into working project ideas.</span></article>
            <article><span className="uncap-systems-proof-icon"><GitBranch size={20} /></span><p>02 / DOCUMENT</p><h3>GitHub Portfolio</h3><span>Organize and present your project work in a portfolio repository.</span></article>
            <article><span className="uncap-systems-proof-icon"><Sparkles size={20} /></span><p>03 / SHARE</p><h3>Demo Day</h3><span>Prepare a clear walkthrough to share the product and decisions behind it.</span></article>
          </div>
        </section>

        <section className="uncap-systems-final-cta">
          <div className="uncap-systems-final-glow" aria-hidden="true" />
          <p className="uncap-systems-eyebrow">YOUR NEXT BUILD STARTS HERE</p>
          <h2>Think in systems.<br /><span>Build what’s next.</span></h2>
          <p>Explore the four-month AI Systems Engineer learning experience with Jenovate.</p>
          <div className="uncap-systems-actions">
            <button type="button" onClick={openCourseEnquiry} className="uncap-systems-button is-accent">Request program details <ArrowRight size={16} /></button>
            <a href="#uncap-curriculum" className="uncap-systems-button is-outline">Review curriculum <ArrowDown size={15} /></a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default UncapAiSystemsEngineerPage;
