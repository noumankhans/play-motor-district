# Motor District

Original browser-based 3D dealership simulation. Uses Three.js r180 in a bundled, framework-free static site. Play at https://noumankhans.github.io/play-motor-district/.

## Gameplay
WASD / arrows to drive or walk, Space to brake, F to enter/exit, E to interact, C to cycle camera, R to recover. Buy at dealership, auction or harbor, negotiate twice, restore condition at workshop and sell at the customer lot. Garage switches owned vehicles. Local storage saves economy, inventory and position; previous `motorDistrict1` economy is migrated. No server or paid hosting required.

## Development
`npm ci` then `npm run build`; serve repository root using `python -m http.server 8765`. `game-src.js` is source, `game.js` is the committed bundled output. Static GitHub Pages deploys the root. See ASSET-LICENSES.md for attribution. Optional upstream glTF assets gracefully fall back to procedural visuals if unavailable.

The driving uses a kinematic bicycle model with inertial acceleration, drag, steering, braking and simple static collision/damage. It is not a full rigid-body suspension simulator. This release is a playable vertical slice, not a final commercial-grade game.
