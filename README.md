# `@arcanascore/mcp-server`

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-arcanascore-dev-arcanascore-mcp-c1a90485/badge.svg)](https://www.tensorblock.co/mcp/servers/github-arcanascore-dev-arcanascore-mcp-c1a90485)

[![arcanascore-mcp MCP server](https://glama.ai/mcp/servers/arcanascore-dev/arcanascore-mcp/badges/score.svg)](https://glama.ai/mcp/servers/arcanascore-dev/arcanascore-mcp)

Offline, zero-API-key, read-only **Model Context Protocol (MCP)** server by [ArcanaScore](https://arcanascore.com).

Gives Claude Desktop, Claude Code, Cursor, Windsurf, Codex CLI, and any MCP-compatible AI agent instant structured access to:

1. **31+ Open-Source Deterministic Agent Skills & MCP Servers** ([arcanascore.com/skills](https://arcanascore.com/skills)) — Western Astrology (Swiss Ephemeris), Tarot RNG, BaZi, Zi Wei Dou Shu, Qimen Dunjia, and I Ching repositories with exact `npx skills add` install commands, `mcp.json` snippets, and GitHub Star snapshots.
2. **30 Platforms Audited by an 8-Point Verifiable Transparency Checklist** ([arcanascore.com/methodology](https://arcanascore.com/methodology)) — corporate parent ownership, upfront pricing structure, documented connection fees/refund limits, and primary-source audit URLs (strictly verifiable facts, zero subjective 0–100 ratings or predictive accuracy claims).

---

## Quick Start

Run directly via `npx` (no API keys, no network calls, 100% offline):

```bash
npx -y @arcanascore/mcp-server
```

### Claude Desktop / Cursor / Windsurf (`mcp.json`)

```json
{
  "mcpServers": {
    "arcanascore": {
      "command": "npx",
      "args": ["-y", "@arcanascore/mcp-server"]
    }
  }
}
```

### Claude Code

```bash
claude mcp add arcanascore -- npx -y @arcanascore/mcp-server
```

---

## Tools (All Read-Only, Offline)

| Tool | Description |
| :--- | :--- |
| `search_skills` | Search and filter 31+ open-source Astrology, Tarot & BaZi Agent Skills and MCPs by keyword, tradition, kind, or `deterministicOnly`. |
| `get_skill_install_config` | Get exact `npx skills add` CLI command, `mcp.json` snippet, and repository spec URL for any cataloged skill/MCP. |
| `lookup_site_audit` | Look up the 8-point verifiable transparency audit, parent-company disclosure, and billing gaps for any of 30 audited platforms by name, slug, or URL. |
| `compare_platforms` | Filter and compare audited platforms by category, corporate parent group (e.g. `Ingenio`), or minimum transparency checks passed (0–8). |
| `get_methodology` | Return ArcanaScore's 8-point transparency methodology definition and canonical links (`/methodology`, `/skills`, `/llms-full.txt`). |

## Resources

- `arcanascore://catalog/skills` — Complete JSON catalog of 31+ open-source Agent Skills & MCPs
- `arcanascore://catalog/audits` — Complete JSON catalog of 30 audited platforms

---

## Privacy & Security

- **100% Offline**: All data is bundled in `data/catalog.json`; zero outbound network requests at runtime.
- **Read-Only**: Every tool sets `readOnlyHint: true`, `destructiveHint: false`, and `openWorldHint: false`.
- **Zero Data Collection**: No telemetry, cookies, analytics, or user tracking.

## Links

- Official Skills & MCP Directory: https://arcanascore.com/skills
- 8-Point Transparency Methodology: https://arcanascore.com/methodology
- Machine-Readable Index: https://arcanascore.com/llms-full.txt
- Contact: `hello@arcanascore.com`
- License: MIT
