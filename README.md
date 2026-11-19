# المبرمج العربي

Arabic technical blog published at [arabic.dev](https://arabic.dev): articles and tutorials on programming, infrastructure, and the developer tools used in daily work.

## Stack

- Astro with MDX content collections
- Tailwind CSS with `@tailwindcss/typography`
- Mermaid diagrams rendered in the browser
- Cloudflare Workers Static Assets, deployed from `dist/` with Wrangler
- Biome for formatting and linting
- Sitemap, RSS, Atom feeds, and generated Open Graph cards

## Requirements

- Node.js 26, matching `.github/workflows/ci.yml`
- npm

## Development

```bash
npm ci
npm run dev       # wrangler types, then astro dev
npm run build     # wrangler types, then astro build
npm run preview   # serve the existing build with Astro
npm run preview:cf  # build and serve locally with Wrangler
```

Articles live in `src/content/posts/<category>/<slug>/index.md` (or `.mdx`), with their images in the same folder. Site pages live in `src/content/pages/`. Shared strings are in `src/constants.ts`.

## Checks

```bash
npm run format:check
npm run lint
npm run check        # astro check
npm run check:all    # lint plus types
npm run validate:content  # article layout and safety rules
npm run new-article -- <category> <slug>  # scaffold an article from the template
```

## Deployment

Cloudflare Workers Builds handles deployments through the connected GitHub repository, with Preview Builds enabled for non-production branches.
Build and deployment commands are configured in the Worker's **Settings > Build** section in Cloudflare.
`wrangler.jsonc` targets the `arabic.dev` custom domain and defines native Worker Preview settings.
Pushed non-production branches of this repository get a Preview at `https://<preview-name>.contribution.arabic.dev`, and Cloudflare posts the link on the pull request.
For draft pull requests from this repository, `.github/workflows/draft-preview-comment.yml` posts the expected URL without waiting for the Cloudflare build.
The `contribution.arabic.dev` custom domain serves Preview traffic only, and `public/_headers` marks it `noindex`.
Pull requests from forks are not known to trigger Preview Builds.
Workers Builds does not delete Previews, so `.github/workflows/preview-cleanup.yml` deletes a branch's Preview when its pull request is merged or closed.
It calls the Cloudflare API with the `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit) and `CLOUDFLARE_ACCOUNT_ID` repository secrets.

GitHub Actions runs repository checks through `.github/workflows/ci.yml` on pushes and pull requests to `main`, or through a manual run; it does not deploy or create Previews.
IndexNow submission is no longer automatic; `scripts/autoindex.mjs` remains available to run manually with `INDEXNOW_KEY` after building.

## Contributing

Contributors add one article per pull request, in its own folder: `src/content/posts/<category>/<slug>/index.md` (or `index.mdx`) with its images beside it.
The full guide is `src/content/pages/contributions.mdx`, published at `/contributions`, and the starting template is `src/content/posts/template.txt`.
Run `npm run validate:content` before opening a pull request against `main`; CI runs it too.

## License

- Code: MIT, see [LICENSE.md](LICENSE.md).
- Content: articles and their images in `src/content/posts/`, and pages in `src/content/pages/`, are licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/), see [LICENSE-CONTENT.md](LICENSE-CONTENT.md).
  Each article's author keeps the copyright and is credited in the article byline.
- Content published before 2026-11-16 was also released under MIT, and that grant still applies to copies obtained under it.
