# FINIUM ORIGINALS: "The Job You Never Applied For", Episode 01: "Your Second Job"

A 60 s hand-drawn editorial ink comedy (1800 frames, 30 fps).
- Vertical master: 1080×1920.
- Horizontal master: 1920×1080. Every shot is composed separately for it, not cropped from the vertical.
- Sound: H.264 + AAC. The mix is −14.2 LUFS with a −1.9 dBTP peak.
- Everything in it is original: the drawing system, characters, environments, score and foley. There are no samples, no stock and no real brands.
- Voices are synthetic (Kokoro TTS), not clones of anyone.

## Deliverables (`renders/`)
| File | What |
|---|---|
| `Ep01_YourSecondJob_Vertical_Captioned_1080x1920.mp4` | vertical master with burned-in captions |
| `Ep01_YourSecondJob_Vertical_Clean_1080x1920.mp4` | vertical, no captions (use `captions/Ep01.srt`) |
| `Ep01_YourSecondJob_Horizontal_Captioned_1920x1080.mp4` / `_Clean_` | horizontal masters |
| `cuts/Ep01_ComedicEdit_15s_*.mp4` | 15 s edit: arrival → "second shift" → clipboard → $0.00 / unpaid / benefits / "your own money" → end card |
| `cuts/Ep01_SecondShift_10s_*.mp4` | 10 s clip (door → Martin → clipboard → the list starts) |
| `cuts/Ep01_ZeroDollars_*.mp4` | the compensation statement scene (8.8 s) |
| `cuts/Ep01_PerformanceReview_*.mp4` | the time-lapse evening and performance review (9.1 s) |
| `stills/` | 4 promo stills, a thumbnail, the cast line-up and the approved style frames |
| `audio/` | dialogue takes (`vo/*.wav`), the stems (music, ambience, foley, sfx, martin, alex, colleague, narration; they sum to the mix) and the mastered mix |

## Source
- `src/episode01/ink.tsx`: the brush-stroke engine. It handles variable width, taper, wobble, overshoot, line boil on fours and paper grain.
- `src/episode01/persp.tsx`: a 3D pinhole camera plus a painter's-order `Sketch` (boxes, faces, hatching, perspective text).
- `src/episode01/figures.tsx`: character rigs for Alex, Martin and 5 clerks.
  - Built from specs (proportions, hair, glasses, jacket, hunch).
  - 12 mouth shapes, blinks, brows, front and back views.
  - These are the editable character art: change a spec or pose and everything redraws.
- `src/episode01/room.tsx`: the home environment and furniture kit.
- `src/episode01/office.tsx`: the Department (desk, cabinets, printer, conference table, retirement calendar, org chart, envelope), with every piece animated in and retracted, plus the five employees' routines.
- `src/episode01/docs.tsx`: the documents (clipboard, org chart, compensation statement, performance review), the analogue clock and Alex's workplace.
- `src/episode01/timeline.ts`: the single cue sheet. It holds the dialogue starts and every physical beat, and the score script reads it too.
- `src/episode01/Film.tsx`: the shot list and per-orientation cameras (`FiniumYourSecondJobEpisode01`, `…H`). Props: `orient`, `captions`, `audio`.
- `tools/audio/ep01_vo.py` (dialogue + lip-sync data), `tools/audio/ep01_score.py` (score, foley, mix, stems), `tools/episode01/cuts.sh` (social cuts).

## Rebuild
```bash
python3 tools/audio/ep01_vo.py && python3 tools/audio/ep01_score.py
```

```bash
ffmpeg -y -i public/audio/ep01/mix_raw.wav -af "volume=10.1dB,aresample=192000,alimiter=limit=0.79:attack=1:release=60:level=disabled,aresample=48000" public/audio/ep01/mix.wav
```

```bash
npx remotion render src/index.ts FiniumYourSecondJobEpisode01 out/ep01_v.mp4 --props='{"orient":"v","captions":true}'
```

## Honest limitations
- **The rig is 2D front/back, not profile.**
  - Walks are read three-quarter or from behind.
  - There is no true side-view walk, and the hands are simple.
  - The acting is deliberate and held on twos. It is not the fluid character animation of a hand-animated studio short.
- **The voices are synthetic TTS.** They are clean, but flat next to real actors. The dialogue takes drop in by file name (`public/audio/ep01/vo/<id>.wav`) if you record real ones; the lip sync is regenerated from the audio.
- **I can't listen to audio.** The mix was checked by measurement (loudness, peaks, stems summing to the mix) and by cue placement, not by ear.
- **Some props are simplified.** The close-ups at the reception desk are simpler than the wides.
