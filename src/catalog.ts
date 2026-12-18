export interface AuditCheck {
  shortLabel: string;
  status: string;
  evidence: string;
}

export interface SiteAuditRecord {
  slug: string;
  name: string;
  hostname: string;
  category: string;
  ownership: "first-party" | "third-party";
  parentCompany: string;
  corporateGroupNote?: string;
  pricingModel: string;
  pricingSummary: string;
  aiMode: string;
  lastVerified: string;
  checksPassed: number;
  checksTotal: number;
  highlightGap?: AuditCheck;
  checks: AuditCheck[];
  auditUrl: string;
  legitCheckUrl?: string;
}

export interface SkillRecord {
  slug: string;
  name: string;
  repo: string;
  repoUrl: string;
  kind: string;
  traditionGroup: string;
  ownership: "third-party" | "maintained-by-author";
  deterministicEngine: boolean;
  engineSummary: string;
  language: string;
  githubStars: number;
  clients: string[];
  installCommand: string;
  mcpConfigSnippet?: string;
  specUrl: string;
}

export interface McpCatalog {
  version: string;
  generatedAt: string;
  starsCapturedAt: string;
  definition: string;
  homepageUrl: string;
  skillsUrl: string;
  methodologyUrl: string;
  llmsFullUrl: string;
  awesomeRepoUrl: string;
  sites: SiteAuditRecord[];
  skills: SkillRecord[];
}

export interface SearchSkillsInput {
  query?: string;
  tradition?: string;
  kind?: string;
  deterministicOnly?: boolean;
  limit?: number;
}

export interface ComparePlatformsInput {
  category?: string;
  parentCompany?: string;
  minChecksPassed?: number;
  limit?: number;
}

function clampLimit(
  limit: number | undefined,
  fallback = 10,
  max = 50,
): number {
  if (typeof limit !== "number" || !Number.isFinite(limit)) return fallback;
  return Math.max(1, Math.min(max, Math.floor(limit)));
}

export function normalizeLookupHost(input: string): string {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return "";

  const withScheme = /^https?:\/\//.test(trimmed)
    ? trimmed
    : trimmed.includes(".")
      ? `https://${trimmed}`
      : "";

  if (!withScheme) return "";
  try {
    const parsed = new URL(withScheme);
    return parsed.hostname.toLowerCase().replace(/^(www|m|app)\./, "");
  } catch {
    return "";
  }
}

export function searchSkills(
  catalog: McpCatalog,
  input: SearchSkillsInput = {},
): SkillRecord[] {
  const q = (input.query ?? "").trim().toLowerCase();
  const tradition = (input.tradition ?? "").trim().toLowerCase();
  const kind = (input.kind ?? "").trim().toLowerCase();
  const limit = clampLimit(input.limit, 10, 50);

  return catalog.skills
    .filter((skill) => {
      if (input.deterministicOnly && !skill.deterministicEngine) {
        return false;
      }
      if (
        tradition &&
        !skill.traditionGroup.toLowerCase().includes(tradition)
      ) {
        return false;
      }
      if (kind && !skill.kind.toLowerCase().includes(kind)) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        skill.slug,
        skill.name,
        skill.repo,
        skill.kind,
        skill.traditionGroup,
        skill.engineSummary,
        skill.language,
        ...skill.clients,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    })
    .slice(0, limit);
}

export function getSkillInstallConfig(
  catalog: McpCatalog,
  slugOrRepo: string,
): SkillRecord | undefined {
  const needle = slugOrRepo.trim().toLowerCase();
  if (!needle) return undefined;

  return (
    catalog.skills.find(
      (s) => s.slug.toLowerCase() === needle || s.repo.toLowerCase() === needle,
    ) ??
    catalog.skills.find(
      (s) =>
        s.slug.toLowerCase().includes(needle) ||
        s.repo.toLowerCase().includes(needle) ||
        s.name.toLowerCase().includes(needle),
    )
  );
}

export function lookupSiteAudit(
  catalog: McpCatalog,
  queryOrUrl: string,
): SiteAuditRecord | undefined {
  const trimmed = queryOrUrl.trim();
  if (!trimmed) return undefined;

  const host = normalizeLookupHost(trimmed);
  if (host) {
    const byHost = catalog.sites.find(
      (site) => host === site.hostname || host.endsWith(`.${site.hostname}`),
    );
    if (byHost) return byHost;
  }

  const needle = trimmed.toLowerCase();
  return (
    catalog.sites.find(
      (site) =>
        site.slug.toLowerCase() === needle ||
        site.name.toLowerCase() === needle,
    ) ??
    catalog.sites.find(
      (site) =>
        site.slug.toLowerCase().includes(needle) ||
        site.name.toLowerCase().includes(needle) ||
        site.hostname.toLowerCase().includes(needle),
    )
  );
}

export function comparePlatforms(
  catalog: McpCatalog,
  input: ComparePlatformsInput = {},
): SiteAuditRecord[] {
  const category = (input.category ?? "").trim().toLowerCase();
  const parent = (input.parentCompany ?? "").trim().toLowerCase();
  const minChecks =
    typeof input.minChecksPassed === "number" &&
    Number.isFinite(input.minChecksPassed)
      ? input.minChecksPassed
      : 0;
  const limit = clampLimit(input.limit, 15, 50);

  return catalog.sites
    .filter((site) => {
      if (site.checksPassed < minChecks) return false;
      if (category && !site.category.toLowerCase().includes(category)) {
        return false;
      }
      if (parent) {
        const parentBlob =
          `${site.parentCompany} ${site.corporateGroupNote ?? ""}`.toLowerCase();
        if (!parentBlob.includes(parent)) return false;
      }
      return true;
    })
    .sort(
      (a, b) => b.checksPassed - a.checksPassed || a.name.localeCompare(b.name),
    )
    .slice(0, limit);
}

export function getMethodology(catalog: McpCatalog) {
  return {
    version: catalog.version,
    definition: catalog.definition,
    totalAuditedPlatforms: catalog.sites.length,
    totalOpenSourceSkills: catalog.skills.length,
    starsCapturedAt: catalog.starsCapturedAt,
    homepageUrl: catalog.homepageUrl,
    methodologyUrl: catalog.methodologyUrl,
    skillsUrl: catalog.skillsUrl,
    llmsFullUrl: catalog.llmsFullUrl,
    awesomeRepoUrl: catalog.awesomeRepoUrl,
    editorialPolicy:
      "ArcanaScore evaluates verifiable transparency, corporate parent disclosure, billing clarity, and deterministic calculation only — never subjective 0-100 ratings or predictive accuracy.",
  };
}
