# iPhone Duo public-site acceptance (2026-09-10)

The default Playwright suite runs `guide.spec.ts`, `experience.spec.ts`,
`creator.spec.ts`, `reference.spec.ts` and `open-source.spec.ts`.
The previous SaaS tests remain as starter references and are not applicable to
the public content site.

- Bilingual public routes serve HTML, canonical URLs and language alternates.
- Removed SaaS pages and API endpoints return 404.
- Search filters, navigates, handles an empty result and restores focus on Escape.
- Switching language preserves the current article; root stays English even with Chinese browser preferences or a saved Chinese locale.
- The 16:9 event video initializes only after playback is requested, with persistent external fallback links.
- Mobile navigation closes after selection; pages do not overflow the viewport.
- Table-of-contents links reach headings; FAQ disclosure works.
- Preview robots prohibits indexing and the social image responds successfully.

## Duo Studio interactive experience

**File:** `specs/experience.spec.ts` | **Priority:** P1

The nine journeys cover:

1. The homepage Hero gateway is visible above the fold. It, the language
   switch and localized site search reach both reference-tour routes and
   preserve working guide navigation. Phone-specific journeys then use
   “Try the phone” or `?mode=phone`.
2. Keyboard angle controls and folding switch the live inner and outer display.
   Finish and lighting update the physical device. Reset restores 180°, white,
   the studio scene and the lock screen.
3. The embedded OS sleeps, wakes, unlocks, launches its calculator, computes
   25 × 4 = 100, locks and resumes its previous app.
4. Notes autosave text and line breaks across both physical displays and browser
   reloads. Clearing a note remains empty after a subsequent reload.
5. A real local image enters the photo library, renders, can be favorited and
   becomes the wallpaper. Images, favorites and wallpaper survive reload through
   local storage. Deletion clears the photo and wallpaper persistently. The
   entire flow makes no POST upload request.
6. At 390 × 844, mobile navigation opens the readable outer display by default.
   A note remains editable across folding, without horizontal overflow. This
   journey retains normal animation for visual review.
7. A shared URL restores its scene. Capture downloads a nonempty PNG with the
   correct signature. Clipboard sharing includes only angle, color, scene and
   app, excluding locally stored personal notes.
8. Without WebGL, the fallback retains usable OS apps, arithmetic, simulated
   browser navigation and a working localized specifications link.
9. Opening Camera does not request access. Explicitly starting it makes one
   request; leaving the app, sleeping or folding stops the stream. A delayed
   permission result also stops if its screen was hidden in the meantime.
   This test supplies canvas-generated media and never accesses a real camera.

WebGL-heavy journeys allow 120 seconds on software-rendered test hosts. Most
checks use reduced motion. Live-screen selectors exclude hidden folded displays
and snapshot clones. The suite saves open and closed desktop, note, photo,
wallpaper, mobile and exported PNG captures for visual review. Run the focused
suite with
`pnpm exec playwright test tests/e2e/specs/experience.spec.ts`.
For a completed `.next-production-e2e` build, prepend `E2E_USE_BUILD=true`;
the same journeys then run against `next start` on the isolated port 3100.

These tests cover the independent reconstruction's interaction contract. They
do not establish real-device fidelity or real iOS app compatibility.

---

## Duo Studio creative workbench

**File:** `specs/creator.spec.ts` | **Priority:** P1

Four journeys cover local media assignment and return to the usable phone,
actual 1080p film download/decode/reimport, website validation and editable
generated cards, and a 390-pixel mobile layout. The export test checks duration,
decoded dimensions and nonblank pixels, then imports the resulting video.
The website test makes real invalid-address requests and uses a controlled
response for the successful card editor flow; it does not verify live remote
HTML retrieval. See `docs/DUO-STUDIO-CREATIVE.md` for current scope and limits.

## Reference 3D tour

**File:** `specs/reference.spec.ts` | **Priority:** P1

Six journeys check the actual renderer: slider Home/End and intermediate
values reach the hinge position; all seven views render different images;
free pointer rotation changes the canvas and Escape returns to the tour;
the small scene supports mobile navigation into the usable phone; WebGL
failure offers a functional fallback. The baseline asserts that no Apple or
YouWare requests occur at runtime. Screenshots retain closed/open/intermediate
folds, six named poses and the mobile layout for review. Creation and actual
film export are tested using the same renderer in `creator.spec.ts`.

The main tour also verifies inline creation: its upload button opens the file
picker without a route change or iframe replacement; folding state survives
import, editing and panel dismissal; all seven views have media assignments;
clearing restores the original screens. The mobile website dialog restores
focus after Escape, applies generated cards to the current canvas, keeps the
page within its viewport and exports a video from that same scene.

