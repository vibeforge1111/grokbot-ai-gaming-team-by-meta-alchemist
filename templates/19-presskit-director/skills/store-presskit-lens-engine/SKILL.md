---
name: store-presskit-lens-engine
description: "Use before the first grade: write the Game Store Page & Presskit Director engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Store Page & Presskit Director: lens engine

A full copy of the kit already has these six files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `store-presskit-lens-engine-part-2` and `store-presskit-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the six files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Game Store Page & Presskit Director lens 2.0.0 for rubric gbf-19-store-presskit-director v2.0.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"2.0.0","rubric":{"id":"gbf-19-store-presskit-director","version":"2.0.0","hash":"sha256:c638b8fb39876219762f66ae992fe7b049b05312601d979579000cc2faefab49","sampleFields":{"firstScreen":["viewports"],"copy":["features"],"meta":["present"],"linkPreviews":["destinationsPreviewed"],"icons":["urls"],"storeArt":["smallTextPairs","largeTextPairs"],"media":["items"],"storeArtFormats":["formatsChecked"],"presskit":["has"],"locClaims":["advertisedLocales"]},"releaseBlockers":[{"id":"presskit-leak","line":"presskit-and-obligations:1","evidence":"static","condition":["presskit.archiveScanClean","true"],"reason":"The presskit archive scan found a secret, private path, internal hostname, hidden system file, or sensitive metadata (such as GPS, email, author/owner info or a private path in image, document or video metadata).","fixture":{"metrics.presskit.archiveScanClean":false}}],"lines":[{"receipts":[{"name":"hookPreviews","description":"Inspect hook visibility for each named viewport in a local or approved preview.","fields":{"viewport":"text","visible":"bool","previewVersion":"text"},"tests":[["viewport","==","case.viewport",1],["previewVersion","==","case.previewVersion",1],["visible","==",true,2]],"axes":{"viewport":"profile.viewports"}}],"id":"entrance-and-copy:1","weight":10,"passAt":3,"evidence":"capture","name":"Store page first screen","level4":"Fresh build capture of each store page first screen on every approved viewport, with all hookPreviews cases passing.","level0":"First screen is not captured from a fresh build."},{"receipts":[{"name":"featureEvidence","description":"Bind each advertised feature claim to its own approved current-build capture artifact.","fields":{"feature":"text","evidence":"artifact:capture","verified":"bool"},"tests":[["feature","==","case.feature",1],["evidence","==","case.evidence",1],["verified","==",true,1]],"population":"metrics.copy.features"}],"id":"entrance-and-copy:2","weight":10,"passAt":3,"evidence":"static","name":"Storefront hook copy","level4":"Every advertised feature has current build evidence and all approved featureEvidence cases pass.","level0":"Storefront copy, tags or badges claim at least one feature without current build evidence."},{"id":"share-metadata:1","weight":10,"passAt":3,"evidence":"trace","name":"Page metadata on pages you control","level4":"Every required meta tag in profile.requiredMeta is present on live pages you control.","level0":"None of the required meta tags in profile.requiredMeta are present on a live page you control."},{"id":"share-metadata:2","weight":10,"passAt":3,"evidence":"capture","name":"Link preview cards","level4":"At least profile.minPreviewDestinations share destinations were previewed and every link card rendered cleanly.","level0":"One or more previewed link cards fail to render cleanly."},{"id":"icons-and-install:1","weight":10,"passAt":3,"evidence":"trace","name":"Required icons load and decode","level4":"Every required icon loads and decodes on the live destination.","level0":"None of the required store or site icons load and decode."},{"receipts":[{"name":"decodedMedia","description":"Match the decoded media and rights reference to each final deliverable.","fields":{"item":"text","decodedBuild":"text","license":"artifact:static","decoded":"bool"},"tests":[["item","==","case.item",1],["decodedBuild","==","pack.liveSha",1],["decoded","==",true,1]],"population":"metrics.media.items"}],"id":"icons-and-install:2","weight":10,"passAt":3,"evidence":"capture","name":"Screenshot and GIF readiness","level4":"Every screenshot and clip is decoded from the current build and all approved decodedMedia cases pass.","level0":"None of the screenshots or clips were decoded from the current build."},{"id":"media:1","weight":10,"passAt":3,"evidence":"capture","name":"Contrast and legibility","level4":"All small text pairs meet profile.minStoreArtContrastSmall and all large title text pairs meet profile.minStoreArtContrastLarge at displayed size.","level0":"Small text contrast falls below even profile.minStoreArtContrastLarge at displayed size."},{"receipts":[{"name":"destinationFormats","description":"Check each required format for each destination against its own spec version. Keep a local preview artifact for the reviewed bytes.","fields":{"destination":"text","format":"text","version":"text","width":"positive","height":"positive","safeZoneClear":"bool"},"tests":[["destination","==","case.destination",1],["format","==","case.format",1],["version","==","case.version",1],["width","==","case.width",1],["height","==","case.height",1],["safeZoneClear","==",true,1]],"population":"metrics.storeArtFormats.formatsChecked"}],"id":"media:2","weight":10,"passAt":3,"evidence":"capture","name":"Store art and logo formats","level4":"Every required store image format passes against its recorded destination spec version and all destinationFormats cases pass.","level0":"None of the checked store art or logo formats pass their destination spec."},{"receipts":[{"name":"archiveReview","description":"Identify the final archive by digest and count scanned members and metadata hits after extraction.","fields":{"finalDigest":"sha256","scannedDigest":"sha256","members":"positive","scanned":"positive","metadataHits":"count","contentHits":"count","reviewer":"text"},"tests":[["scannedDigest","==","row.finalDigest",1],["scanned","==","row.members",1],["metadataHits","==",0,0],["contentHits","==",0,0]],"blockOn":["metadataHits","contentHits"]}],"id":"presskit-and-obligations:1","weight":10,"passAt":3,"evidence":"static","name":"Presskit completeness","level4":"Every item in profile.requiredPresskit is present, the archive scan is clean and all archiveReview cases pass.","level0":"The presskit archive scan finds a leak (secret, private path, internal hostname, hidden system file, or sensitive metadata such as GPS, email or author/owner info); blocks release."},{"id":"presskit-and-obligations:2","weight":10,"passAt":3,"evidence":"static","name":"Rights, age, privacy and support links","level4":"Rights records are present and every item in profile.requiredObligations links to published trust records.","level0":"Rights records for third-party assets, fonts or music are missing."}],"profiles":{"no-own-web-page":{"reason":"The game has no web page the owner controls; its 20 points are shared over the other lines. Select only after the owner approves it, before scoring.","weights":{"entrance-and-copy:1":12.5,"entrance-and-copy:2":12.5,"share-metadata:1":0,"share-metadata:2":0,"icons-and-install:1":12.5,"icons-and-install:2":12.5,"media:1":12.5,"media:2":12.5,"presskit-and-obligations:1":12.5,"presskit-and-obligations:2":12.5}},"no-store-icons":{"reason":"No chosen destination requires separate install or site icon files from you; Screenshot and GIF readiness (icons-and-install:2) takes the pillar points. Select only after the owner approves it, before scoring.","weights":{"icons-and-install:1":0,"icons-and-install:2":20}}}},"lines":{"entrance-and-copy:1":{"kind":"computed","why":"fresh build first screen captured on every approved viewport with the hook above the fold","conds":[["firstScreen.viewports","covers","P.viewports","d"],["len(firstScreen.hookVisibleByViewport)","==","len(firstScreen.viewports)","u"],["firstScreen.freshBuild","true",null,"zero"],["firstScreen.hookVisibleByViewport","all",null,"d"]],"neg":[{"metrics.firstScreen.freshBuild":false},{"metrics.firstScreen.hookVisibleByViewport":[true,false]}],"cases":[{"id":"firstScreen#missing-viewport","expect":2,"set":{"metrics.firstScreen.viewports":["desktop"],"metrics.firstScreen.hookVisibleByViewport":[true]}},{"id":"firstScreen#length-mismatch","expect":"U","set":{"metrics.firstScreen.hookVisibleByViewport":[true]}},{"id":"hookPreviews#below-fold","expect":2,"set":{"receipts.hookPreviews.0.visible":false}},{"id":"hookPreviews#wrong-version","expect":1,"set":{"receipts.hookPreviews.0.previewVersion":"stale-v0"}}]},"entrance-and-copy:2":{"kind":"computed","why":"every advertised feature has current build evidence and a passing featureEvidence receipt","conds":[["copy.featuresWithEvidence",">=",0,"u"],["copy.featuresWithEvidence","<=","len(copy.features)","u"],["copy.featuresWithEvidence","==","len(copy.features)","zero"]],"neg":[{"metrics.copy.featuresWithEvidence":4}],"cases":[{"id":"copy#neg-evidenced","expect":"U","set":{"metrics.copy.featuresWithEvidence":-1}},{"id":"copy#evidenced-over-features","expect":"U","set":{"metrics.copy.featuresWithEvidence":9}},{"id":"featureEvidence#unverified","expect":1,"set":{"receipts.featureEvidence.0.verified":false}},{"id":"featureEvidence#reused-page-capture","expect":1,"set":{"receipts.featureEvidence.1.evidence":"art-firstScreen"}}]},"share-metadata:1":{"kind":"computed","why":"required live meta tags present on pages you control","conds":[["missing(meta.present,P.requiredMeta)","<","len(P.requiredMeta)","zero"],["missing(meta.present,P.requiredMeta)","==",0,"d"]],"neg":[{"metrics.meta.present":["title"]}],"cases":[{"id":"meta#partial","expect":2,"set":{"metrics.meta.present":["title"]}},{"id":"meta#none","expect":0,"set":{"metrics.meta.present":["viewport"]}}]},"share-metadata:2":{"kind":"computed","why":"link preview cards render in real destination previews","conds":[["linkPreviews.renderedOk",">=",0,"u"],["linkPreviews.renderedOk","<=","linkPreviews.destinationsPreviewed","u"],["linkPreviews.destinationsPreviewed",">=","P.minPreviewDestinations","d"],["linkPreviews.renderedOk","==","linkPreviews.destinationsPreviewed","zero"]],"neg":[{"metrics.linkPreviews.renderedOk":1},{"metrics.linkPreviews.destinationsPreviewed":1,"metrics.linkPreviews.renderedOk":1}],"cases":[{"id":"linkPreviews#neg-ok","expect":"U","set":{"metrics.linkPreviews.renderedOk":-1}},{"id":"linkPreviews#ok-over-previewed","expect":"U","set":{"metrics.linkPreviews.renderedOk":9}}]},"icons-and-install:1":{"kind":"computed","why":"required destination icons load and decode","conds":[["icons.decodedLive",">=",0,"u"],["icons.decodedLive","<=","len(icons.urls)","u"],["icons.decodedLive",">",0,"zero"],["icons.decodedLive","==","len(icons.urls)","d"]],"neg":[{"metrics.icons.decodedLive":4}],"cases":[{"id":"icons#partial","expect":2,"set":{"metrics.icons.decodedLive":4}},{"id":"icons#none","expect":0,"set":{"metrics.icons.decodedLive":0}},{"id":"icons#neg-decoded","expect":"U","set":{"metrics.icons.decodedLive":-1}},{"id":"icons#decoded-over-urls","expect":"U","set":{"metrics.icons.decodedLive":9}}]},"icons-and-install:2":{"kind":"computed","why":"screenshots and clips decoded from the current build","conds":[["media.decodedCurrentBuild",">=",0,"u"],["media.decodedCurrentBuild","<=","len(media.items)","u"],["media.decodedCurrentBuild",">",0,"zero"],["media.decodedCurrentBuild","==","len(media.items)","d"]],"neg":[{"metrics.media.decodedCurrentBuild":4}],"cases":[{"id":"media#partial","expect":2,"set":{"metrics.media.decodedCurrentBuild":4}},{"id":"media#none","expect":0,"set":{"metrics.media.decodedCurrentBuild":0}},{"id":"media#neg-decoded","expect":"U","set":{"metrics.media.decodedCurrentBuild":-1}},{"id":"media#decoded-over-items","expect":"U","set":{"metrics.media.decodedCurrentBuild":9}},{"id":"decodedMedia#decode-failed","expect":1,"set":{"receipts.decodedMedia.0.decoded":false}}]},"media:1":{"kind":"computed","why":"store art small and large text contrast at displayed size","conds":[["contrastMin(storeArt.smallTextPairs)",">=","P.minStoreArtContrastLarge","zero"],["contrastMin(storeArt.smallTextPairs)",">=","P.minStoreArtContrastSmall","d"],["contrastMin(storeArt.largeTextPairs)",">=","P.minStoreArtContrastLarge","d"]],"neg":[{"metrics.storeArt.smallTextPairs":[["#808080","#202833"]]},{"metrics.storeArt.largeTextPairs":[["#888888","#777777"]]}],"cases":[{"id":"storeArt#small-soft","expect":2,"set":{"metrics.storeArt.smallTextPairs":[["#808080","#202833"]]}},{"id":"storeArt#small-severe","expect":0,"set":{"metrics.storeArt.smallTextPairs":[["#3a3a3a","#202833"]]}}]},"media:2":{"kind":"computed","why":"store art formats checked against the recorded destination spec version","conds":[["storeArtFormats.formatsPassing",">=",0,"u"],["storeArtFormats.formatsPassing","<=","storeArtFormats.formatsChecked","u"],["storeArtFormats.formatsPassing",">",0,"zero"],["storeArtFormats.formatsPassing","==","storeArtFormats.formatsChecked","d"]],"neg":[{"metrics.storeArtFormats.formatsPassing":3}],"areas":["destination-assets"],"cases":[{"id":"storeArtFormats#partial","expect":2,"set":{"metrics.storeArtFormats.formatsPassing":3}},{"id":"storeArtFormats#none","expect":0,"set":{"metrics.storeArtFormats.formatsPassing":0}},{"id":"storeArtFormats#neg-passing","expect":"U","set":{"metrics.storeArtFormats.formatsPassing":-1}},{"id":"storeArtFormats#passing-over-checked","expect":"U","set":{"metrics.storeArtFormats.formatsPassing":9}},{"id":"destinationFormats#old-spec","expect":1,"set":{"receipts.destinationFormats.0.version":"obsolete"}},{"id":"destinationFormats#bad-format","expect":1,"set":{"receipts.destinationFormats.0.width":200}}],"miss":"storeArtFormats.formatsChecked"},"presskit-and-obligations:1":{"kind":"computed","why":"required presskit items present and final archive scan clean; any leak blocks release","conds":[["presskit.has","covers","P.requiredPresskit","d"],["presskit.archiveScanClean","true",null,"zero"]],"neg":[{"metrics.presskit.has":["press-page"]},{"metrics.presskit.archiveScanClean":false}],"cases":[{"id":"archiveReview#metadata-disclosure","expect":0,"set":{"receipts.archiveReview.0.metadataHits":1}},{"id":"archiveReview#stale-archive","expect":1,"set":{"receipts.archiveReview.0.scannedDigest":"cba06b5736faf67e54b07b561eae94395e774c517a7d910a54369e1263ccfbd4"}},{"id":"archiveReview#unscanned-member","expect":1,"set":{"receipts.archiveReview.0.scanned":5}}]},"presskit-and-obligations:2":{"kind":"computed","why":"rights records present and required age, privacy and support links match trust records","conds":[["obligations.rightsRecords","true",null,"zero"],["obligations.linksToTrustRecords","covers","P.requiredObligations","d"]],"neg":[{"metrics.obligations.rightsRecords":false},{"metrics.obligations.linksToTrustRecords":["privacy"]}],"areas":["legal-claims"]}},"checks":{"localization-claims":{"areas":["localization-claims"],"why":"every language the page advertises ships in the build","conds":[["missing(locClaims.shippedLocales,locClaims.advertisedLocales)","==",0,"h"]],"miss":"locClaims","neg":[{"metrics.locClaims.advertisedLocales":["en","ja"]}]}}};
cli(LENS, import.meta.url);
```

