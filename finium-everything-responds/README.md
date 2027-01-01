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
- **Photoreal phone body:** `blender/phone.py` renders it in Blender Cycles, one RGBA frame per video frame (`public/respond/phone/phone_0000…0899.png`). The frames come to about 880 MB, so they are not committed; rebuild them with the commands below. It is an original, generic design: a titanium frame (metal with a directional grain), softened edges, glossy black front glass, a frosted back, a three-lens camera module and side buttons. The studio uses softbox strips seen only in the reflections, plus key and rim lights.
- **Matched camera:** the Blender camera copies the film's CSS perspective exactly: 2600 px perspective, centre at 540×864, a 86.67 mm lens on a 36 mm sensor, and a shift of −96/1080. Both read the same motion curves (`src/respond/motion.ts` → `tools/respond_xform.mts` → `blender/phone_xform.json`). I checked the screen corners numerically, and the two agree to within 0.1 px.
- **Live screen:** `src/respond/Screen.tsx` is drawn in the browser, so it stays crisp and animates on every frame. It sits on the rendered display glass, and the glass reflections from the Blender render are blended back over it, clipped to the projected screen outline.
- **Typography:** the text is split into layers behind and in front of the phone, in the same 3D space.
- **Numbers:** `src/respond/plan.ts` holds every figure in integer cents and checks them on load. The $600 raise is split exactly across the four areas.
- **Sound:** `tools/audio/respond_score.py`, synthesised from scratch with no samples.

Rebuild the phone frames (about 50 minutes on 4 CPU cores):

```bash
node --experimental-strip-types tools/respond_xform.mts blender/phone_xform.json
```

```bash
SPP=8 python blender/phone.py
```

Run the second command with a Python that has the `bpy` module (Blender 5.3).

## Limits
- The screen content is a flat composite. The glass reflections over it come from the render, but the screen does not catch shadows from the studio.
- The floor shadow is a soft 2D shadow, not a ray-traced contact shadow. Rendering one cost about 6× the render time.
- The phone is a generic design with no real-brand marks.
