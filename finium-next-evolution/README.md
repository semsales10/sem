# Finium Personal: The Next Evolution of Finance

A 60-second documentary-style brand manifesto: 30 fps, 1,800 frames.

It is built in Remotion (React). It combines authentic archival and contemporary photography from the Library of Congress with original Finium motion graphics and a small set of clearly labelled 3D *illustrative reconstructions*.

The vertical (1080×1920) and horizontal (1920×1080) versions are composed separately. They share the same scenes, timing and figures, but each has its own framing and layout; neither is a crop of the other.

## Deliverables (`renders/`)

| # | Deliverable | File |
|---|---|---|
| 1 | Vertical 60 s master (captioned) | `Finium_NextEvolution_Vertical_Captioned_60s.mp4` |
| 2 | Horizontal 60 s master (captioned) | `Finium_NextEvolution_Horizontal_Captioned_60s.mp4` |
| 3 | Captioned versions | the two files above, plus `Finium_NextEvolution_60s.en.srt` (sidecar subtitles) |
| 4 | Clean versions (no captions) | `…_Vertical_Clean_60s.mp4`, `…_Horizontal_Clean_60s.mp4` |
| 5 | 30 s edit (vertical) | `Finium_NextEvolution_Vertical_30s.mp4` |
| 6 | 15 s teaser (vertical) | `Finium_NextEvolution_Vertical_15s_Teaser.mp4` |
| 7 | Thumbnail | `stills/thumbnail_1920x1080.jpg`, `stills/thumbnail_1080x1920.jpg` |
| 8 | Six promotional stills, both orientations | `stills/promo_*.jpg` |
| 9 | Narration audio | `public/audio/evolution/vo/s01–s11.wav` + `lines.json` |
| 10 | Music and audio stems | `public/audio/evolution/stems/*.flac`: narration, music, historical ambience, contemporary ambience, SFX, transitions |
| 11 | Reusable animated components | `src/evolution/kit.tsx` |
| 12 | Editable Remotion source | `src/`; run `npm i && npm run dev` |
| 13 | Photo licensing manifest | `docs/ASSET_MANIFEST.md`, `docs/asset_manifest.json` |
| 14 | Arithmetic verification | `docs/ARITHMETIC_VERIFICATION.md`; reproduce with `npm run verify` |
| 15 | Product-claim verification | `docs/PRODUCT_CLAIM_VERIFICATION.md` |

The 3840×2160 master is the `FiniumNextEvolutionOfFinanceUHD` composition. It is rendered with `npm run render:4k` and is not committed: at about 150 MB it exceeds GitHub's per-file limit.

## Components in `kit.tsx`

| Component | Purpose |
|---|---|
| `Photo` (EditorialPhotoLayer) | Cover-fit with focal point, period grades, grain, paper texture, vignette; camera moves never distort the image |
| `DepthPhoto` | Focus pull built from sharp and defocused planes |
| `Annotation` (TrackedFinancialAnnotation) | Anchored to real object positions exported from Blender |
| `Route` (AnimatedMoneyRoute) | Animated money route |
| `Porcelain` (purpose-based container) | UI container |
| `quad` | Perspective-correct homography that puts UI onto the phone, laptop and ATM screens |
| `Title`, `Amount` | Typography and integer-cent amounts |
| `Night`, `PorcelainRoom`, `Scrim` | Environments and backgrounds |

Scene compositions (allocation, adaptive plan, responsibility rail, permission boundary, human montage, brand reveal) are in `scenesA.tsx` and `scenesB.tsx`.

## Timing (frames)

| Scene | Frames | Scene | Frames |
|---|---|---|---|
| 01 Ledger | 0–179 | 07 Adaptive plan | 1050–1229 |
| 02 Institutions | 180–359 | 08 Responsibilities | 1230–1409 |
| 03 Pockets | 360–539 | 09 Boundaries | 1410–1559 |
| 04 Visible | 540–719 | 10 Human life | 1560–1679 |
| 05 Kitchen table | 720–869 | 11 Brand | 1680–1799 |
| 06 Programmable | 870–1049 | | |

## Audio

- **Narration:** a synthetic British male voice (Kokoro TTS, Apache-2.0, preset `bm_george`). It is original and imitates no real narrator. It reads as a mature voice but is synthetic: **for broadcast, re-record with a human voice actor aged 55–70** using `docs/` timings, keeping the same cue points (`src/evolution/timeline.ts`).
- **Score:** original, synthesised in code, in D major at 80 bpm. It follows the brief's arc and ends on a three-note signature at 57.4 s. No existing music or samples are used.
- **Loudness, 60 s mix:** −14.1 LUFS integrated, −2.0 dBTP.
- **Loudness, 30 s and 15 s mixes:** −14.0 and −14.1 LUFS.

## Honest limitations

These are also listed in the manifest.

- No authentic photo of a person at a kitchen table, a hand tapping a card, or friends together was available. Those shots are object-only 3D reconstructions, or the closest public-domain photograph (hikers standing in for "friends").
- Three archival images are low resolution (1024–1536 px), so they look soft at 4K.
- The 30 s and 15 s audio is assembled from the master mix at scene boundaries, with short fades. Music phrases jump at the cuts; a bespoke score edit would be smoother.
