# Florida Brain regional atlas

The standalone Atlas opens at `?view=atlas`. The briefing links to it with the selected `region`. The optional `sector` and `site` parameters restore a filtered tour or an individual place. Invalid site IDs fall back to the first matching place.

## Scope and content

- Eight contiguous regional pieces of Florida, eight bespoke miniatures, 15 source-linked anchors and an eight-chapter guided journey.
- `src/atlas/data.ts` is the public content registry. Every anchor includes an official source, an approximate geographic location and an explicitly illustrative model.
- Sources were checked September 8, 2026. This is neither a complete business census nor an official cluster designation. Regions are editorial groupings.
- The overview starts with an assembled Florida. Clear regional seams divide the existing coastline into eight editorial nearest-anchor cells. These are not official regions or county boundaries. `regional-geography.ts` uses [polygon-clipping](https://github.com/mfogel/polygon-clipping) to retain the exact coast and islands; shared vertices are canonicalized at 1e-9 scene-unit precision.
- The state view grounds each model in its region. The close-up presents one model on a dial with its own terrain and water. These illustrations convey industry and geography at different scales. They do not represent surveyed facilities or live activity.
- No CRM, private Vault dossiers, contact details or relationship intelligence are included.

## Interaction and accessibility

The briefing loads a 2D county map. Its Explore in 3D link opens the selected region directly. Select a letter or a model to read the corresponding site profile. Rotate, pinch, zoom, or reset the camera. The small Florida locator returns to the statewide view. The gallery and arrow controls respect the active sector. Jobs & wages returns to the selected region’s benchmark counties. The Atlas and briefing share the same 2D chart, which also serves as the WebGL fallback.

Motion respects the operating system's reduced-motion preference and can be paused. The renderer stops while the page is hidden. A 2D geography/list alternative is available manually and on WebGL failure. Resizing, listeners, geometry, materials and animation loops are cleaned up on unmount.

## Build and verification

Use the existing `npm run dev`, `npm run build`, `npm run lint` and `npm test` workflow. For the owner-only Sites preview, build with `VITE_BASE_PATH=/ VITE_PUBLIC_URL=https://florida-brain-atlas.jose2289.chatgpt.site/ npm run build`. The default build base for existing GitHub Pages is unchanged.

Tests cover geography, profiles, deep links, sector filters, miniature geometry, camera framing, collision avoidance, and motion. For a browser check, follow a briefing link, select multiple sites, return to the full state, visit all eight regions, switch to 2D and back, and return to the corresponding briefing data.

The 3D engine is a separate lazy chunk. Check the briefing network trace to verify that opening the briefing does not fetch it.

The development preview uses a separate owner-only Sites audience. TJ authorized publication to the existing Floridanomics website on September 9. The public destination is https://www.floridanomics.com/?view=atlas, added through the existing GitHub Pages deployment without replacing the briefing or dashboard. No private Vault content is included.

## Regional art direction

`regional-identity.ts` is the editorial art-direction registry; `regional-worlds.ts` builds original Three.js geometry. The design is a dark, voxel-built miniature atlas, with different silhouettes, colors, environmental context and motion for every region:

- Space Coast: launch tower, multi-stage rocket, orbital satellite and recovery harbor.
- Orlando–Osceola: patterned silicon wafer, suspended chip, cleanroom and stepped simulation dome.
- Tampa Bay: cargo gantries, container ship, block-built defense pavilion and university research building.
- South Florida: tropical waterfront skyline, stepped architecture, palms, cargo vessel and rotating global-trade motif.
- Jacksonville: cable-stayed bridge, river channel, vehicle yard and moving freight train.
- Gainesville–Tallahassee: brick research campus, rotating DNA helix, superconducting magnet and shaded grove.
- Northwest: humanoid walking platform, articulated robot arm, coastal laboratory and trees.
- Southwest: elevated water lab, solar roof, mangrove roots, skiff, sensors and tidal ripples.

The exhibit lighting and materials are applied in `scene.ts`. `exhibit.ts` builds the dials and `labels.ts` places projected callouts. The eight scenes intentionally avoid using one generic asset icon for unrelated institutions. Shared components are limited to genuine repeated infrastructure such as cargo vessels, trees and cranes.

### Yamauchi No.10 direction, September 9

TJ clarified that the visual reference is [Yamauchi No.10 Family Office](https://y-n10.com/), whose [mount inc. case study](https://www.mount.jp/projects/yamauchi-no-10-family-office/) describes a miniature game-world journey. This supersedes the earlier rounded cartoon treatment. The reference informs the art direction, not the content: no characters, buildings, artwork, logos or assets from that site have been copied, and no claim is made about Packy's production tools or inspiration.

Original voxel geometry now supplies stepped trees, palms, rocket towers, vapor, robotics, mangroves and science motifs. Buildings have square edges; rings have restrained angular facets. Four-band lighting and square controls support the game-world feel. The close-up camera uses a stronger oblique angle; the opening view retains a gentler tilt and the exact Florida coastline. Expressive rocket vapor, blinking robot eyes and the eight regional animations remain intact.

Brand correction: the reference's yellow/olive palette was not requested. Florida Brain retains its established orange (#ff8f3f), midnight navy (#02060d) and cool white (#e8eef9), with the prior blue-water and regional miniature colors restored. The scene stylesheet consumes the original brand tokens without overriding them. Reference-inspired geometry and motion must not replace the site's identity. Regression tests guard the brand tokens and reject the introduced yellow UI accents.

`voxel-geometry.ts` emits one exterior-face mesh per voxel object, culling shared internal faces instead of creating a mesh for every cube. Full Retina density and antialiasing are retained: the geometry is block-built, not the rendered image. No downloaded illustration, image asset, external runtime request or new package was introduced. Unit tests cover face winding, normal direction, internal-face culling, deduplication, orb/tower bounds, finite path geometry, material-ramp disposal, profile ownership, expressive motion and a per-region triangle budget, alongside the existing geographic, camera and brand tests.

## Pre-publication walkthrough, September 9, 2026

- Desktop Chromium at 1440 × 1000 and iPhone 15 emulation at 393 × 852, DPR 3. WebGL rendered, with no horizontal overflow or page errors. This is browser emulation, not a physical iPhone/Safari certification.
- Visually inspected the assembled Florida, Space Coast close-up and South Florida mobile close-up. The restored Florida Brain colors and voxel geometry remain intact.
- Visited all eight regional chapters and verified wraparound to Space Coast; checked profile selection, camera zoom/reset, whole-state return, sector filtering, pause/resume, 2D/3D switching, and reduced-motion mode.
- Checked mobile region selection and navigation from atlas to briefing, dashboard, and back. Existing routes and datasets are unchanged.
- All 15 source endpoints respond successfully after replacing the old MagLab host, which had a TLS certificate-name mismatch, with https://nationalmaglab.org/.
- Fixed missing word spacing where headline line breaks are hidden on mobile. Confirmed both headings read correctly after the fix.
- The site remains a curated eight-region, 15-anchor beta, not an exhaustive cluster census.
