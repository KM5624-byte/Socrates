export const sections = [
  { id: "overview", label: "Overview", group: "Investigate", description: "Evidence-driven intelligence on artificial intelligence, labor markets, and regulatory change." },
  { id: "regulations", label: "Policy Intelligence", group: "Investigate", description: "Examine the timing, scope, and primary evidence behind regulatory milestones." },
  { id: "labor", label: "Labor Market Intelligence", group: "Investigate", description: "Explore monthly labor-market estimates and export a versioned selection." },
  { id: "hiring", label: "AI Hiring Transparency", group: "Investigate", description: "Follow automated hiring disclosure requirements and implementation evidence." },
  { id: "impact", label: "Policy Impact Lab", group: "Analyze", description: "Align policy milestones with published outcomes and assess the evidence for identification." },
  { id: "research", label: "Research Workbench", group: "Analyze", description: "Run descriptive and diagnostic methods on versioned data." },
  { id: "global", label: "Global Comparisons", group: "Analyze", description: "Compare harmonized annual indicators with the United States as the reference." },
  { id: "catalog", label: "Data Catalog", group: "Resources", description: "Find datasets and inspect their publisher, coverage, validation, and reuse terms." },
  { id: "publications", label: "Publications", group: "Resources", description: "Find research protocols and check publication coverage." },
  { id: "methods", label: "Methodology", group: "Resources", description: "Understand data collection, statistical interpretation, and analytical limits." },
] as const;

export type Section = typeof sections[number]["id"];
export type SearchQuery = Record<string, string | string[] | undefined>;
export type Search = Promise<SearchQuery>;
