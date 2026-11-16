# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Arabic-speaking readers learning programming, infrastructure, and developer tools.
- Beginners are the primary audience for now; working developers remain part of the audience.
- Contributors share technical knowledge through articles, topic suggestions, and corrections.

## Product Purpose

المبرمج العربي publishes practical technical explanations in Arabic.
Its primary goal is to build a contributor community, with articles written by different authors rather than relying only on the project's founder.
Content should help readers understand a concept or problem and apply what they learn.

## Positioning

Explain the reasons behind a solution, not just the steps needed to reproduce it.
Use real development problems, practical examples, and explicit assumptions and limitations.
The project does not aim to cover every technical topic.

## Operating Context

- The homepage helps readers choose a beginner starting point or recent article through summaries and reading times.
- Full articles remain on their individual pages; readers can browse the archive and follow RSS or Atom feeds.
- Each article lives in its own folder, `src/content/posts/<category>/<slug>/`, as `index.md` or `index.mdx` with its images.
- Contributions use GitHub pull requests, following `src/content/pages/contributions.mdx`, `src/content/posts/template.txt`, and the PR checklist; CI validates article structure with `npm run validate:content`.
- Articles cite their sources and respect the contribution guide's copyright and republication rules.
- The existing application uses Astro and Tailwind CSS.

## Capabilities and Constraints

### Confirmed requirements

- Keep access free.
- License article content and images under CC BY 4.0 and code under MIT; contributors agree to CC BY 4.0 when they submit.
- Do not introduce site accounts or require sign-in to read.
- Ownership applies to individual articles, not whole topics or categories.
- Preserve each article's authorship; reader-facing attribution is a byline only for now, without author profiles.
- Only the project maintainer approves initial publication and subsequent edits.
- Keep contributions on the existing GitHub pull-request path.
- Keep beginner readers as the current priority without excluding working developers.

### Existing capabilities

- Arabic articles, a chronological archive, an about page, and contribution guidance.
- RSS and Atom feeds, light and dark reading modes, and code-copy controls.
- Article metadata, syntax-highlighted examples, callouts, diagrams, and supporting images.

### Author attribution

Each article declares `author.name` and `author.github` in its frontmatter; the build rejects articles without them.
The article page shows the name as a byline, and the JSON-LD data and the RSS and Atom feeds use the same author.

### Open decisions

- Quantitative goals for contributor participation.
- An email newsletter provider, if email subscriptions are introduced; the current subscription prompt links to RSS.

## Brand Commitments

- Name: المبرمج العربي.
- Domain: `arabic.dev`.
- Use simplified formal Arabic with a calm, informational voice rather than marketing language.
- Preserve established English names and technical terms where appropriate, following the terminology rules in `src/content/pages/contributions.mdx`.
- Explain prerequisites and uncertainty honestly; do not claim a solution fits every case.
- Do not use em-dash characters in authored prose.

## Evidence on Hand

- `src/content/pages/about.md`: the project's purpose, origin, and contact routes.
- `src/content/pages/contributions.mdx`: the contribution workflow, editorial guidance, and source requirements.
- `src/content/posts/glossary/`: explanations of technical concepts with examples and references.
- `src/content/posts/tutorials/`: practical tutorial content.
- Article images stored beside each article in `src/content/posts/<category>/<slug>/`, plus `public/arabic-og.png` and `public/favicon.svg`: existing content and identity assets.
- `DESIGN.md`: the existing visual-system record, kept separate from product requirements.

No contributor counts, participation targets, or community testimonials have been established for this record.
Do not invent them as evidence of community growth.

## Product Principles

1. Make explanations accessible to beginners without sacrificing technical accuracy.
2. Build the contributor community through useful articles, corrections, and shared knowledge.
3. Preserve each author's editorial ownership as the contributor base grows.
4. Keep knowledge freely accessible without site accounts.
5. Explain why a solution works, demonstrate it, and state its limits.

## Accessibility & Inclusion

Arabic is the primary content language, with right-to-left reading and left-to-right code and technical notation where needed.
Explain prerequisites and unfamiliar concepts rather than assuming professional experience.
A specific accessibility conformance target has not been agreed.
