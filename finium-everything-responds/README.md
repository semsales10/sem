# Finium — Everything responds (15 s vertical ad)

1080×1920, 60 fps, 900 frames, H.264 + AAC 320k. No voiceover. Original synthesised sound design, −14.1 LUFS and −1.9 dBTP.

> The interface is an illustrative preview. Finium Personal is in development. Both messages appear on screen throughout.

## Beats
| Time | Picture | Type |
|---|---|---|
| 0–3 s | The phone turns in from a side angle. The live interface shows income and the plan. | "Life changes." passes behind the phone |
| 3–6 s | The words fly into the income card. A ripple runs through it, a notification drops in and income counts from $4,200 to $4,800. | "Your income increases." |
| 6–10 s | The camera moves in. The plan reorganises: emergency savings +$200, retirement +$150, household +$100, home deposit +$150, with a progress bar on each. The user approves the change. | "Everything responds." |
| 10–13 s | The phone moves forward, with type behind and in front of it. | "Your financial life." (behind) · "Working as one." (in front) |
| 13–15 s | The final product shot, with the logo above. | "Let your money work for you." |

## How it is built
- `src/respond/Film.tsx`: a CSS-3D phone built as an extruded 17-layer titanium body, a back panel, a bezel, the live screen, glass reflections that follow the rotation, and a floor shadow. It shares one `preserve-3d` scene with the typography, so words can pass behind and in front of the phone for real. The phone and camera move on Catmull-Rom keyframes, so speed changes smoothly and the motion never stops dead.
- `src/respond/Screen.tsx`: the Finium interface, animated frame by frame. It is not a screenshot.
- `src/respond/plan.ts`: every figure is in integer cents and checked on load. The $600 raise is split exactly across the four areas, and no area goes past its target.
- `tools/audio/respond_score.py`: the sound design, synthesised from scratch with no samples. Stems are in `public/audio/respond/stems/`.

## Limits
- The phone is rendered in the browser, not in a 3D package. It reads as a real object in motion, but it is not photoreal: there is no ray-traced metal or environment reflections. For photoreal, I'd render the phone in Blender and composite the live screen onto it.
- The phone design is generic (no Apple branding or marks).
