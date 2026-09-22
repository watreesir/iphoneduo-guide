# How the viewer works

## A model with one moving hinge

`src/scene.ts` generates everything at runtime. Two rounded boxes represent the halves, rounded shapes form the screens, and cylinders form the hinge rails and camera rings. `HALF_WIDTH`, `HEIGHT`, `DEPTH` and `GAP` are illustration units. They are not measurements of an actual phone.

The hinge is the local Y axis. The right panel remains fixed; the left panel rotates by `π - fold × π / 180`. A fold of 180° is flat, 90° is a right angle, and 0° is closed. The hinge is placed just above the inner glass, keeping the two shells separate as they close. A small center correction keeps the changing silhouette near the camera target.

`src/poses.ts` contains seven camera/model presets. Model Euler angles are converted to a quaternion, then interpolated. OrbitControls rotates the camera independently. Selecting or resetting a pose restores its camera and fold, while retaining the chosen finish.

## One image across two displays

`screenArt()` draws original shapes and text into a canvas. Two texture instances share that canvas. Both repeat over half the horizontal UV range: the left samples 0–0.5; the right samples 0.5–1.0. This preserves a continuous composition when unfolded. A separate canvas supplies the outer display.

To replace the artwork, edit `screenArt()`. Use your own images or material with explicit redistribution permission, and record the license in `docs/provenance.md`. Do not import artwork from the commercial phone presentation.

## Rendering and lifecycle

- Vite bundles Three.js and its MIT-licensed addons; there are no runtime CDN requests.
- RoomEnvironment generates a lighting environment procedurally; no HDR image is downloaded.
- Transitions use elapsed time and stop requesting frames when settled. Camera changes and resizes request a render; hidden tabs pause work.
- `prefers-reduced-motion` makes pose/fold transitions immediate.
- Device pixel ratio is capped at two. There is no always-running animation or autoplay.
- ResizeObserver updates the viewport and camera; geometry, textures, materials and controls are disposed on teardown.
- A failed WebGL initialization or lost context exposes readable fallback content. Reload after graphics support is restored.

## Customization map

| Task | File |
| --- | --- |
| Add or edit a pose | `src/poses.ts` |
| Adjust geometry, materials, generated screen artwork | `src/scene.ts` |
| Change controls and interaction | `src/app.ts` |
| Replace project links, text and metadata | `index.html` |
| Restyle the page | `src/styles.css` |
| Change deployment asset base | `vite.config.ts` |

PNG export captures the WebGL model, not the HTML controls. The canvas has an alpha background. Browser download behavior can vary, especially on mobile.

## Scope

No public API/SDK, real device validation, image upload, iOS execution or video export is claimed. The seven views are independently implemented educational compositions. They do not reproduce proprietary Apple animations or assert physical hinge limits, materials or durability.
