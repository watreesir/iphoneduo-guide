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
- `public/guide/`: sourced Apple press photography, video poster and original brand mark.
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

Live site: **https://iphoneduo.io**. `www.iphoneduo.io` permanently redirects to
the apex domain. The private repository is `watreesir/iphoneduo-guide`; Vercel
project `iphoneduo-guide` belongs to `watreesirs-projects`. Pushes to `main`
trigger production deployments.

Set `NEXT_PUBLIC_BASE_URL=https://iphoneduo.io` in Vercel **Production Environment
Variables** so it is available at build time. The legacy `vercel.json` runtime
value alone is not sufficient for static SEO output. Vercel exposes its own
`VERCEL_ENV`; do not set production on preview jobs. After deploying, verify that
`/robots.txt` allows crawling, `/sitemap.xml` contains both locales and page
metadata does not contain `noindex` on the production domain.
`/sitemap_index.xml` and `/sitemap-index.xml` return a sitemap index that
points at `/sitemap.xml`.

## IndexNow

Bing, Yandex, Naver, and other IndexNow participants can be told when guide
URLs change.

1. Generate a key of 8–128 letters, numbers, or dashes, for example
   `openssl rand -hex 16`.
2. Set these production environment variables:
   - `INDEXNOW_KEY` — hosted at `https://iphoneduo.io/<INDEXNOW_KEY>.txt`.
     The file body is the key. It has to live at the host root; IndexNow
     only accepts URLs under the key file's directory.
   - `INDEXNOW_SECRET` — bearer token for submissions. The key is public;
     this secret only authorizes `POST /api/indexnow`.
3. After deploy, confirm the key file:
   `curl https://iphoneduo.io/$INDEXNOW_KEY.txt`
4. Submit every URL currently in `/sitemap.xml`:

```sh
curl -X POST https://iphoneduo.io/api/indexnow \
  -H "Authorization: Bearer $INDEXNOW_SECRET" \
  -H "Content-Type: application/json"
```

Send `{ "urls": ["https://iphoneduo.io/price"] }` to submit a subset. Every
URL must already be listed in `/sitemap.xml`. The route posts the list to
`https://api.indexnow.org/indexnow`. HTTP 200 means IndexNow accepted the
list. It does not mean the URLs are indexed yet.

DNS remains at Spaceship. Current project-provided records are `A @ 76.76.21.21`
and `A www 76.76.21.21`, TTL 30 minutes. Domain redirect and HTTPS are managed by
Vercel. Check Vercel's current instructions before changing records later.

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
