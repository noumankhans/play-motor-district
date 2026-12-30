# Motor District

Original browser-based 3D dealership simulation. Uses Three.js r180 in a bundled, framework-free static site. Play at https://noumankhans.github.io/play-motor-district/.

## Gameplay
WASD / arrows to drive or walk, Space to brake, F to enter/exit, E to interact, C to cycle camera, R to recover. Buy at dealership, auction or harbor, negotiate twice, restore condition at workshop and sell at the customer lot. Garage switches owned vehicles. Local storage saves economy, inventory and position; previous `motorDistrict1` economy is migrated. No server or paid hosting required.

## Development
`npm ci` then `npm run build`; serve repository root using `python -m http.server 8765`. `game-src.js` is source, `game.js` is the committed bundled output. Static GitHub Pages deploys the root. See ASSET-LICENSES.md for attribution. Optional upstream glTF assets gracefully fall back to procedural visuals if unavailable.

The driving uses a kinematic bicycle model with inertial acceleration, drag, steering, braking and simple static collision/damage. It is not a full rigid-body suspension simulator. This release is a playable vertical slice, not a final commercial-grade game.

### Driving and platform integration
Run `node test.mjs` for tyre regression tests. dynamics.js uses a single-track model with axle slip angles, combined friction limits, speed-dependent drag and longitudinal weight transfer. The new vehicle bodies are generated in code. The bundled character uses Cesium Man with per-vertex clothing, skin and hair colors.

portal.js loads CrazyGames SDK v3. In local or CrazyGames SDK environments, the workshop offers an optional video for up to ten condition points. A sale can request a midgame break after three minutes. Disabled environments retain normal gameplay. Validate actual ad inventory in the CrazyGames developer preview. No ads are sold by this repository.

### Cedar Pass
Use Route to see stops. W accelerates with lane assistance. A/D override it. Space brakes. R puts you back on the pass. Switch between your car and the Alpine bike while stopped. Press E near Pine Café for optional dialogue. At the trailhead press E to start hiking, W to climb, S to return and F to re-enter. Seven checkpoints pay once, as does Eagle Point. Older saves keep cash and vehicles and start at the new dealership. The Showroom button cycles the collection in a photographic warehouse environment.
