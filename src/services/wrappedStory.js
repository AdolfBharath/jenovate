// Published campaign figures. Keep these separate from live LMS activity.
export const story = [
  { label: "Our year together", alt: "Jenovate Wrapped 2026 — 365 days of learning, building & growing together. Featuring Our vibe and The Jenovate Crew.", caption: "The Jenovate crew", photo: [118,218,158,85,3] },
  { label: "Our journey", alt: "Our Journey — It all started here. We started with no fancy office. No huge team. Big vision, real work, Founder & CEO, and Building together.", },
  { label: "Our community", value: 2000, plus: true, accent: "learners", alt: "Our Community — 2,000+ learners. One shared curiosity. A growing community.", },
  { label: "Time invested", value: 8640, accent: "hours", alt: "Time Invested — 8,640 hours spent learning, practicing & building. Consistency wins.", },
  { label: "Skills built", value: 25, plus: true, accent: "courses", alt: "Skills Built — 25+ courses. Countless new skills. Real-world learning across AI, Full Stack, IoT, Data, Design, and Business.", },
  { label: "Live moments", value: 5000, plus: true, accent: "sessions", alt: "Live Moments — 5,000+ sessions conducted. Thousands of aha moments. Packed rooms & energy.", },
  { label: "The people", value: 60, plus: true, accent: "mentors", alt: "The People — 60+ mentors. They guided, pushed, and made it happen.", },
  { label: "One community", value: 200, plus: true, accent: "batches", alt: "One Community — 200+ batches. Different journeys. Shared ambitions. Every cohort left its mark.", },
  { label: "Campus network", value: 25, plus: true, accent: "college partners", alt: "Campus Network — 25+ college partners. Bridging classrooms and real careers across 25+ campuses.", },
  { label: "Hands-on learning", value: 20, plus: true, accent: "workshops", alt: "Hands-On Learning — 20+ workshops done. Real projects. Live rooms. Learning by doing.", },
  { label: "Behind the scenes", alt: "Behind The Scenes — We celebrated the people. Laughs, cake & late nights, pizza breaks, game nights, and team energy.", },
  { label: "The next chapter", alt: "2027, We're Coming. The next chapter starts now. Thank you for building with us. jenovate.in", },
].map((slide, i) => ({ ...slide, src: '/images/wrapped/slides/slide-' + String(i + 1).padStart(2, '0') + '.jpg?v=3' }));

export function displayValue(slide, value = slide.value) {
  return value.toLocaleString("en-US") + (slide.plus ? "+" : "");
}

export const cardMetrics = story.filter(item => item.value && !item.milestone);
