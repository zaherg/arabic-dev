---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets: ["src/components/ArticlePreview.astro","src/layouts/BaseLayout.astro","src/styles/global.css"]
---

# Homepage discovery

## Scope

- Mode: Read.
- Target: `/`, implemented by `src/pages/index.astro`.
- Audience: Arabic-speaking beginners first, with useful entry points for working developers.
- Approved outcome: replace the full newest article with an introduction, beginner starting points, recent previews, and secondary RSS/Atom and contribution links.
- Preserve article URLs, article bodies, the archive, free access, and the existing visual identity.
- Author attribution and contributor approval implementation remain separate work.

## Direction contract

THESIS: Help a reader choose a useful article before asking them to read it; no full article body on the homepage.

OWN-WORLD: Retain Thmanyah Sans, the warm light/dark tokens, terracotta accents, RTL flow, and the centered editorial column.
Use text hierarchy and existing dividers rather than promotional cards or new imagery.

STORY: Understand the site's purpose, choose a foundational topic or recent article, then optionally follow RSS or Atom, or contribute through the existing guide.

FIRST VIEWPORT: Existing header, compact Arabic introduction, then an immediately actionable beginner section.
Titles remain complete; descriptions and reading times support choosing.
On narrow screens, header links get their own row and article metadata wraps.
Link hover and visible keyboard focus provide feedback; no new motion.

FORM: seed: none (pinned).
The user approved an "article-discovery homepage" with "selected beginner-friendly articles" and "readable titles, summaries, and reading times", preserving the existing identity.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Content and behavior

- Curate existing API, Docker, and LLM articles by their stable collection IDs, in that order.
- Resolve titles and descriptions from the content collection, not duplicate homepage copy.
- Only visible posts can appear; an unavailable starter is omitted rather than linked to a missing page.
- Show up to six remaining posts in publication order, without duplicating starter entries.
- Hide empty article sections; preserve a useful empty state and a contribution route when no articles are available.
- Reuse the existing preview component, adding optional reading time and heading level while keeping archive callers compatible.
- Group preview titles with metadata on the left when space permits, wrapping metadata below the title on narrow containers.
- Use the existing muted foreground token rather than reducing metadata opacity.
- Let the shared `.shell` govern content width across the homepage, archive, and articles; do not add narrower paragraph caps inside it.
- Use the site's title, description, canonical URL, and website metadata on `/`, not the newest article's metadata.

## Verification

Check desktop and mobile in both themes, narrow widths, long titles, keyboard focus, theme persistence, article and resource links, and the no-JavaScript page.
Verify static output, production draft filtering, missing starters, empty content, and unchanged article routes.
Keep screenshot evidence under `.impeccable/review/`.
The existing visual token system in `DESIGN.md` is preserved; this brief replaces its historical full-article homepage composition.

## Review status

Disposition: `ship` for the approved homepage scope after structured self-review, not independent review.
No push or deployment was performed.

- `npm run lint`, `npm run check`, `astro build`, and scoped Biome checks passed.
- `node --test scripts/homepage.test.mjs scripts/theme.test.mjs`: 21 passed, zero failed, two known TODO assertions.
- Production fixtures cover empty content, all drafts, missing starter articles, absent descriptions, curated ordering, recent-post limits, and escaped titles.
- Chromium checks passed at 1440, 768, 390, and 320 px, with desktop and mobile checked in both themes.
- All six viewport/theme combinations had zero axe WCAG A/AA violations, no overflow, and an article link in the first viewport.
- Keyboard focus, theme persistence, long mixed-script titles, article/archive/contribution navigation, RSS/Atom responses, and no-JavaScript navigation passed.
- Initial homepage Lighthouse mobile scores, before the Atom subscription follow-up: performance 100, accessibility 100, best practices 100, SEO 100, with analytics blocked.
These are local lab results, not field performance or readership measurements.
- The one required Impeccable detector run returned no findings.
- Final evidence and the structured review are under `.impeccable/review/`.
No new raster assets or project dependencies were added.

Known unrelated issue: `src/pages/posts/[...slug].astro` still generates standalone production pages for drafts.
Homepage draft exclusion passes; two TODO assertions preserve the separate route finding without modifying that route.
LSP checks were unsupported for Astro and inconclusive for the test script, so direct Astro and Biome checks provide the code diagnostics.
Safari and Firefox were not tested.

### Atom subscription follow-up

The follow section now offers `اشترك عبر Atom` beside `اشترك عبر RSS`, with feed-neutral reader copy.
Both links remain available in the empty-content state.
The added regression failed before the link was implemented, then passed after the change.
Astro check, build, scoped Biome checks, and the regression suite passed with the same two known draft-route TODOs.
The changed section was inspected at 1440, 768, 390, and 320 px, including desktop and mobile in both themes.
All six checks had zero axe violations; activating the Atom link returned HTTP 200 and an Atom XML feed.
Section captures and the browser report use the `atom-` prefix under `.impeccable/review/`.
The follow-up detector run returned no findings.
The full Lighthouse audit was not repeated for this markup-only follow-up.

### Width consistency follow-up

The shared outer containers already matched, but `max-w-prose` capped homepage and archive text at 715 px inside an 868 px desktop content column.
Those local caps were removed without changing the shared shell, breakpoints, typography, or spacing rules.
A long inline URL also made the API article overflow horizontally on mobile.
Article prose now uses `overflow-wrap: anywhere`; fenced code keeps its preformatted whitespace and local scrolling.

Rendered homepage, archive, and article text now share identical bounds at viewport widths of 390, 768, 1024, and 1440 px.
All eight articles were checked at 320, 390, and 1440 px in both themes, for 48 combinations without document overflow or altered fenced-code whitespace.
Desktop and mobile comparison screenshots were inspected before and after the change.
Two new regression checks failed before the fix and passed afterward.
Lint, Astro check, build, and the regression suite passed; the two pre-existing draft-route TODOs remain.
Both scoped layout scans returned no findings.
Existing CSS LSP warnings concern Tailwind directives and documented `!important` overrides; no new LSP errors were reported.
Measurements and screenshots use the `width-` prefix under `.impeccable/review/`.

### Preview metadata alignment

Date and available reading time now share the title header, aligned to its left in the RTL layout when there is sufficient room.
Content-driven flex wrapping moves metadata below the title on narrow screens without truncating either field.
The full reading-time label remains visible beside the duration, for example `مدة قراءة المقال: ١١ دقيقة`, to distinguish it from the publication date.
Metadata uses the existing `warm-secondary` color at full opacity in both themes.
Archive previews retain their date-only behavior when no reading time is provided.
Full article headers and the curated selections remain unchanged.

A new regression failed before implementation and passed after the markup change.
Lint, Astro check, build, and the regression suite passed with 21 passes and the two known draft-route TODOs.
Twelve homepage/archive viewport and theme checks verified same-line placement on wider screens, stacked placement on mobile, untruncated long titles, keyboard focus, and zero axe violations.
The changed component's detector run returned no findings.
Initial alignment captures use the `metadata-` prefix under `.impeccable/review/`.
The visible-label clarification was verified in twelve further homepage/archive checks, with zero axe violations and no overflow.
Its updated regression rejects screen-reader-only reading labels.
Current labelled captures and results use the `reading-label-` prefix.
