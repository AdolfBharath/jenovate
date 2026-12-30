import { companyInfo, launchpadPlans } from "../data/jenovateData.js";
import { allCourses } from "../data/programs.js";

let registered = false;

/**
 * Registers read-only WebMCP tools for in-browser AI agents when
 * `navigator.modelContext.registerTool` is available.
 */
export function registerWebMcpTools() {
  if (registered) return;
  if (typeof navigator === "undefined") return;
  const ctx = navigator.modelContext;
  if (!ctx || typeof ctx.registerTool !== "function") return;

  registered = true;

  const tools = [
    {
      name: "search_courses",
      description: "Search Jenovate courses and career programs by keyword or category.",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Keyword to search in course titles or descriptions (e.g. AI, Python, Finance).",
          },
          category: {
            type: "string",
            description: "Optional category filter.",
          },
        },
      },
      execute: async (input = {}) => {
        const q = String(input?.query || "").trim().toLowerCase();
        const cat = String(input?.category || "").trim().toLowerCase();
        const matches = allCourses
          .filter((c) => {
            const matchQ =
              !q ||
              c.title.toLowerCase().includes(q) ||
              (c.category || "").toLowerCase().includes(q) ||
              (c.description || "").toLowerCase().includes(q);
            const matchCat = !cat || (c.category || "").toLowerCase().includes(cat);
            return matchQ && matchCat;
          })
          .slice(0, 12)
          .map((c) => ({
            id: c.id,
            title: c.title,
            category: c.category,
            duration: c.duration || "Self-paced / Live cohort",
            url: `${companyInfo.siteUrl}/programs/${c.id}`,
          }));
        return { count: matches.length, courses: matches };
      },
    },
    {
      name: "get_launchpad_plans",
      description: "Get Jenovate Launchpad Basics, Pro, and Advanced plans with pricing and inclusions.",
      inputSchema: {
        type: "object",
        properties: {},
      },
      execute: async () => ({
        url: `${companyInfo.siteUrl}/launchpad`,
        plans: launchpadPlans.map((p) => ({
          id: p.id,
          name: p.fullName || p.title,
          tagline: p.tagline,
          priceInr: p.priceInr,
          priceUsd: p.priceUsd,
          duration: p.duration,
          tracksCount: p.tracksCount,
          projectsCount: p.projectsCount,
        })),
      }),
    },
    {
      name: "get_contact_info",
      description: "Get Jenovate's official address, phone number, WhatsApp link, and website URL.",
      inputSchema: {
        type: "object",
        properties: {},
      },
      execute: async () => ({
        brandName: companyInfo.brandName,
        legalEntity: companyInfo.legalEntity,
        website: companyInfo.siteUrl,
        phone: companyInfo.phoneDisplay,
        whatsappUrl: companyInfo.whatsappBaseUrl,
        address: companyInfo.address,
      }),
    },
  ];

  for (const tool of tools) {
    try {
      ctx.registerTool(tool);
    } catch {
      // Ignore duplicate registration or unsupported host errors.
    }
  }
}