## fixtures/good-pack.json (synthetic)

```json
{
 "packId": "example-19-pack",
 "status": "VALID",
 "gitSha": "example-git-sha",
 "liveSha": "example-live-sha",
 "synthetic": true,
 "note": "Synthetic worked example for engine tests and onboarding. Not a measurement of any game; replace every value with data from your own evidence pack.",
 "profile": {
  "viewports": [
   "desktop",
   "phone"
  ],
  "requiredMeta": [
   "title",
   "description",
   "og:title",
   "og:image",
   "twitter:card"
  ],
  "cases": {
   "destinationFormats": [
    {
     "id": "itch-cover",
     "destination": "itch.io",
     "format": "cover image",
     "version": "sample-spec-read-for-this-pack",
     "width": 630,
     "height": 500
    },
    {
     "id": "steam-header",
     "destination": "steam",
     "format": "header capsule",
     "version": "sample-spec-read-for-this-pack",
     "width": 920,
     "height": 430
    },
    {
     "id": "steam-small",
     "destination": "steam",
     "format": "small capsule",
     "version": "sample-spec-read-for-this-pack",
     "width": 462,
     "height": 174
    },
    {
     "id": "steam-library",
     "destination": "steam",
     "format": "library capsule",
     "version": "sample-spec-read-for-this-pack",
     "width": 600,
     "height": 900
    }
   ],
   "archiveReview": [
    {
     "id": "final"
    }
   ],
   "decodedMedia": [
    {
     "id": "trailer",
     "item": "trailer"
    },
    {
     "id": "screenshot-1",
     "item": "screenshot-1"
    },
    {
     "id": "screenshot-2",
     "item": "screenshot-2"
    },
    {
     "id": "screenshot-3",
     "item": "screenshot-3"
    },
    {
     "id": "screenshot-4",
     "item": "screenshot-4"
    },
    {
     "id": "screenshot-5",
     "item": "screenshot-5"
    }
   ],
   "hookPreviews": [
    {
     "id": "desktop",
     "viewport": "desktop",
     "previewVersion": "sample-preview-v1"
    },
    {
     "id": "phone",
     "viewport": "phone",
     "previewVersion": "sample-preview-v1"
    }
   ],
   "featureEvidence": [
    {
     "id": "single-player-campaign",
     "feature": "single-player-campaign",
     "evidence": "cap-feature-campaign"
    },
    {
     "id": "controller-support",
     "feature": "controller-support",
     "evidence": "cap-feature-controller"
    },
    {
     "id": "rebindable-keys",
     "feature": "rebindable-keys",
     "evidence": "cap-feature-rebind"
    },
    {
     "id": "photo-mode",
     "feature": "photo-mode",
     "evidence": "cap-feature-photomode"
    },
    {
     "id": "cloud-saves",
     "feature": "cloud-saves",
     "evidence": "cap-feature-cloudsaves"
    },
    {
     "id": "achievements",
     "feature": "achievements",
     "evidence": "cap-feature-achievements"
    }
   ]
  },
  "minPreviewDestinations": 2,
  "requiredPresskit": [
   "press-page",
   "factsheet",
   "logo-pack",
   "screenshots",
   "contact"
  ],
  "requiredObligations": [
   "age",
   "privacy",
   "support"
  ],
  "minStoreArtContrastSmall": 4.5,
  "minStoreArtContrastLarge": 3
 },
 "artifacts": [
  {
   "id": "art-firstScreen",
   "kind": "capture",
   "path": "captures/firstScreen.json",
   "sha256": null
  },
  {
   "id": "art-copy",
   "kind": "static",
   "path": "static/copy.json",
   "sha256": null
  },
  {
   "id": "art-meta",
   "kind": "trace",
   "path": "traces/meta.json",
   "sha256": null
  },
  {
   "id": "art-linkPreviews",
   "kind": "capture",
   "path": "captures/linkPreviews.json",
   "sha256": null
  },
  {
   "id": "art-icons",
   "kind": "trace",
   "path": "traces/icons.json",
   "sha256": null
  },
  {
   "id": "art-storeArt",
   "kind": "capture",
   "path": "captures/storeArt.json",
   "sha256": null
  },
  {
   "id": "art-media",
   "kind": "capture",
   "path": "captures/media.json",
   "sha256": null
  },
  {
   "id": "art-storeArtFormats",
   "kind": "capture",
   "path": "captures/storeArtFormats.json",
   "sha256": null
  },
  {
   "id": "art-presskit",
   "kind": "static",
   "path": "static/presskit.json",
   "sha256": null
  },
  {
   "id": "art-obligations",
   "kind": "static",
   "path": "static/obligations.json",
   "sha256": null
  },
  {
   "id": "art-locClaims",
   "kind": "static",
   "path": "static/locClaims.json",
   "sha256": null
  },
  {
   "id": "sample-destinationFormats-itch-cover",
   "kind": "capture",
   "path": "receipts/destinationFormats/itch-cover.json",
   "sha256": null
  },
  {
   "id": "sample-destinationFormats-steam-header",
   "kind": "capture",
   "path": "receipts/destinationFormats/steam-header.json",
   "sha256": null
  },
  {
   "id": "sample-destinationFormats-steam-small",
   "kind": "capture",
   "path": "receipts/destinationFormats/steam-small.json",
   "sha256": null
  },
  {
   "id": "sample-destinationFormats-steam-library",
   "kind": "capture",
   "path": "receipts/destinationFormats/steam-library.json",
   "sha256": null
  },
  {
   "id": "sample-archiveReview-final",
   "kind": "static",
   "path": "receipts/archiveReview/final.json",
   "sha256": null
  },
  {
   "id": "sample-decodedMedia-trailer",
   "kind": "capture",
   "path": "receipts/decodedMedia/trailer.json",
   "sha256": null
  },
  {
   "id": "sample-decodedMedia-screenshot-1",
   "kind": "capture",
   "path": "receipts/decodedMedia/screenshot-1.json",
   "sha256": null
  },
  {
   "id": "sample-decodedMedia-screenshot-2",
   "kind": "capture",
   "path": "receipts/decodedMedia/screenshot-2.json",
   "sha256": null
  },
  {
   "id": "sample-decodedMedia-screenshot-3",
   "kind": "capture",
   "path": "receipts/decodedMedia/screenshot-3.json",
   "sha256": null
  },
  {
   "id": "sample-decodedMedia-screenshot-4",
   "kind": "capture",
   "path": "receipts/decodedMedia/screenshot-4.json",
   "sha256": null
  },
  {
   "id": "sample-decodedMedia-screenshot-5",
   "kind": "capture",
   "path": "receipts/decodedMedia/screenshot-5.json",
   "sha256": null
  },
  {
   "id": "sample-hookPreviews-desktop",
   "kind": "capture",
   "path": "receipts/hookPreviews/desktop.json",
   "sha256": null
  },
  {
   "id": "sample-hookPreviews-phone",
   "kind": "capture",
   "path": "receipts/hookPreviews/phone.json",
   "sha256": null
  },
  {
   "id": "sample-featureEvidence-single-player-campaign",
   "kind": "static",
   "path": "receipts/featureEvidence/single-player-campaign.json",
   "sha256": null
  },
  {
   "id": "sample-featureEvidence-controller-support",
   "kind": "static",
   "path": "receipts/featureEvidence/controller-support.json",
   "sha256": null
  },
  {
   "id": "sample-featureEvidence-rebindable-keys",
   "kind": "static",
   "path": "receipts/featureEvidence/rebindable-keys.json",
   "sha256": null
  },
  {
   "id": "sample-featureEvidence-photo-mode",
   "kind": "static",
   "path": "receipts/featureEvidence/photo-mode.json",
   "sha256": null
  },
  {
   "id": "sample-featureEvidence-cloud-saves",
   "kind": "static",
   "path": "receipts/featureEvidence/cloud-saves.json",
   "sha256": null
  },
  {
   "id": "sample-featureEvidence-achievements",
   "kind": "static",
   "path": "receipts/featureEvidence/achievements.json",
   "sha256": null
  },
  {
   "id": "cap-feature-campaign",
   "kind": "capture",
   "path": "captures/cap-feature-campaign.json",
   "sha256": null
  },
  {
   "id": "cap-feature-controller",
   "kind": "capture",
   "path": "captures/cap-feature-controller.json",
   "sha256": null
  },
  {
   "id": "cap-feature-rebind",
   "kind": "capture",
   "path": "captures/cap-feature-rebind.json",
   "sha256": null
  },
  {
   "id": "cap-feature-photomode",
   "kind": "capture",
   "path": "captures/cap-feature-photomode.json",
   "sha256": null
  },
  {
   "id": "cap-feature-cloudsaves",
   "kind": "capture",
   "path": "captures/cap-feature-cloudsaves.json",
   "sha256": null
  },
  {
   "id": "cap-feature-achievements",
   "kind": "capture",
   "path": "captures/cap-feature-achievements.json",
   "sha256": null
  }
 ],
 "metrics": {
  "firstScreen": {
   "artifact": "art-firstScreen",
   "viewports": [
    "desktop",
    "phone"
   ],
   "freshBuild": true,
   "hookVisibleByViewport": [
    true,
    true
   ]
  },
  "copy": {
   "artifact": "art-copy",
   "features": [
    "single-player-campaign",
    "controller-support",
    "rebindable-keys",
    "photo-mode",
    "cloud-saves",
    "achievements"
   ],
   "featuresWithEvidence": 6
  },
  "meta": {
   "artifact": "art-meta",
   "present": [
    "title",
    "description",
    "og:title",
    "og:image",
    "twitter:card",
    "og:url"
   ]
  },
  "linkPreviews": {
   "artifact": "art-linkPreviews",
   "destinationsPreviewed": 3,
   "renderedOk": 3
  },
  "icons": {
   "artifact": "art-icons",
   "urls": [
    "favicon-32.png",
    "icon-48.png",
    "icon-96.png",
    "icon-192.png",
    "icon-512.png",
    "apple-touch-icon.png"
   ],
   "decodedLive": 6
  },
  "storeArt": {
   "artifact": "art-storeArt",
   "smallTextPairs": [
    [
     "#ffffff",
     "#202833"
    ]
   ],
   "largeTextPairs": [
    [
     "#ffe066",
     "#30261a"
    ]
   ]
  },
  "media": {
   "artifact": "art-media",
   "items": [
    "trailer",
    "screenshot-1",
    "screenshot-2",
    "screenshot-3",
    "screenshot-4",
    "screenshot-5"
   ],
   "decodedCurrentBuild": 6
  },
  "storeArtFormats": {
   "artifact": "art-storeArtFormats",
   "formatsChecked": 4,
   "formatsPassing": 4
  },
  "presskit": {
   "artifact": "art-presskit",
   "has": [
    "press-page",
    "factsheet",
    "logo-pack",
    "screenshots",
    "contact"
   ],
   "archiveScanClean": true
  },
  "obligations": {
   "artifact": "art-obligations",
   "rightsRecords": true,
   "linksToTrustRecords": [
    "age",
    "privacy",
    "support"
   ],
   "measuredCases": 1
  },
  "locClaims": {
   "artifact": "art-locClaims",
   "advertisedLocales": [
    "en"
   ],
   "shippedLocales": [
    "en"
   ]
  }
 },
 "receipts": {
  "destinationFormats": [
   {
    "id": "itch-cover",
    "liveSha": "example-live-sha",
    "artifact": "sample-destinationFormats-itch-cover",
    "destination": "itch.io",
    "format": "cover image",
    "version": "sample-spec-read-for-this-pack",
    "width": 630,
    "height": 500,
    "safeZoneClear": true
   },
   {
    "id": "steam-header",
    "liveSha": "example-live-sha",
    "artifact": "sample-destinationFormats-steam-header",
    "destination": "steam",
    "format": "header capsule",
    "version": "sample-spec-read-for-this-pack",
    "width": 920,
    "height": 430,
    "safeZoneClear": true
   },
   {
    "id": "steam-small",
    "liveSha": "example-live-sha",
    "artifact": "sample-destinationFormats-steam-small",
    "destination": "steam",
    "format": "small capsule",
    "version": "sample-spec-read-for-this-pack",
    "width": 462,
    "height": 174,
    "safeZoneClear": true
   },
   {
    "id": "steam-library",
    "liveSha": "example-live-sha",
    "artifact": "sample-destinationFormats-steam-library",
    "destination": "steam",
    "format": "library capsule",
    "version": "sample-spec-read-for-this-pack",
    "width": 600,
    "height": 900,
    "safeZoneClear": true
   }
  ],
  "archiveReview": [
   {
    "id": "final",
    "liveSha": "example-live-sha",
    "artifact": "sample-archiveReview-final",
    "finalDigest": "0eb3e36bfb24dcd9bb1d1bece1531216b59539a8fde17ee80224af0653c92aa3",
    "scannedDigest": "0eb3e36bfb24dcd9bb1d1bece1531216b59539a8fde17ee80224af0653c92aa3",
    "members": 14,
    "scanned": 14,
    "metadataHits": 0,
    "contentHits": 0,
    "reviewer": "review-role"
   }
  ],
  "decodedMedia": [
   {
    "id": "trailer",
    "liveSha": "example-live-sha",
    "artifact": "sample-decodedMedia-trailer",
    "item": "trailer",
    "decodedBuild": "example-live-sha",
    "license": "art-obligations",
    "decoded": true
   },
   {
    "id": "screenshot-1",
    "liveSha": "example-live-sha",
    "artifact": "sample-decodedMedia-screenshot-1",
    "item": "screenshot-1",
    "decodedBuild": "example-live-sha",
    "license": "art-obligations",
    "decoded": true
   },
   {
    "id": "screenshot-2",
    "liveSha": "example-live-sha",
    "artifact": "sample-decodedMedia-screenshot-2",
    "item": "screenshot-2",
    "decodedBuild": "example-live-sha",
    "license": "art-obligations",
    "decoded": true
   },
   {
    "id": "screenshot-3",
    "liveSha": "example-live-sha",
    "artifact": "sample-decodedMedia-screenshot-3",
    "item": "screenshot-3",
    "decodedBuild": "example-live-sha",
    "license": "art-obligations",
    "decoded": true
   },
   {
    "id": "screenshot-4",
    "liveSha": "example-live-sha",
    "artifact": "sample-decodedMedia-screenshot-4",
    "item": "screenshot-4",
    "decodedBuild": "example-live-sha",
    "license": "art-obligations",
    "decoded": true
   },
   {
    "id": "screenshot-5",
    "liveSha": "example-live-sha",
    "artifact": "sample-decodedMedia-screenshot-5",
    "item": "screenshot-5",
    "decodedBuild": "example-live-sha",
    "license": "art-obligations",
    "decoded": true
   }
  ],
  "hookPreviews": [
   {
    "id": "desktop",
    "liveSha": "example-live-sha",
    "artifact": "sample-hookPreviews-desktop",
    "viewport": "desktop",
    "previewVersion": "sample-preview-v1",
    "visible": true
   },
   {
    "id": "phone",
    "liveSha": "example-live-sha",
    "artifact": "sample-hookPreviews-phone",
    "viewport": "phone",
    "previewVersion": "sample-preview-v1",
    "visible": true
   }
  ],
  "featureEvidence": [
   {
    "id": "single-player-campaign",
    "liveSha": "example-live-sha",
    "artifact": "sample-featureEvidence-single-player-campaign",
    "feature": "single-player-campaign",
    "evidence": "cap-feature-campaign",
    "verified": true
   },
   {
    "id": "controller-support",
    "liveSha": "example-live-sha",
    "artifact": "sample-featureEvidence-controller-support",
    "feature": "controller-support",
    "evidence": "cap-feature-controller",
    "verified": true
   },
   {
    "id": "rebindable-keys",
    "liveSha": "example-live-sha",
    "artifact": "sample-featureEvidence-rebindable-keys",
    "feature": "rebindable-keys",
    "evidence": "cap-feature-rebind",
    "verified": true
   },
   {
    "id": "photo-mode",
    "liveSha": "example-live-sha",
    "artifact": "sample-featureEvidence-photo-mode",
    "feature": "photo-mode",
    "evidence": "cap-feature-photomode",
    "verified": true
   },
   {
    "id": "cloud-saves",
    "liveSha": "example-live-sha",
    "artifact": "sample-featureEvidence-cloud-saves",
    "feature": "cloud-saves",
    "evidence": "cap-feature-cloudsaves",
    "verified": true
   },
   {
    "id": "achievements",
    "liveSha": "example-live-sha",
    "artifact": "sample-featureEvidence-achievements",
    "feature": "achievements",
    "evidence": "cap-feature-achievements",
    "verified": true
   }
  ]
 }
}
```

