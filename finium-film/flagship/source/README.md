# FINIUM — Official Flagship Brand Trailer (60 s, 30 fps, 1800 frames)

Compositions (Root → folder FiniumFlagship):
- `FiniumFlagshipTrailer`: 1080×1920 vertical (primary)
- `FiniumFlagshipTrailerLandscape`: 1920×1080 horizontal

These share the same components, but each format has its own camera keys and layouts (`useFmt().v`). Nothing is cropped from the other format.

| s | scene | file |
|---|---|---|
| 0–7 | City waking up, following Alex | city.tsx |
| 7–15 | Home, financial clutter builds | home.tsx, finance.tsx |
| 15–21 | Freeze, lavender light, clutter reorganises; "A NEW WAY TO LIVE FINANCIALLY." | home.tsx, finance.tsx, Film.tsx |
| 21–29 | Connected financial landscape; camera follows the paycheck | system.tsx |
| 29–37 | Your Funds: five vessels filled in priority order; Alex moves Goals above Spending | funds.tsx |
| 37–45 | Car repair → plan recalculates → approval request → plan updates only after approval | funds.tsx |
| 45–51 | Coordination cards: Planned / Reviewed / Approval required | coord.tsx |
| 51–57.6 | Laptop closes; Alex joins his family in the evening garden | life.tsx |
| 57–60 | Porcelain end card, wordmark, CTA | brand.tsx |

Audio:
- `tools/audio/flagship_vo.py` generates the narration with Kokoro TTS, voice af_heart, which is synthetic.
- `tools/audio/flagship.py` writes the score, SFX and VO placement with ducking, then `mix_raw.wav` is mastered with ffmpeg loudnorm to `public/audio/flagship/mix.wav` (−15 LUFS, −1.2 dBFS peak).

Render:
`npx remotion render src/index.ts FiniumFlagshipTrailer out/flagship/finium-flagship-vertical.mp4 --concurrency=4`

All amounts are illustrative. The trailer shows no live transactions and makes no promise of results; every adjustment waits for the user's approval.
