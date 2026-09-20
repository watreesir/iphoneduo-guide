# Duo Studio viewer sources

Retrieved 2026-09-12 for the requested reproduction of the public product
viewer. Apple presentation assets remain the property of their respective
owners. Public availability is not a redistribution license. This integration
does not claim Apple endorsement or ownership of the vendor assets.

## Rendering code

- `vendor/viewer-modules.js` comes from
  https://www.apple.com/v/iphone-duo/a/built/scripts/overview/main.built.js
  (the 2026-09-10 reference snapshot, checked against the current viewer module
  identifiers). The bootstrap's `n(n.s=5)` entry invocation was replaced with
  `window.duoModules=n`. This exposes the modules to our adapter without
  executing Apple's page initialization, navigation or analytics components.
- `vendor/lotus.js` comes from
  https://www.apple.com/v/iphone-duo/a/built/scripts/vendors~lotus-lib.built.js
  downloaded 2026-09-12. The renderer constructor adds
  `preserveDrawingBuffer: true` so locally generated videos can capture the
  actual canvas. Shader and animation code are unchanged.
- Preserve notices embedded in these source files. Vendor code is excluded
  from automatic formatting to retain its original module structure.

## Scene and assets

The two starting manifests are:

- https://www.apple.com/v/iphone-duo/a/static/scenes/iPhoneDuo_US_L_avif.lsd
- https://www.apple.com/v/iphone-duo/a/static/scenes/iPhoneDuo_US_S_avif.lsd

`assets/source-manifest.json` records the original Apple HTTPS URL, byte size
and SHA-256 of every downloaded file. The 218 files total approximately 24 MB
and include scene variants, desktop/mobile camera states, device and wallpaper
geometry, textures, lighting and timelines. Relative directory structure is
preserved. The assets are loaded from this site; there is no runtime dependency
on the reference competitor's domain or Apple's servers.

## Integration and visual reference

`bridge.js`, `index.html`, React controls and creation tools are site-owned
integration code. The integration loads the referenced modules in a separate
same-origin iframe to avoid conflicts between their rendering runtime and the
phone simulator's Three.js version. No complete competitor page is embedded.

The public reference https://iduo.youware.app/ was inspected for controls,
layout and runtime integration. Its public `app.js` identifies the same Apple
modules and named pose states. Its own source files are not shipped here.

The baseline tour retains the original materials, screen views, wallpaper
rendering and state interpolation. Supplying personal media overrides screen
content through the Wipe material extension; this is a creative addition.
