Written for: the Just Mirrors team, to see which copy/SEO skills were installed and why.

# Skills review: five GitHub repos

Repos reviewed (shallow clones, read before installing):

| Repo | Type | Decision |
|---|---|---|
| scayver/marketing-skills | 76 SKILL.md marketing skills | Installed 9 copy, brand, schema and SEO skills |
| ROGMARQ14/Ecommerce-Copywriter | Markdown workflow for collection pages | Not installed (see below) |
| mhaegeman/nextrank | Python CLI that calls OpenAI/Anthropic APIs | Not installed |
| excelle/seo-geo-toolkit | Claude plugin, 20 SKILL.md files, hooks | Installed 6 skills; the plugin's hooks were not installed |
| nexscope-ai/ecommerce-skills | 162 SKILL.md skills, plus Python scrapers | Installed 4 skills; scripts were not installed |

## Safety check

Before copying, every selected SKILL.md was scanned for shell, network, install and secret-handling instructions (curl/wget, pip/npm install, eval, base64, api keys, tokens). The only hits were descriptions that say "no API key required". No scripts or hooks were copied, and nothing was executed.

## Installed (user skills folder: C:\Users\aruun\.claude\skills)

Copied only the SKILL.md files, one folder per skill.

| Skill | Source | Use for Just Mirrors |
|---|---|---|
| copywriting | marketing-skills | Homepage and collection copy |
| copy-editing | marketing-skills | Reviewing existing site copy |
| brand-review | marketing-skills | Checking copy against brand voice and proof standards |
| brand-storytelling | marketing-skills | The "Our Story" page, from the brochure |
| ecommerce-content | marketing-skills | Product descriptions and FAQs |
| content-humanizer | marketing-skills | Removing AI-sounding phrasing |
| schema | marketing-skills | Product and FAQ structured data |
| ai-seo | marketing-skills | Being cited in AI answers |
| ecommerce-landing-page | ecommerce-skills | Collection and product page audits |
| ecommerce-keyword-research | ecommerce-skills | Keyword themes per page |
| ecommerce-content-marketing | ecommerce-skills | Content calendar |
| conversion-rate-optimization | ecommerce-skills | Purchase-path fixes |
| content-engine | seo-geo-toolkit | SEO article and landing-page drafts |
| snippet-crafter | seo-geo-toolkit | Titles, meta descriptions, OG tags |
| structured-data-builder | seo-geo-toolkit | JSON-LD generation |
| entity-harmonizer | seo-geo-toolkit | Consistent brand entity across the web |
| trust-signal-auditor | seo-geo-toolkit | Trust and citation signals |
| page-diagnostics | seo-geo-toolkit | Single-page on-page fixes |

## Not installed, and why

- **seo-audit (marketing-skills):** a skill with this name already exists in your skills folder. I kept yours and did not overwrite it.
- **Ecommerce-Copywriter:** its README and CLAUDE.md point to `.claude/skills/collection-page-draft/SKILL.md` as the source of truth, but that file is not in the repo. Only the client templates (`brand-voice.md`, `product-catalog.md`) exist. They are a useful template for Just Mirrors if we fill them in, but there is no workflow to install yet.
- **nextrank:** a Python CLI that needs API keys and generates copy by calling model providers. It would send product data to an outside service, so it needs your approval. Its prompt templates (`product_description.j2`, `seo_article.j2`) are worth reading as reference.
- **seo-geo-toolkit plugin hooks (`hooks/hooks.json`):** not installed, because they run code automatically. The six skills above are the reusable part.
- **ecommerce-skills scripts (`brand-monitoring`, `brand-protection-*`):** these are scrapers and monitors. They were not needed for the site and were not installed.
- The other 60+ marketing skills and ~150 ecommerce skills overlap with the ones above or are for marketplaces and tools Just Mirrors does not use (Amazon, eBay, Etsy, ads).

## How to use them

Invoke a skill by name, for example `copy-editing` on the homepage text, or `structured-data-builder` on a product page. Their guidance is generic. Anything they suggest about product facts, prices, guarantees or offers must be checked against Shopify and the brochure before it goes live. See [brochure-crosscheck.md](brochure-crosscheck.md).
