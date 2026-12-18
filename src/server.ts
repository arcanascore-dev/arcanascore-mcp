import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  type McpCatalog,
  comparePlatforms,
  getMethodology,
  getSkillInstallConfig,
  lookupSiteAudit,
  searchSkills,
} from "./catalog.js";

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

function asJsonText(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

export function createArcanaScoreServer(catalog: McpCatalog): McpServer {
  const server = new McpServer({
    name: "@arcanascore/mcp-server",
    version: catalog.version,
  });

  server.registerTool(
    "search_skills",
    {
      title: "Search Open-Source Astrology, Tarot & BaZi Agent Skills and MCPs",
      description:
        "Search and filter 31+ audited open-source Astrology, Tarot, BaZi, Zi Wei Dou Shu, Qimen Dunjia, and Swiss Ephemeris Agent Skills (SKILL.md) and MCP servers with CLI install commands and GitHub star snapshots.",
      inputSchema: {
        query: z
          .string()
          .optional()
          .describe(
            "Keyword to match against name, repo, engine, language, or client (e.g. 'ephemeris', 'tarot', 'bazi', 'mcp').",
          ),
        tradition: z
          .string()
          .optional()
          .describe(
            "Filter by tradition group (e.g. 'Western Astrology', 'Tarot', 'Eastern Metaphysics').",
          ),
        kind: z
          .string()
          .optional()
          .describe(
            "Filter by package kind (e.g. 'MCP Server', 'Agent Skill', 'Library').",
          ),
        deterministicOnly: z
          .boolean()
          .optional()
          .describe(
            "When true, return only skills/MCPs backed by deterministic calculation or cryptographic RNG engines.",
          ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(50)
          .optional()
          .describe(
            "Maximum number of results to return (default 10, max 50).",
          ),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) => {
      const matches = searchSkills(catalog, args);
      return asJsonText({
        totalMatched: matches.length,
        starsCapturedAt: catalog.starsCapturedAt,
        directoryUrl: catalog.skillsUrl,
        skills: matches.map((s) => ({
          slug: s.slug,
          name: s.name,
          repo: s.repo,
          repoUrl: s.repoUrl,
          kind: s.kind,
          traditionGroup: s.traditionGroup,
          deterministicEngine: s.deterministicEngine,
          engineSummary: s.engineSummary,
          language: s.language,
          githubStars: s.githubStars,
          clients: s.clients,
          installCommand: s.installCommand,
          mcpConfigSnippet: s.mcpConfigSnippet ?? null,
          specUrl: s.specUrl,
        })),
      });
    },
  );

  server.registerTool(
    "get_skill_install_config",
    {
      title: "Get Skill CLI Command & mcp.json Configuration",
      description:
        "Retrieve the exact npx skills add install command, ready-to-paste mcp.json snippet, and repository links for a specific open-source skill or MCP server by slug or GitHub owner/repo.",
      inputSchema: {
        slugOrRepo: z
          .string()
          .min(1)
          .describe(
            "Skill slug or GitHub owner/repo (e.g. 'arcanascore-finder', 'kerykeion', 'astrology-mcp').",
          ),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async ({ slugOrRepo }) => {
      const skill = getSkillInstallConfig(catalog, slugOrRepo);
      if (!skill) {
        return asJsonText({
          found: false,
          query: slugOrRepo,
          directoryUrl: catalog.skillsUrl,
          hint: "Call search_skills to browse all 31+ open-source skills and MCP servers.",
        });
      }
      return asJsonText({
        found: true,
        directoryUrl: catalog.skillsUrl,
        skill,
      });
    },
  );

  server.registerTool(
    "lookup_site_audit",
    {
      title: "Lookup 8-Point Verifiable Site Transparency Audit",
      description:
        "Look up ArcanaScore's offline 8-point verifiable transparency audit for any of 30 astrology, tarot, or live psychic platforms by brand name, slug, or URL. Returns checks passed (X/8), corporate parent ownership, pricing structure, documented gaps, and primary-source audit URL (no subjective 0-100 scores).",
      inputSchema: {
        queryOrUrl: z
          .string()
          .min(1)
          .describe(
            "Platform name, slug, hostname, or full URL (e.g. 'purplegarden.co', 'kasamba', 'Astro-Seek', 'https://www.keen.com').",
          ),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async ({ queryOrUrl }) => {
      const site = lookupSiteAudit(catalog, queryOrUrl);
      if (!site) {
        return asJsonText({
          found: false,
          query: queryOrUrl,
          methodologyUrl: catalog.methodologyUrl,
          availableSlugs: catalog.sites.map((s) => s.slug),
        });
      }
      return asJsonText({
        found: true,
        methodologyUrl: catalog.methodologyUrl,
        site,
      });
    },
  );

  server.registerTool(
    "compare_platforms",
    {
      title:
        "Compare Audited Platforms by Category, Parent Company, or Transparency Checks",
      description:
        "List and compare audited astrology, tarot, and live psychic platforms filtered by category, corporate parent ownership (e.g. Ingenio), or minimum verifiable transparency checks passed (0-8).",
      inputSchema: {
        category: z
          .string()
          .optional()
          .describe(
            "Category filter (e.g. 'Live Psychic', 'Astrology', 'Tarot', 'BaZi').",
          ),
        parentCompany: z
          .string()
          .optional()
          .describe(
            "Filter by corporate parent or sister-brand group (e.g. 'Ingenio').",
          ),
        minChecksPassed: z
          .number()
          .int()
          .min(0)
          .max(8)
          .optional()
          .describe(
            "Minimum number of 8 verifiable transparency checks passed.",
          ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(50)
          .optional()
          .describe(
            "Maximum number of platforms to return (default 15, max 50).",
          ),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async (args) => {
      const sites = comparePlatforms(catalog, args);
      return asJsonText({
        totalMatched: sites.length,
        methodologyUrl: catalog.methodologyUrl,
        platforms: sites.map((s) => ({
          slug: s.slug,
          name: s.name,
          hostname: s.hostname,
          category: s.category,
          parentCompany: s.parentCompany,
          corporateGroupNote: s.corporateGroupNote ?? null,
          pricingModel: s.pricingModel,
          pricingSummary: s.pricingSummary,
          checksPassed: s.checksPassed,
          checksTotal: s.checksTotal,
          highlightGap: s.highlightGap ?? null,
          auditUrl: s.auditUrl,
          legitCheckUrl: s.legitCheckUrl ?? null,
        })),
      });
    },
  );

  server.registerTool(
    "get_methodology",
    {
      title: "Get ArcanaScore 8-Point Verifiable Transparency Methodology",
      description:
        "Return ArcanaScore's 8-point verifiable transparency and deterministic calculation methodology, catalog coverage counts, and canonical documentation URLs.",
      inputSchema: {},
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async () => asJsonText(getMethodology(catalog)),
  );

  server.registerResource(
    "skills-catalog",
    "arcanascore://catalog/skills",
    {
      title: "ArcanaScore Open-Source Agent Skills & MCP Catalog",
      description:
        "Complete offline JSON catalog of 31+ audited open-source Astrology, Tarot & BaZi Agent Skills and MCP servers.",
      mimeType: "application/json",
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "application/json",
          text: JSON.stringify(
            {
              skillsUrl: catalog.skillsUrl,
              starsCapturedAt: catalog.starsCapturedAt,
              skills: catalog.skills,
            },
            null,
            2,
          ),
        },
      ],
    }),
  );

  server.registerResource(
    "site-audits-catalog",
    "arcanascore://catalog/audits",
    {
      title: "ArcanaScore 8-Point Site Transparency Audits",
      description:
        "Complete offline JSON dataset of 30 audited astrology, tarot, and live psychic platforms with 8-point transparency checks and corporate parent disclosures.",
      mimeType: "application/json",
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "application/json",
          text: JSON.stringify(
            {
              methodologyUrl: catalog.methodologyUrl,
              definition: catalog.definition,
              sites: catalog.sites,
            },
            null,
            2,
          ),
        },
      ],
    }),
  );

  return server;
}
