import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import cloudUrl from "../assets/rain-cloud.png";
import "./SiteWeather.css";

const occupied = [
  "header", "nav", "footer", "h1", "h2", "h3", "h4", "p", "li", "label",
  "a", "button", "input", "select", "textarea", "form", "video", "img",
  "svg", "article", "table", "iframe", "details", "[role=dialog]",
  "[class*=card i]", "[class*=badge i]", "[class*=marquee i]",
  "[contenteditable=true]", ".hero-footer", ".review-line", ".landing-sky",
].join(",");

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function findPockets(layer, pathname) {
  const origin = layer.getBoundingClientRect();
  const width = layer.clientWidth;
  const height = document.getElementById("root").offsetHeight;
  const boxes = [];
  function record(rect) {
    if (rect.width && rect.height) boxes.push({
    left: rect.left - origin.left - 10, right: rect.right - origin.left + 10,
    top: rect.top - origin.top - 26, bottom: rect.bottom - origin.top + 26,
    });
  }
  const root = document.getElementById("root");
  root.querySelectorAll(occupied).forEach(el => {
    if (!layer.contains(el)) record(el.getBoundingClientRect());
  });
  // Captions and inline copy can also live directly inside generic containers.
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent.trim() || node.parentElement.closest(occupied + ",script,style")) continue;
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) record(rect);
  }
  const seed = Array.from(pathname).reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0), 7);
  const random = randomSequence(seed);
  const placements = [];
  const compact = width < 760;
  const sky = root.querySelector(".landing-sky")?.getBoundingClientRect();
  const partners = root.querySelector(".community-section");
  const otherPartners = partners?.querySelector(".is-other-partners");
  let start = sky ? sky.bottom - origin.top : 0;
  if (partners && otherPartners && width > 980) {
    const section = partners.getBoundingClientRect();
    const headingTop = section.top - origin.top;
    const logoRow = otherPartners.querySelector(".community-other-partners") ?? otherPartners;
    const logoTop = logoRow.getBoundingClientRect().top - origin.top;
    // Anchor these clouds to their section so they scroll alongside the two headings.
    for (const [center, top, fraction, seed] of [
      [.085, headingTop + 12, .135, 421],
      [.795, headingTop + 26, .15, 723],
      [.09, logoTop, .115, 916],
      [.73, section.bottom - origin.top - Math.min(95, width * .05), .105, 1231],
    ]) {
      const size = Math.min(245, width * fraction);
      placements.push({ x: center * width - size / 2 - 18, top, size, seed });
    }
    const showcase = root.querySelector(".uncap-ai-showcase-shell");
    start = showcase ? showcase.getBoundingClientRect().top - origin.top + 110 : section.bottom - origin.top;
  }
  const band = sky ? (compact ? 260 : 210) : (compact ? 350 : 300);
  for (let y = start; y < height; y += band) {
    const nearby = boxes.filter(b => b.bottom > y && b.top < y + band + 210);
    for (let attempt = 0; attempt < 85; attempt++) {
      const size = (compact ? 72 : 106) + random() * (compact ? 50 : 120);
      const w = size + 36;
      const h = size * .82 + 14;
      const x = random() * (width - w);
      const top = y + random() * band;
      if (top + h > height || nearby.some(b => x < b.right && x + w > b.left && top < b.bottom && top + h > b.top)) continue;
      if (placements.some(p => Math.abs(p.x - x) < size * 1.5 && Math.abs(p.top - top) < h * 1.6)) continue;
      placements.push({ x, top, size, seed: Math.floor(random() * 1e8) });
      break;
    }
  }
  return placements;
}

function makeCloud({ x, top, size, seed }) {
  const random = randomSequence(seed);
  const group = document.createElement("div");
  group.className = "weather-pocket";
  Object.assign(group.style, { left: x + "px", top: top + "px", width: size + 36 + "px", height: size * .82 + 14 + "px" });
  const cloud = new Image();
  cloud.src = cloudUrl;
  cloud.alt = "";
  cloud.style.setProperty("--flip", random() < .5 ? -1 : 1);
  group.style.setProperty("--period", 13 + random() * 12 + "s");
  group.style.setProperty("--offset", -random() * 15 + "s");
  group.append(cloud);
  for (let i = 0; i < Math.ceil(size / 8); i++) {
    const drop = document.createElement("i");
    drop.style.left = 19 + random() * 63 + "%";
    drop.style.height = 4 + random() * 5 + "px";
    drop.style.animationDuration = .85 + random() * .65 + "s";
    drop.style.animationDelay = -random() * 3 + "s";
    drop.style.setProperty("--fall", size * (.24 + random() * .17) + "px");
    group.append(drop);
  }
  return group;
}

export function LandingSky() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const layer = ref.current;
    const observer = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = layer;
      // Relative positions from the reference composition. Edge clouds bleed off the page.
      const desktop = [[-.025,.09,.172],[.396,.13,.157],[.812,.09,.16],
        [.36,.58,.13],[-.075,.72,.15],[.817,.75,.205]];
      const mobile = [[-.06,.012,.31],[.73,.035,.29],[.81,.84,.22]];
      layer.replaceChildren(...(w > 980 ? desktop : mobile).map(([x,y,size], index) => {
        const cloud = makeCloud({ x: x*w, top: y*h, size: size*w, seed: 3941 + index*718 });
        cloud.classList.add("in-view");
        return cloud;
      }));
    });
    observer.observe(layer);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className="landing-sky" aria-hidden="true" />;
}
export default function SiteWeather() {
  const ref = useRef(null);
  const { pathname, search } = useLocation();
  useLayoutEffect(() => {
    const layer = ref.current;
    const root = document.getElementById("root");
    let timer;
    let active = true;
    let lastLayout;
    const visibility = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle("in-view", entry.isIntersecting));
    });
    function arrange() {
      if (!active) return;
      const placements = findPockets(layer, pathname);
      const signature = JSON.stringify(placements);
      if (signature === lastLayout) return;
      lastLayout = signature;
      const clouds = placements.map(makeCloud);
      visibility.disconnect();
      layer.replaceChildren(...clouds);
      clouds.forEach(cloud => visibility.observe(cloud));
    }
    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(arrange, 100);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    const mutations = new MutationObserver(records => {
      if (records.some(r => !layer.contains(r.target))) schedule();
    });
    mutations.observe(root, { childList: true, characterData: true, subtree: true });
    // Ignore loads from our own texture when scheduling another layout.
    function onLoad(event) { if (!layer.contains(event.target)) schedule(); }
    root.addEventListener("load", onLoad, true);
    document.fonts.ready.then(() => { if (active) schedule(); });
    arrange();
    return () => {
      active = false;
      clearTimeout(timer);
      resize.disconnect();
      mutations.disconnect();
      visibility.disconnect();
      root.removeEventListener("load", onLoad, true);
      layer.replaceChildren();
    };
  }, [pathname, search]);
  return <div ref={ref} className="site-weather" aria-hidden="true" />;
}