## engine/team-memory.mjs

```js
// team-memory v1.0.0: a small append-only memory the templates share inside one game project.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Zero dependencies, Node 18+.
// Vendored byte for byte into each template as engine/team-memory.mjs.
//
// Records live in <game project>/.grokbot-team/memory/<topic>.jsonl, one JSON object per line.
// A template reads every topic it needs before acting and appends only to the topics it owns.
// Records never hold secrets, names, handles, wallets, emails or raw user ids. A person or account
// is referred to by hashSubject(), an HMAC with a salt that lives only in the environment.
//
// CLI (run from the game project root):
//   node engine/team-memory.mjs read <topic> [--all]           active records as JSON lines
//   node engine/team-memory.mjs lint [<memory-dir>]            schema and personal-data lint, exit 1 on problems
//   node engine/team-memory.mjs append <topic> <record.json> --writer <template-id>@<version> --writes <t1,t2>
//   node engine/team-memory.mjs hash <raw-id>                  prints sub_... using GROKBOT_TEAM_SALT
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const MEMORY_VERSION = "1.0.0";
export const TOPICS = ["decisions", "incidents", "entitlements", "balance", "regions", "releases"];
export const CONFIDENCE = ["measured", "reported", "assumed"];
export const FIELDS = ["id", "time", "writer", "topic", "kind", "summary", "data", "source", "confidence", "expires_at", "supersedes"];
export const SALT_ENV = "GROKBOT_TEAM_SALT";
export const LIMITS = { summary: 280, dataBytes: 4096, depth: 5 };

const ID = /^mem_[0-9a-z]{8,12}_[0-9a-f]{8}$/;
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const TEMPLATE_ID = /^[a-z0-9]+-[0-9]{2}-[a-z0-9-]+$/;
const KIND = /^[a-z][a-z0-9-]{1,47}$/;
export const SUBJECT = /^sub_[0-9a-f]{32}$/;

// Keys that carry personal data. Compared after lowercasing and removing "_", "-" and spaces.
const PERSONAL_KEYS = new Set([
  "name", "firstname", "lastname", "fullname", "displayname", "playername", "username", "nickname", "realname",
  "handle", "email", "mail", "emailaddress", "phone", "phonenumber", "mobile", "address", "streetaddress",
  "wallet", "walletaddress", "ip", "ipaddress", "userid", "playerid", "accountid", "customerid", "memberid",
  "deviceid", "advertisingid", "discordid", "twitterid", "xid", "steamid", "psnid", "xboxid", "socialid",
  "password", "passcode", "secret", "token", "apikey", "accesstoken", "refreshtoken", "sessiontoken",
  "privatekey", "seedphrase", "mnemonic", "cardnumber", "creditcard", "iban", "ssn", "dob", "birthdate", "birthday",
]);
const SUBJECT_KEY = /^(subject|subjects|subjectid|subjectids)$/;
const PATTERNS = [
  ["email", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ["handle", /(^|[^\w.@/])@[A-Za-z0-9_]{2,30}\b/],
  ["url", /\bhttps?:\/\/\S+/i],
  ["evm-wallet", /\b0x[0-9a-fA-F]{40}\b/],
  ["btc-wallet", /\bbc1[02-9ac-hj-np-z]{25,62}\b/],
  ["ipv4", /\b(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b/],
  ["ipv6", /\b(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}\b/i],
  ["phone", /\+\d[\d\s().-]{7,}\d/],
  ["long-number-id", /(?<![\w.])\d{9,20}(?![\w.])/],
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["api-key", /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)?[-_]?[A-Za-z0-9_-]{16,}|\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}|\bxai-[A-Za-z0-9]{20,}/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["assigned-secret", /\b(?:api[_-]?key|secret|token|passw(?:or)?d|bearer)\b\s*[:=]\s*\S{8,}/i],
];
// A base58 run that mixes digits, upper and lower case (typical wallet or account address).
function base58Address(s) {
  for (const m of s.matchAll(/[1-9A-HJ-NP-Za-km-z]{32,44}/g)) {
    const t = m[0];
    if (/^[0-9a-f]+$/.test(t)) continue;
    if (/\d/.test(t) && /[A-Z]/.test(t) && /[a-z]/.test(t)) return true;
  }
  return false;
}

// ---------- subject ids ----------
export function hashSubject(rawId, salt = process.env[SALT_ENV]) {
  if (typeof salt !== "string" || salt.length < 16) {
    throw new Error(`hashSubject needs ${SALT_ENV} (16 or more characters) in the environment; refusing to hash without it`);
  }
  if (rawId == null || String(rawId).length === 0) throw new Error("hashSubject needs a non-empty id");
  return "sub_" + crypto.createHmac("sha256", salt).update(String(rawId)).digest("hex").slice(0, 32);
}

// ---------- lint ----------
function walk(value, at, depth, out) {
  if (depth > LIMITS.depth) { out.push(`${at}: nested deeper than ${LIMITS.depth} levels`); return; }
  if (typeof value === "string") {
    for (const [rule, re] of PATTERNS) if (re.test(value)) out.push(`${at}: looks like personal data or a secret (${rule})`);
    if (base58Address(value)) out.push(`${at}: looks like personal data or a secret (base58-address)`);
    return;
  }
  if (Array.isArray(value)) { value.forEach((v, i) => walk(v, `${at}[${i}]`, depth + 1, out)); return; }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      const norm = k.toLowerCase().replace(/[\s_-]/g, "");
      if (PERSONAL_KEYS.has(norm)) out.push(`${at}.${k}: key "${k}" is not allowed in team memory (personal data)`);
      if (SUBJECT_KEY.test(norm)) {
        const ok = [].concat(v).every((x) => typeof x === "string" && SUBJECT.test(x));
        if (!ok) out.push(`${at}.${k}: subject ids must be hashed with hashSubject() (sub_ plus 32 hex)`);
        continue;
      }
      walk(v, `${at}.${k}`, depth + 1, out);
    }
  }
}

// Returns a list of problems. An empty list means the record is valid.
export function lintRecord(r, { writes } = {}) {
  const p = [];
  if (!r || typeof r !== "object" || Array.isArray(r)) return ["record must be a JSON object"];
  for (const k of FIELDS) if (!(k in r)) p.push(`missing field ${k}`);
  for (const k of Object.keys(r)) if (!FIELDS.includes(k)) p.push(`unknown field ${k}`);
  if (typeof r.id !== "string" || !ID.test(r.id)) p.push("id must look like mem_<time36>_<8 hex>");
  if (typeof r.time !== "string" || !UTC.test(r.time) || Number.isNaN(Date.parse(r.time))) p.push("time must be an ISO 8601 UTC time ending in Z");
  if (!r.writer || typeof r.writer !== "object" || !TEMPLATE_ID.test(r.writer.id ?? "") || !SEMVER.test(r.writer.version ?? "") || Object.keys(r.writer).length !== 2) {
    p.push("writer must be { id: <template id>, version: <semver> }");
  }
  if (!TOPICS.includes(r.topic)) p.push(`topic must be one of ${TOPICS.join(", ")}`);
  if (writes && !writes.includes(r.topic)) p.push(`writer may not write topic ${r.topic} (owns: ${writes.join(", ") || "none"})`);
  if (typeof r.kind !== "string" || !KIND.test(r.kind)) p.push("kind must be a short kebab-case word");
  if (typeof r.summary !== "string" || !r.summary.trim() || r.summary.length > LIMITS.summary) p.push(`summary must be 1 to ${LIMITS.summary} characters`);
  if (!r.data || typeof r.data !== "object" || Array.isArray(r.data)) p.push("data must be an object (use {} when empty)");
  else if (Buffer.byteLength(JSON.stringify(r.data)) > LIMITS.dataBytes) p.push(`data is larger than ${LIMITS.dataBytes} bytes; store a file under .grokbot-team/artifacts and cite it in source`);
  if (!r.source || typeof r.source !== "object" || Array.isArray(r.source) || !Object.keys(r.source).length) p.push("source must name at least one of pack, artifact, path, gitSha, liveSha or note");
  if (!CONFIDENCE.includes(r.confidence)) p.push(`confidence must be one of ${CONFIDENCE.join(", ")}`);
  if (r.expires_at !== null && (typeof r.expires_at !== "string" || !UTC.test(r.expires_at) || Date.parse(r.expires_at) <= Date.parse(r.time))) {
    p.push("expires_at must be null or a UTC time after time");
  }
  if (r.supersedes !== null && (typeof r.supersedes !== "string" || !ID.test(r.supersedes))) p.push("supersedes must be null or a record id");
  if (r.supersedes && r.supersedes === r.id) p.push("a record cannot supersede itself");
  const personal = [];
  walk({ summary: r.summary, kind: r.kind, data: r.data, source: r.source }, "record", 0, personal);
  return p.concat(personal);
}

// Lints one topic file's text. Checks every line, unique ids, and that supersedes points to an earlier record.
export function lintText(text, topic, opts = {}) {
  const problems = [], seen = new Set();
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (!line.trim()) { if (i !== lines.length - 1) problems.push(`line ${i + 1}: blank line`); return; }
    let r;
    try { r = JSON.parse(line); } catch { problems.push(`line ${i + 1}: not valid JSON`); return; }
    for (const m of lintRecord(r, { writes: opts.owners?.[r.writer?.id] })) problems.push(`line ${i + 1}: ${m}`);
    if (topic && r.topic !== topic) problems.push(`line ${i + 1}: topic ${r.topic} in ${topic}.jsonl`);
    if (seen.has(r.id)) problems.push(`line ${i + 1}: duplicate id ${r.id}`);
    if (r.supersedes && !seen.has(r.supersedes)) problems.push(`line ${i + 1}: supersedes ${r.supersedes}, which is not an earlier record in this topic`);
    seen.add(r.id);
  });
  return problems;
}

export function lintDir(dir, opts = {}) {
  const problems = [];
  if (!fs.existsSync(dir)) return problems;
  for (const f of fs.readdirSync(dir).sort()) {
    const topic = f.replace(/\.jsonl$/, "");
    if (!f.endsWith(".jsonl") || !TOPICS.includes(topic)) { problems.push(`${f}: unexpected file (one <topic>.jsonl per topic)`); continue; }
    for (const m of lintText(fs.readFileSync(path.join(dir, f), "utf8"), topic, opts)) problems.push(`${f} ${m}`);
  }
  return problems;
}

// True when `after` only adds lines to `before` (the append-only rule). Use it against a backup or the last commit.
export function isAppendOnly(before, after) {
  return after.startsWith(before) && (before === "" || before.endsWith("\n"));
}

// ---------- read and write ----------
export const memoryDir = (root = process.cwd()) => path.join(root, ".grokbot-team", "memory");

export function newId(now = Date.now()) {
  return `mem_${now.toString(36)}_${crypto.randomBytes(4).toString("hex")}`;
}

export function makeRecord({ writer, topic, kind, summary, data = {}, source, confidence, expiresAt = null, supersedes = null, now = new Date() }) {
  return { id: newId(now.getTime()), time: now.toISOString(), writer, topic, kind, summary, data, source, confidence, expires_at: expiresAt, supersedes };
}

export function readTopic(root, topic, { now = new Date(), all = false } = {}) {
  if (!TOPICS.includes(topic)) throw new Error(`unknown topic ${topic}`);
  const file = path.join(memoryDir(root), `${topic}.jsonl`);
  if (!fs.existsSync(file)) return [];
  const records = fs.readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
  if (all) return records;
  const superseded = new Set(records.map((r) => r.supersedes).filter(Boolean));
  return records.filter((r) => !superseded.has(r.id) && (r.expires_at === null || Date.parse(r.expires_at) > now.getTime()));
}

// Appends one record after linting it. `writes` is the list of topics the writing template owns.
export function append(root, record, { writes }) {
  if (!Array.isArray(writes)) throw new Error("append needs { writes: [...topics this template owns] }");
  const problems = lintRecord(record, { writes });
  if (record?.supersedes && !readTopic(root, record.topic, { all: true }).some((r) => r.id === record.supersedes)) {
    problems.push(`supersedes ${record.supersedes}, which is not in ${record.topic}`);
  }
  if (problems.length) throw new Error("team memory refused the record:\n- " + problems.join("\n- "));
  const dir = memoryDir(root);
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, `${record.topic}.jsonl`), JSON.stringify(record) + "\n", { flag: "a" });
  return record;
}

// ---------- CLI ----------
// Compare real paths, so the helper runs from a folder reached through a symlink (macOS /tmp, a linked checkout).
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const [cmd, ...rest] = process.argv.slice(2);
  const flag = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : undefined);
  try {
    if (cmd === "read") {
      for (const r of readTopic(process.cwd(), rest[0], { all: rest.includes("--all") })) console.log(JSON.stringify(r));
    } else if (cmd === "lint") {
      const dir = rest[0] ? path.resolve(rest[0]) : memoryDir();
      const problems = lintDir(dir);
      for (const m of problems) console.log(`PROBLEM ${m}`);
      console.log(`team-memory lint: ${problems.length} problem(s) -> ${problems.length ? "FAIL" : "CLEAN"}`);
      process.exit(problems.length ? 1 : 0);
    } else if (cmd === "append") {
      const [topic, file] = rest;
      const [id, version] = String(flag("--writer") || "").split("@");
      const body = JSON.parse(fs.readFileSync(file, "utf8"));
      const record = makeRecord({ ...body, topic, writer: { id, version } });
      append(process.cwd(), record, { writes: String(flag("--writes") || "").split(",").filter(Boolean) });
      console.log(JSON.stringify(record));
    } else if (cmd === "hash") {
      console.log(hashSubject(rest[0]));
    } else {
      console.error("usage: team-memory.mjs read <topic> [--all] | lint [dir] | append <topic> <record.json> --writer <id>@<version> --writes <topics> | hash <raw-id>");
      process.exit(2);
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
```