# E2E Test Catalog

This catalog is the acceptance checklist for Playwright E2E coverage. Update it
before or alongside feature work, then use the implemented spec files to lock in
the verified behavior.

## Workflow

Use the local feature flow:

```txt
Spec -> Code -> Verify -> Test -> Green
```

Use this workflow when a change alters a critical user journey, fixes an E2E
test, or explicitly requires new coverage. Do not update this catalog or its
specs for a copy-only or small presentational change.

1. Spec: add or update the relevant behavior journey in this catalog.
2. Code: implement the feature.
3. Verify: run the app and walk the real UI in a browser.
4. Test: add or update the matching Playwright spec using behavior-oriented
   selectors and state assertions.
5. Green: run the related spec locally; run full E2E before releases or large
   refactors.

Flow tests assert navigation, requests, permissions, persisted state, and UI
state. They must not use page copy, headings, button labels, toasts, or
translations as their contract unless text itself is the feature under test.

E2E tests are intentionally local-first. CI should continue to prefer fast
checks such as `pnpm lint` and `pnpm build` unless a separate E2E environment is
explicitly provisioned.

## Test Harness

- Config: `playwright.config.ts`
- Specs: `tests/e2e/specs/`
- Fixtures: `tests/e2e/fixtures/`
- Test-only API: `src/app/api/e2e/users/route.ts`

The test-only API is disabled unless Next.js is running locally in development
with `E2E_TEST_SECRET=mksaas-e2e-secret` and the request includes the configured
`x-e2e-secret` header. Test accounts must use the `e2e-*@example.test` email
pattern so cleanup stays scoped.

## 1. Public Page Smoke Test

**File:** `specs/public-pages.spec.ts` | **Priority:** P0

Verifies that public pages render in English/Chinese and dark/light mode without
browser console errors or page errors.

| # | Test name | Flow |
|---|---|---|
| 1 | Public pages render successfully | Open `/`, `/pricing`, `/blog`, `/blog/what-is-fumadocs`, `/docs`, `/ai`, `/about`, `/contact`, `/changelog`, `/roadmap`, `/waitlist`, `/cookie`, `/privacy`, `/terms`, `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password` for `en` and `zh`, in `dark` and `light` mode. Verify each returns 2xx, renders a visible body, applies the requested theme, and emits no browser errors. |
| 2 | Home login modal opens | Open `/`, click the navbar login button, verify the login dialog and credential inputs are visible, and assert no browser errors. |
| 3 | Health check responds with pong | Call `/api/ping` and verify `{ "message": "pong" }`. |
| 4 | Locale switch preserves navigation state | Open the English home page with a query string and hash in dark mode, switch to Chinese through the public language menu, and verify the locale, query string, hash, and theme survive a full navigation without browser errors. |
| 5 | Docs sidebar controls keep the compact layout | Open `/docs` on desktop and verify the social links, language switch, and theme switch share one row, with social links on the left and circular bordered language/theme controls on the right. |

## 2. Authentication And Protected Routes

**File:** `specs/auth.spec.ts` | **Priority:** P0

Verifies login and route protection with real Better Auth endpoints and seeded
verified users.

| # | Test name | Flow |
|---|---|---|
| 1 | Guests are redirected from dashboard | Open `/dashboard` while signed out, expect redirect to `/auth/login`, and verify the credential form is available. |
| 2 | Verified user can sign in | Create an E2E user, mark it verified, sign in through `/auth/login`, and verify the dashboard route and app shell. |
| 3 | User can register from UI | Submit `/auth/register`, mark the test account verified, then sign in through `/auth/login` and reach the dashboard. |
| 4 | Signed-in user can view demo users dashboard | Sign in as a user, open `/admin/users`, and verify its route and app shell. |
| 5 | User can change password | Sign in, update the password through `/settings/security`, clear the browser session, and verify the new password signs in successfully. |

## 3. Protected Page Smoke Test

**File:** `specs/protected-pages.spec.ts` | **Priority:** P0

Verifies authenticated app pages render in English/Chinese and dark/light mode
without browser console errors or page errors.

| # | Test name | Flow |
|---|---|---|
| 1 | Protected pages render successfully | Sign in as an admin E2E user, then open `/dashboard`, `/admin/users`, `/settings/profile`, `/settings/security`, `/settings/apikeys`, `/settings/billing`, `/settings/credits`, `/settings/notifications`, `/payment` for `en` and `zh`, in `dark` and `light` mode. Verify each returns 2xx, renders a visible body, applies the requested theme, and emits no browser errors. |

## 4. Profile Settings

**File:** `specs/settings-profile.spec.ts` | **Priority:** P1

