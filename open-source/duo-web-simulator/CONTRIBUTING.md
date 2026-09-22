# Contributing

Start with an issue explaining the behavior or educational value. Include reproduction steps for bugs, the browser/OS, and a small example without personal data. Keep changes focused.

1. Use Node.js 22.12+ and run `npm ci`.
2. Make the change; preserve keyboard controls, reduced motion and the WebGL fallback.
3. Run `npm run build` and `npm test` with Playwright Chromium installed.
4. Check desktop and narrow screens. Add behavior tests when changing a user-visible contract.
5. Explain any new dependency or asset's origin and redistribution license in `docs/provenance.md`.

Submit only content you have permission to contribute under the project's MIT license. Do not add proprietary phone assets, extracted website bundles, device branding, trackers, credentials, user data, artificial star/fork campaigns or promotional link lists. A relevant technical link should help the reader accomplish the task.

There is no required cadence of commits. Maintainers update when there is a verified bug, browser/dependency change, accessibility issue or useful original example.
