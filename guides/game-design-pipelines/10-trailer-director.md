# Game Trailer and Devlog Director in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Turn recorded gameplay into a game trailer or devlog. Pick the moments that show what playing feels like, frame them for each platform and check the cut for anything private.

Template folder: [templates/10-trailer-director](../../templates/10-trailer-director/). Install and prompts: [HOW-TO-USE.md](../../templates/10-trailer-director/HOW-TO-USE.md), [PROMPTS.md](../../templates/10-trailer-director/PROMPTS.md).

## When to use it

- **Stage:** Ship, Live
- **Trigger:** For every trailer, devlog, highlight reel or short.

## Inputs and outputs

- **Inputs:** Gameplay recordings or streams of the build, brand rules, and the delivery formats you need (for example wide 16:9 and vertical 9:16; add square 1:1 or portrait 4:5 only if you post to a feed that uses them).
- **Outputs:** Ranked moments, an edit list, one export per approved format, and a final review report (redaction, captions, loudness).

## Handoffs

- **Takes from:** playtest captures, live streams, HUD capture sets (template 09), audio mix reports (template 13), change lists (templates 16 and 18) and pitch drafts (template 12).
- **Hands to:** Game Store Page & Presskit Director (19), Streamer Scout, Patch Notes & Update Hype Director (20), Game Cinematics Studio Director (29), Game Bug Desk and Playtest Triage Director (18) and Game Producer and Pitch Deck Architect (12) as local drafts. Every post, upload and submission stays a local draft for the human.
- **Findings:** one local ticket draft per finding for the human to review and file. Bug Desk (18) and Producer (12) read the drafts.

## Recommended process

1. **Set up once:** run `trailer-director-getting-started`; answer its questions one at a time (formats, profiles such as `wide-only`, `no-captions-needed` or `no-music`, hook time, end-card items, loudness, length, reviewers); write the values into your game profile.
2. **Get a pack:** Use your CI run or a manual capture for this build. Playtest and Performance (template 02) is a preview if you want a first pass on journeys and frame time. It is not required.
3. **gameplay-moment-finder:** pick moments from the game's own events and the footage, or by hand when the game logs none. Check hook timing, end-card items and any visibly labelled earlier-build comparison shots for devlogs.
4. **multi-aspect-smart-framing-exporter:** reframe each approved cut so the subject, essential UI and captions clear platform safe areas, then export and decode every cut (and log the optional `export-recovery` growth check).
5. **beat-sync-and-secret-redaction-gate:** time the cut, then review every final export for private or unlicensed material, captions and loudness. Unlicensed music (unless `no-music` is active) and unredacted sensitive data block release.
6. **Grade:** `node engine/lens.mjs <pack.json>`. Lead with verdict, grade and coverage.
7. **Polish loop:** fix the two lowest measured lines with before and after proof, regrade, and keep passing lines at level 3 or above.

## Rubric pillars

- **Authentic gameplay** (20): Build-bound shots; No unavailable features implied
- **Readable story** (20): Opening hook, end card and edit decisions; Action readable in the main wide cut
- **Composition** (20): Action and essential UI kept in every approved crop; Sensitive information redacted
- **Technical export** (20): Approved delivery cuts exported and decoded; Safe areas and platform overlay clearance
- **Accessible delivery** (20): Captions; Sound check

See [README.md](README.md) for end to end pipelines that combine templates.