Verifies the signed-in profile update flow.

| # | Test name | Flow |
|---|---|---|
| 1 | User can update display name | Sign in, open `/settings/profile`, change the name, submit, and reload to verify persistence. |

## 5. API Key Lifecycle

**File:** `specs/settings-apikeys.spec.ts` | **Priority:** P0

Verifies API keys through the authenticated settings UI and the public
verification endpoint.

| # | Test name | Flow |
|---|---|---|
| 1 | User can create, verify, and revoke an API key | Sign in, create a named key through `/settings/apikeys`, capture the one-time value, verify it through `/api/test/apikey`, revoke it through the settings table, and verify the revoked key is rejected. |

## 6. Credit Lifecycle

**File:** `specs/credits.spec.ts` | **Priority:** P0

Verifies registration credits and consumption through authenticated product
interfaces with the real database.

| # | Test name | Flow |
|---|---|---|
| 1 | New user receives and consumes credits | Register and sign in, verify the combined registration gift and free monthly balance, consume credits through `/test`, and verify the balance decreases. |

## 7. Stripe Webhook Boundary

**File:** `specs/payment-webhook.spec.ts` | **Priority:** P0

Verifies the public Stripe webhook boundary using locally signed Stripe events
without contacting Stripe.

| # | Test name | Flow |
|---|---|---|
| 1 | Webhook validates input and records checkout | Reject a missing signature, acknowledge an invalid signature without retrying, process a locally signed checkout event, process the duplicate event idempotently, and verify the authenticated payment page recognizes the session as processing. |

## 8. Stripe Hosted Checkout

**File:** `stripe/stripe-sandbox.spec.ts` | **Priority:** P0

Verifies the real Stripe test-mode checkout, Customer Portal, subscription
lifecycle, declined cards, and refund entitlement behavior. Run it with
`STRIPE_ENV_FILE=/path/to/mkfast-template/.env pnpm e2e:stripe`; the helper
starts Stripe CLI and forwards webhook events to the isolated local server.

| # | Test name | Flow |
|---|---|---|
| 1 | Monthly subscription and Customer Portal | Register and sign in, complete the monthly Pro checkout with the success card, assert the persisted subscription row, and open Stripe Customer Portal. |
| 2 | Yearly subscription | Complete the yearly Pro checkout and assert the persisted yearly interval and price ID. |
| 3 | Lifetime payment | Complete the one-time Lifetime checkout and assert the paid lifetime row and checkout session correlation. |
| 4 | Declined card | Submit Stripe's declined test card and verify no paid payment row is created. |
| 5 | Subscription cancellation | Schedule cancellation, then cancel the subscription and verify both webhook states. |
| 6 | Full Lifetime refund | Refund the PaymentIntent through Stripe and verify `charge.refunded` revokes the local Lifetime entitlement. |

The suite is serial and removes only `e2e-stripe-*` Stripe customers. Payment
rows are polled before deleting E2E users so asynchronous webhook delivery does
not race with foreign-key cleanup.

## 9. Waffo Hosted Checkout

**File:** `waffo/waffo-sandbox.spec.ts` | **Priority:** P0

Verifies the real Waffo sandbox checkout and webhook-backed entitlement flow.
Run it with `WAFFO_ENV_FILE=/path/to/mkfast-template/.env pnpm e2e:waffo` after
starting a public tunnel and registering the test webhook.

| # | Test name | Flow |
|---|---|---|
| 1 | Monthly subscription returns to Billing | Register and sign in, purchase the monthly Pro product through Waffo hosted checkout using the sandbox Success card, click Waffo's `Done` link, wait for `/payment?checkout_id=...` to poll the webhook-backed row, and verify Billing shows the active Pro plan without a hard reload. |
| 2 | Yearly subscription preserves interval | Repeat the hosted flow with the Yearly selector and assert the persisted subscription interval is `year`. |
| 3 | Lifetime purchase grants access | Purchase the Lifetime product, complete the hosted return flow, and verify Billing shows Lifetime access. |

The test waits for the paid payment row before deleting the E2E user because
Waffo webhook delivery is asynchronous and the payment table has a foreign-key
reference to the user.

## 10. Creem Hosted Checkout

**File:** `creem/creem-sandbox.spec.ts` | **Priority:** P1

Verifies the real Creem Test Mode hosted checkout and webhook-backed payment
state. Run it with `pnpm e2e:creem`; use `CREEM_ENV_FILE=/path/to/.env` when
the sandbox credentials are stored in a separate environment file.

