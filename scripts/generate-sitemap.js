import { mkdir, writeFile } from "node:fs/promises";
import { careerPacks } from "../src/data/careerPacks.js";
import { allCourses } from "../src/data/programs.js";

const siteUrl = "https://jenovate.in";
const staticPaths = [
  "/",
  "/about",
  "/launchpad",
  "/mentors",
  "/testimonials",
  "/contact",
  "/campus-ambassador",
  "/courses",
  "/courses/uncap-ai-systems-engineer",
  "/career-packs",
  "/make-your-own-pack",
  "/privacy-policy",
  "/terms-of-service",
  "/refund-policy",
];
const paths = [
  ...staticPaths,
  ...allCourses.map((course) => `/programs/${course.id}`),
  ...careerPacks.map((pack) => `/career-pack/${pack.id}`),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${siteUrl}${path === "/" ? "/" : path}</loc></url>`).join("\n")}
</urlset>
`;

await mkdir(new URL("../public/", import.meta.url), { recursive: true });
await writeFile(new URL("../public/sitemap.xml", import.meta.url), sitemap, "utf8");