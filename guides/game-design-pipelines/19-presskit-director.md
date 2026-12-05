# Game Store Page & Presskit Director in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Prepare your game's store page copy, screenshots and press kit so they show what players actually do, then check each store's requirements.

Template folder: [templates/19-presskit-director](../../templates/19-presskit-director/). Install and prompts: [HOW-TO-USE.md](../../templates/19-presskit-director/HOW-TO-USE.md), [PROMPTS.md](../../templates/19-presskit-director/PROMPTS.md).

## When to use it

- **Stage:** Ship
- **Trigger:** Before a store page goes up and before each big update.

## Inputs and outputs

- **Inputs:** The list of destinations (for example a PC store such as Steam, itch.io, a console store, a mobile app store or the game's own website), the store art each one asks for, store copy, the trailer and screenshots.
- **Outputs:** A store art format audit per destination, a hook and claims check, page metadata and share preview checks, and a presskit archive with a leak check.

## Handoffs

- **Takes from:** Optional upstream inputs when present: Trailer (10) and Studio (29) for `media-export-manifest`, Trailer (10) and Clipmaker (30) for `clip-list`, HUD (09) for `hud-capture-set`, Producer (12) for reviewed `pitch-draft`, Sprites (17) for `atlas-manifest`, Access (21) for `access-report`, and Live Service (22) for `trust-records`.
- **Hands to:** Streamer Scout and Patch Notes, template 20 (the press kit link for creator outreach drafts), and App Store, template 28 (the store asset manifest). Every upload and submission stays a local draft for the human.
- **Findings:** one local ticket draft per finding for the human to review and file. Bug Desk (18) prepares the draft.

## Recommended process

1. **Set up once:** run `store-presskit-getting-started` (it covers every destination, not only Steam); answer its questions one at a time (destinations, spec versions, viewports, pages you control); write the values into your game profile. A game with no web page you control selects the `no-own-web-page` profile, approved before scoring and set as `rubricProfile` in the game profile.
2. **Get a pack:** Use your CI run or a manual capture for this build. Playtest and Performance (template 02) is a preview if you want a first pass on journeys and frame time. It is not required.
3. **store-copy-and-metadata-checker:** put the hook on the first screen, back every advertised feature with the build, and check page metadata and share previews on pages you control.
4. **store-art-format-auditor:** check every required image for each destination against its current spec: a Steam capsule set, an itch.io cover, console key art and tiles, mobile app icons and screenshots, or a website hero image.
5. **presskit-assembly-and-leak-scan:** assemble the press page, factsheet, logo pack and current-build media, then scan the final folder or `.zip` archive with `node presskit/scan.mjs <folder-or-zip>` for anything private or uninspected.
6. **Grade:** build your real pack with `node engine/build-pack.mjs <intake-folder> --out pack-dir`, then grade `node engine/lens.mjs pack-dir/pack.json`. Lead with verdict, grade and coverage, and name the rubric profile if one was used.
7. **Polish loop:** fix the two lowest measured lines with before and after proof, regrade, and keep passing lines at level 3 or above.

## Rubric pillars

- **First screen and copy** (20): Store page first screen; Storefront hook copy
- **Share metadata** (20): Page metadata on pages you control; Link preview cards
- **Icons and current-build media** (20): Required icons load and decode; Screenshot and GIF readiness
- **Store art and legibility** (20): Contrast and legibility; Store art and logo formats
- **Presskit and obligations** (20): Presskit completeness; Rights, age, privacy and support links

Some line names come from web pages or one store (meta tags, share cards, favicon, capsules). They apply only where your destinations have that thing. With no web page you control, the approved `no-own-web-page` profile marks both `share-metadata` lines N/A and shares their 20 points over the other lines; when no destination takes separate icon files, `no-store-icons` marks `icons-and-install:1` N/A so Screenshot and GIF readiness (`icons-and-install:2`) takes the pillar. Both can be combined so the verdict can reach PASS.

See [README.md](README.md) for end to end pipelines that combine templates.
