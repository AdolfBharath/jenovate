// Published campaign figures. Keep these separate from live LMS activity.
export const story = [
  { label: "Our year together", alt: "Jenovate Wrapped 2026 — 365 days of learning, building & growing together. Featuring Our vibe and The Jenovate Crew.", caption: "The Jenovate crew", photo: [118,218,158,85,3] },
  { label: "Our journey", alt: "Our Journey — It all started here. We started with no fancy office. No huge team.", },
  { label: "Our community", value: 1280, accent: "learners", alt: "Our Community — 1,280 learners. One shared curiosity. A growing community.", },
  { label: "Time invested", value: 8640, accent: "hours", alt: "Time Invested — 8,640 hours spent learning, practicing & building. Consistency wins.", },
  { label: "Skills built", value: 18, accent: "courses", alt: "Skills Built — 18 courses. Countless new skills. Real-world learning across AI, Full Stack, IoT, Data, Design, and Business.", },
  { label: "Live moments", value: 420, accent: "sessions", alt: "Live Moments — 420 sessions. Thousands of aha moments. Packed rooms & energy.", },
  { label: "The people", value: 60, plus: true, accent: "mentors", alt: "The People — 60+ mentors. They guided, pushed, and made it happen.", },
  { label: "One community", value: 16, accent: "batches", alt: "One Community — 16 batches. Different journeys. Shared ambitions. Every cohort left its mark.", },
  { label: "Real milestones", value: 620, plus: true, accent: "certificates", alt: "Real Milestones — 620+ certificates. Effort turned into achievement. Earned with grit.", },
  { label: "The moment we crossed", milestone: true, value: 1000, plus: true, accent: "learners", alt: "Biggest Milestone — 1,000+ learners reached. One became many. And we're just getting started.", },
  { label: "Behind the scenes", alt: "Behind The Scenes — We celebrated the people. Laughs, cake & late nights, pizza breaks, game nights, and festive days.", },
  { label: "The next chapter", alt: "2027, We're Coming. The next chapter starts now. Thank you for building with us. jenovate.in", },
].map((slide, i) => ({ ...slide, src: '/images/wrapped/slides/slide-' + String(i + 1).padStart(2, '0') + '.jpg?v=2' }));

export function displayValue(slide, value = slide.value) {
  return value.toLocaleString("en-US") + (slide.plus ? "+" : "");
}

export const cardMetrics = story.filter(item => item.value && !item.milestone);
