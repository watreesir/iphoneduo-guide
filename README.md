# iPhone Duo Guide

An independent English / Chinese information site for iPhone Duo, built with
Next.js 16, React 19 and Fumadocs MDX. English uses `/`; Chinese uses `/zh`.

## Run locally

```sh
pnpm install --frozen-lockfile
pnpm dev
```

If port 3000 is occupied, Next.js selects the next available port. This session’s
preview is at http://localhost:3001. Local and Vercel preview builds are noindex.

## Content and implementation

- `content/guide/`: evergreen guides, the launch page and site information.
- `content/news/`: dated news. Chinese translations use `.zh.mdx`.
- `src/components/guide/`: homepage, header/search, article and footer.
- `src/styles/guide.css`: responsive editorial design.
- `src/lib/guide/site.ts`: domain, metadata, locale paths and indexability.
- `public/guide/`: labeled original illustrations, not official product photos.
- `src/app/[locale]/(guide)/`: explicitly declared public routes.

Run `pnpm content` after changing collection schemas or adding content. Each
article records a review date. Keep reported prices separate from confirmed
manufacturer data; see `docs/CONTENT-SOURCES.md`.

## Validation

```sh
pnpm content
pnpm lint:check
pnpm typecheck
pnpm build
pnpm e2e
```

The default E2E suite validates the public content site on port 3100. The older
SaaS specs remain as references and are excluded from the active suite.

## Deployment

Target: **Vercel**, domain: **iphoneduo.io**. `vercel.json` contains the build
settings and canonical base URL. Vercel production enables indexing; local and
preview environments do not. Do not set `VERCEL_ENV=production` on preview jobs.

The Vercel CLI is installed, but the current machine is not authenticated.
Complete `vercel login`, then link/create the project, deploy a preview, verify
it, promote to production and add the domain. Domain verification and DNS records
must come from the selected Vercel project; do not guess DNS values. A login
alone does not prove the domain is registered or bound.

A contact email has not yet been supplied. No fake email, newsletter form,
analytics, ads, affiliate links or checkout is included.

## Starter archive

Original App Router pages/API endpoints and public assets are preserved under
`starter-archive/`, excluded from TypeScript, lint and Vercel uploads. They are
not active routes. A pre-change archive is also stored locally at
`/private/tmp/iphone-duo-baseline/starter-20260910.tar.gz`.

Other starter libraries remain available for later use; they are not imported by
the public page tree except the content/i18n infrastructure. The site needs no
database or payment credentials to build or run.

See `docs/IPHONE-DUO-DEVELOPMENT.md` for the product plan and
`docs/IMPLEMENTATION-STATUS.md` for delivery status.