## engine/write-pack.mjs

```js
// Write a local evidence pack with artifact files and a game-evidence-v1 producer receipt.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// The receipt shape matches shared/lens-kit/lens-kit.mjs verifyLive().
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonical(value[k])]));
  return value;
}

export function digest(value) {
  return crypto.createHash("sha256").update(JSON.stringify(canonical(value))).digest("hex");
}

export function hashFile(file) {
  const hash = crypto.createHash("sha256");
  const fd = fs.openSync(file, "r");
  const buffer = Buffer.alloc(65536);
  try {
    let length;
    while ((length = fs.readSync(fd, buffer, 0, buffer.length, null)) > 0) hash.update(buffer.subarray(0, length));
    return hash.digest("hex");
  } finally {
    fs.closeSync(fd);
  }
}

function writeArtifactFile(directory, artifact) {
  const rel = artifact.path || `artifacts/${artifact.id}.json`;
  if (path.isAbsolute(rel) || rel.split(/[\\/]/).includes("..")) throw new Error("artifact path must be relative and stay inside the pack folder");
  const dest = path.join(directory, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (artifact.body !== undefined) {
    const body = artifact.body;
    fs.writeFileSync(dest, Buffer.isBuffer(body) ? body : typeof body === "string" ? body : JSON.stringify(body, null, 2) + "\n");
  } else if (!fs.existsSync(dest)) {
    throw new Error(`missing artifact body and file for ${artifact.id}`);
  }
  const { body, ...rest } = artifact;
  return { ...rest, path: rel, sha256: hashFile(dest) };
}

// meta: { producer, profileId, device, hook, gameplayArtifact }
export function writeEvidencePack(directory, pack, meta) {
  if (!meta?.producer || !meta.profileId || !meta.device || !meta.hook || !meta.gameplayArtifact) {
    throw new Error("producer receipt needs producer, profileId, device, hook and gameplayArtifact");
  }
  fs.mkdirSync(directory, { recursive: true });
  const artifacts = (pack.artifacts || []).map((a) => writeArtifactFile(directory, a));
  if (!artifacts.some((a) => a.id === meta.gameplayArtifact && ["capture", "trace"].includes(a.kind))) {
    throw new Error("gameplayArtifact must be a capture or trace in the artifact list");
  }
  const profile = pack.profile || {};
  const out = {
    ...pack,
    artifacts,
    producerReceipt: {
      schema: "game-evidence-v1",
      producer: meta.producer,
      profileId: meta.profileId,
      packId: pack.packId,
      gitSha: pack.gitSha,
      liveSha: pack.liveSha,
      device: meta.device,
      hook: meta.hook,
      gameplayArtifact: meta.gameplayArtifact,
      profileSha256: digest(profile),
      artifactsSha256: digest(artifacts),
      observationsSha256: digest([pack.metrics ?? {}, pack.receipts ?? {}, pack.judgements ?? {}, pack.populations ?? {}, pack.openP0 ?? 0]),
    },
  };
  fs.writeFileSync(path.join(directory, "pack.json"), JSON.stringify(out, null, 2) + "\n");
  return out;
}
```
