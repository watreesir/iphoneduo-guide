# Duo Studio creative workbench

Deployed on 2026-09-12 at <https://iphoneduo.io/experience>. See
`IMPLEMENTATION-STATUS.md` for the production deployment and verification record.

## Entry and experience

- English by default; Chinese controls follow the existing locale route.
- Open `/experience` for the reference 3D tour and choose “Add your media”.
  Media now opens the native file picker in place; “From a website” opens a
  modal over the same tour. Neither action changes the URL or replaces the
  iframe. The homepage Hero reaches this unified tour. “Try the phone” opens
  the existing OS simulator. The legacy `?studio=1` link remains compatible.
- “Adjust & export” opens a dismissible panel beside the current scene.
  Tablet/mobile layouts place the panel below the model. Seven tour views have
  independent media/crop assignments, with apply-to-all and restore-original
  controls. Story options are collapsed initially; preview/export stay visible
  at the panel foot. Dismissing a panel or dialog preserves the tour angle.
- The integrated tour reuses the creator's media decoding, local canvases,
  website cards and recorder through the existing reference viewer. It does
  not mount a second model. Muted video previews loop on the active screen;
  closing the page cleans up local object URLs and video playback.
- Return to the usable phone simulator without replacing its apps or storage.
- The tour and editor now render Apple's public device geometry, materials,
  wallpaper and camera states through its Lotus runtime. The site-owned phone
  simulator retains its own model and live interactive app displays.
- Three film templates: Showcase, A surprise, and The loop. The surprise
  template places separate content on the cover and unfolding inner display.

## Media and export

- Import up to 12 local images or videos. Images accept JPEG, PNG and WebP up
  to 15 MB; videos accept browser-decodable MP4, WebM and QuickTime up to 80 MB.
- Large images are resized locally to a maximum 2560-pixel edge.
- Assign media per shot, crop to cover or contain, pan and zoom, apply to all
  shots, remove assets, and edit the default cover and inside text.
- Choose 16:9 / 9:16 / 1:1 format and 12–30 seconds. The film editor retains
  the reference presentation's original white device and studio lighting.
- Export actually records the rendered 3D canvas at 1080p and 30 fps. Output is
  silent MP4 or WebM according to browser codec support. Keep the tab visible;
  stopping playback or hiding the page cancels an unfinished export.
- Media stays in browser memory. Closing the workbench or reloading clears
  the film project. Existing phone-simulator photo persistence is separate.

## Website generation

`POST /api/experience/website` fetches public HTTPS HTML and extracts a title
and sections into editable screen cards. Applying the cards adds local images
to the film. This does not capture a live website or execute its JavaScript.

Requests have bounded body size, page size, redirects and timeouts. Every
redirect is validated; DNS answers must be public IPv4 addresses, and the
connection is pinned to a validated address. Credentials, private hosts and
unusual ports are rejected. No user browser cookies are forwarded.

Successful parsing, connection pinning and redirect rejection are unit tested.
The UI success path uses a controlled response in local E2E. On 2026-09-12,
the deployed endpoint successfully read `https://example.com` through the
actual production UI, returned an editable card, and applied it to the film.
The local network's earlier address-filter limitation did not affect that
production request. SSRF checks were not weakened.

## Verification

- 29 experience unit tests passed.
- Nine existing phone interaction journeys passed with the revised model.
- Four new creator journeys passed: local media and return to OS, real film
  download/decode/reimport, URL rejection and editable cards, mobile layout.
- Four reference-renderer journeys passed, including actual hinge position,
  all seven poses, pointer rotation, iframe keyboard handling and fallback.
- All ten guide journeys passed; the nine phone journeys remain functional
  after moving the default entry to the reference tour.
- Export verification decoded a real 1080 × 1080 recording, checked duration
  above ten seconds, and saved a nonblank frame for visual inspection.
- Local production verification used `pnpm build --webpack` due to an OS
  port restriction. Vercel's normal `pnpm build` with Turbopack also passed
  during deployment. Lint has four existing unrelated credits warnings.

## Deliberate limits

The reference tour uses the original presentation assets; the separate usable
phone simulator remains a parametric reconstruction. Tests do not establish
pixel-for-pixel parity across browsers or real iOS compatibility.
Live website screenshots, audio mixing, persistent film
projects and hosted interactive share links are not implemented in this version.