| # | Test name | Flow |
|---|---|---|
| 1 | Monthly subscription | Register and sign in, complete the Creem hosted monthly checkout, return to Billing, and verify the active Pro plan plus the monthly product in the local E2E payment API. |
| 2 | Yearly subscription | Select yearly pricing, complete the hosted checkout, and verify the active yearly subscription and product. |
| 3 | Lifetime payment | Complete the hosted one-time checkout and verify a completed Lifetime payment row. |
| 4 | Declined card | Submit Creem's declined test card and verify the checkout fails without a paid local payment row. |
| 5 | Scheduled cancellation | Cancel the created test subscription through Creem's official SDK/API and verify the `subscription.scheduled_cancel` webhook sets `cancelAtPeriodEnd` while the subscription remains active. |

### Prerequisites

`pnpm e2e:creem` starts the local Next.js server automatically. Before a paid
flow, expose the configured local port (default `3120`) through an HTTPS tunnel
and register `<tunnel>/api/webhooks/creem` in Creem Test Mode. Subscribe the
webhook to `checkout.completed`, `subscription.active`, `subscription.paid`,
`subscription.scheduled_cancel`, `subscription.canceled`, `subscription.expired`,
`subscription.past_due`, `subscription.trialing`, and `subscription.paused`.

Set `CREEM_DEBUG=true`, `CREEM_API_KEY`, `CREEM_WEBHOOK_SECRET`, and the three
`NEXT_PUBLIC_CREEM_PRODUCT_*` Test Mode product IDs. The successful card is
`4242 4242 4242 4242`; the declined card is `4000 0000 0000 0002`. Webhook
delivery is asynchronous, so the suite waits for the local E2E payment API
before deleting each test user.

The suite intentionally does not cover renewal time travel, refunds, or the
Creem email-based customer portal flow.

## 11. Production Build Smoke Test

**File:** `production/production-smoke.spec.ts` | **Priority:** P0

Verifies the built Next.js application instead of the development server. Run
it with `pnpm e2e:production`.

| # | Test name | Flow |
|---|---|---|
| 1 | Production build serves pages and APIs | Build into an isolated Next.js output directory, start `next start`, render representative public pages, verify guest dashboard redirect and `/api/ping`, and confirm the development-only E2E cleanup endpoint returns 404. |

## Deferred Coverage

These flows should be added after their dependencies are made deterministic:

| Area | Reason |
|---|---|
| Creem renewal, refund, and customer portal flows | Renewal time travel, refunds, and the email-based portal need separate deterministic fixtures. |
| Storage uploads | Requires deterministic local storage assertions and small fixture files. |
| Transactional email | Requires a fake mail provider or captured verification links. |
| AI tools | Requires provider mocks or stable fake responses to avoid cost and flake. |

## Multilingual guide rollout (2026-09-13)

`guide.spec.ts`: language menu preserves the article for es/ru/ko/ja and existing en/zh; localized search result navigation and article links remain in the selected language; mobile homepage, prices, specifications and privacy remain within the viewport. `scripts/verify-multilingual-build.py` verifies 78 generated pages, self-canonical, reciprocal alternate links, sitemap coverage and the recorded English metadata/source baseline.

## 2026-09-16：英文内容扩展

- `guide.spec.ts`：四篇新英文页面的 canonical 与真实语言 alternates；20 个未翻译地址返回 404/noindex；现有 78 个公开页面维持原语言契约。
- `guide.spec.ts`：站内搜索和语言菜单只提供已发布版本；尺寸工具切换比例/方向改变结果；四篇新页面的移动端溢出检查。
- `tests/unit/guide/screen-size.test.ts`：已知 3-4-5 矩形、留黑、旋转、所有比较机型的边界与比例约束。
- 原有创作工具/手机模拟器流程继续使用既有 E2E，未为文章措辞增加文案断言。

## 2026-09-16：内容扩展补齐五种语言

- 上述英文先行阶段的 20 个 404 预期已由真实译文的 200、自 canonical、六语互链与 x-default 检查替代；未知页面仍保留原有 404 测试。
- 站内搜索能进入各语言容量页；语言菜单保留当前文章；六语尺寸工具的比例、方向切换均改变结果；24 个新文章语言版本均检查移动端溢出。
- `scripts/verify-content-expansion-build.py` 更新为 102 个真实公开 URL，检查 20 个译文源文件、章节与组件完整性，保留原有英文元数据和内部链接检查。

## Independent open-source viewer (2026-09-22)

`specs/open-source.spec.ts` checks all six source/demo entry links, navigation when analytics is unavailable, the hosted demo noindex boundary and sitemap exclusion. The separate `open-source/duo-web-simulator/tests/viewer.spec.ts` covers seven rendered poses, folding, reset, finish, real PNG export, keyboard/orbit interaction, mobile overflow, no network telemetry in the standalone build, and WebGL fallback.
