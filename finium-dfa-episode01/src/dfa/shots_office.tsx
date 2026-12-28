/** Office shots: 01 stamp, 02 Alex, 03 Martin, 05 schedule, 08 benefits, 09 salary, 10a "for years". */
import React from "react";
import type { Quality } from "../three/engine/Stage";
import type { V3 } from "../three/engine/math";
import type { Face } from "../three/figure/face";
import type { Rig } from "../three/figure/rig";
import { lerpRig } from "../three/figure/moves";
import { AlexRig, ALEX_FACE, deskSit, faceAt, glassesAdjust, hunch, lowSit, MartinWhitmoreRig, MARTIN_FACE, mixFace, slideAcross, withLips } from "./cast";
import { cam, fixed, push, Shot, usePortrait } from "./camera";
import { L_OFFICE } from "./looks";
import { DFAAppointmentLetter, DFABenefitsBrochure, DFACompensationStatement, DFAInterviewOffice, DFAUnfoldingDocument, docZ, flipStart, OFFICE, StampInHand } from "./office";
import { Envelope, RubberStamp } from "./machinery";
import { BEAT, CUE, clamp01, lerp, outBack, win } from "./timeline";

export type SP = { t: number; quality: Quality };

// ------------------------------------------------------------------ continuous performance in the office
/** Martin's body over the whole episode (office scenes). */
export const martinPose = (t: number): Rig => {
  let r = hunch(deskSit(t, 0.85), 0.9);
  // 01: reaching to stamp (body leans in)
  r = { ...r, pitch: r.pitch + 0.12 * (1 - win(t, 1.3, 2.2)) };
  // 03: the glasses push
  const g = Math.min(win(t, 5.85, 6.2), 1 - win(t, 6.45, 6.85));
  if (g > 0) r = glassesAdjust(r, g);
  // 05: pushes the folded schedule off the desk
  const p = Math.min(win(t, CUE.m3 + 0.05, CUE.m3 + 0.45), 1 - win(t, BEAT.docDrop, BEAT.docDrop + 0.5));
  if (p > 0) r = slideAcross(r, p * 0.9);
  // after the drop he sits back a little and watches it go
  if (t > BEAT.docDrop && t < 21) r = { ...r, pitch: r.pitch - 0.05, headPitch: r.headPitch + 0.18 };
  // 08: brochure slide
  const b = Math.min(win(t, 33.15, 33.55), 1 - win(t, 33.9, 34.3));
  if (b > 0) r = slideAcross(r, b);
  // 09: envelope slide
  const e = Math.min(win(t, 39.0, 39.35), 1 - win(t, 39.6, 40.0));
  if (e > 0) r = slideAcross(r, e);
  return r;
};
export const martinFace = (t: number): Face => {
  let f: Face = MARTIN_FACE.deadpan;
  if (t > BEAT.docDrop && t < 21) f = mixFace(MARTIN_FACE.deadpan, MARTIN_FACE.reading, 0.6);
  if (t > 41 && t < 43) f = MARTIN_FACE.over;
  if (t > 45) f = mixFace(MARTIN_FACE.deadpan, MARTIN_FACE.weary, 0.4);
  // he looks at Alex (down, since Alex sits so low)
  const look: [number, number] = t > BEAT.docDrop && t < 21 ? [0.25, -0.75] : [0, -0.35];
  return withLips(faceAt(f, t, 3, look, 0.6), "martin", t, 0.8);
};
/** Alex in the low chair. */
export const alexPose = (t: number): Rig => {
  let r = lowSit(t);
  // 05: turns to follow the schedule along the floor (it runs on Alex's left, toward his back)
  if (t > BEAT.docDrop && t < 21) {
    const front = docFront(t);
    const yaw = Math.atan2(-(OFFICE.docX - 0), front - OFFICE.alex[2]); // in Alex's local frame (heading π)
    r = { ...r, headYaw: lerp(0, Math.max(-1.25, Math.min(1.25, -yaw * 0.7)), win(t, 13.0, 13.6)), headPitch: 0.35, twist: -0.25 * win(t, 15, 17) };
  }
  // 09: leans in and opens the envelope on the desk
  const reach = Math.min(win(t, 39.75, 40.1), 1 - win(t, 40.75, 41.2));
  if (reach > 0) r = lerpRig(r, { ...r, pitch: 0.5, shL: -1.45, shR: -1.45, elL: -0.2, elR: -0.2, inL: 0.25, inR: 0.25, headPitch: 0.25 }, reach);
  return r;
};
const docFront = (t: number) => {
  let z = docZ(1);
  for (let k = 1; k <= 6; k++) if (t > flipStart(k)) z = docZ(k + 1);
  return z;
};
export const alexFace = (t: number): Face => {
  let f: Face = ALEX_FACE.curious;
  if (t > 3.5 && t < 8) f = ALEX_FACE.confused;
  if (t > 12 && t < 21) f = mixFace(ALEX_FACE.confused, ALEX_FACE.dawning, win(t, 15, 18));
  if (t > 33 && t < 39) f = ALEX_FACE.flat;
  if (t > 39 && t < 41.5) f = ALEX_FACE.curious;
  if (t > 41.5) f = mixFace(ALEX_FACE.flat, ALEX_FACE.dawning, 0.35);
  const look: [number, number] | undefined = t > 12.8 && t < 21 ? undefined : [0, 0.4];
  return withLips(faceAt(f, t, 7, look), "alex", t);
};

const Martin: React.FC<{ t: number }> = ({ t }) => <MartinWhitmoreRig pose={martinPose(t)} face={martinFace(t)} position={OFFICE.martin} heading={0} t={t} />;
const Alex: React.FC<{ t: number; holdR?: React.ReactNode }> = ({ t, holdR }) => <AlexRig pose={alexPose(t)} face={alexFace(t)} position={OFFICE.alex} heading={Math.PI} t={t + 2} holdR={holdR} />;
const Room: React.FC<{ t: number } & Partial<React.ComponentProps<typeof DFAInterviewOffice>>> = (p) => <DFAInterviewOffice {...p} />;

// ------------------------------------------------------------------ stamp position on the letter
const STAMP_AT: V3 = [OFFICE.letter[0] + 0.041, OFFICE.deskTop, OFFICE.letter[2] + 0.034];
const stampY = (t: number) => {
  if (t < BEAT.stampHit) {
    const u = clamp01((t - 0.05) / (BEAT.stampHit - 0.05));
    return 0.32 * (1 - u * u);
  }
  if (t < BEAT.stampHit + 0.18) return 0;
  return 0.45 * win(t, BEAT.stampHit + 0.18, BEAT.stampLift + 0.3);
};

// =============================================================== 01: HIRED
export const S01: React.FC<SP> = ({ t, quality }) => {
  const p = usePortrait();
  const c = cam(
    p,
    push(0, 3, { pos: [0.34, 1.3, -0.06], look: [0.06, 0.826, -0.56], fov: 34 }, { pos: [0.29, 1.24, -0.12], look: [0.07, 0.826, -0.55], fov: 32 }),
    push(0, 3, { pos: [0.1, 1.36, -0.2], look: [0.06, 0.826, -0.56], fov: 40 }, { pos: [0.09, 1.3, -0.24], look: [0.07, 0.826, -0.55], fov: 37 }),
    t,
  );
  const ink = t >= BEAT.stampHit ? 1 : 0;
  const squash = t >= BEAT.stampHit && t < BEAT.stampHit + 0.18 ? Math.sin(((t - BEAT.stampHit) / 0.18) * Math.PI) : 0;
  return (
    <Shot cam={c} look={L_OFFICE} focus={[0.06, 0.83, -0.55]} quality={quality} extent={2.5} focusRange={0.35} bokeh={2.2}>
      <Room t={t} />
      <DFAAppointmentLetter ink={ink} />
      {t < 2.4 ? <StampInHand position={STAMP_AT} y={stampY(t)} squash={squash} /> : <RubberStamp position={OFFICE.stampHome} rotationY={0.3} />}
    </Shot>
  );
};

// =============================================================== 02: the applicant
export const S02: React.FC<SP> = ({ t, quality }) => {
  const p = usePortrait();
  const c = cam(
    p,
    push(3, 6, { pos: [0.95, 1.78, -2.3], look: [-0.1, 0.6, 0.9], fov: 40 }, { pos: [0.88, 1.72, -2.15], look: [-0.1, 0.58, 0.9], fov: 37 }),
    push(3, 6, { pos: [0.7, 1.85, -2.3], look: [-0.05, 0.5, 0.95], fov: 50 }, { pos: [0.65, 1.8, -2.15], look: [-0.05, 0.5, 0.95], fov: 47 }),
    t,
  );
  return (
    <Shot cam={c} look={L_OFFICE} focus={[0, 0.8, 0.95]} quality={quality} extent={5} focusRange={2.2}>
      <Room t={t} />
      <Martin t={t} />
      <Alex t={t} />
      <DFAAppointmentLetter ink={1} />
      <RubberStamp position={OFFICE.stampHome} rotationY={0.3} />
    </Shot>
  );
};

// =============================================================== 03: "Nobody does."
export const S03: React.FC<SP> = ({ t, quality }) => {
  const p = usePortrait();
  const c = cam(
    p,
    push(6, 8, { pos: [0.16, 1.13, 0.6], look: [0.0, 1.48, -1.5], fov: 26 }, { pos: [0.14, 1.12, 0.46], look: [0.0, 1.49, -1.5], fov: 25 }),
    push(6, 8, { pos: [0.1, 1.1, 0.65], look: [0.0, 1.42, -1.5], fov: 34 }, { pos: [0.09, 1.09, 0.52], look: [0.0, 1.43, -1.5], fov: 33 }),
    t,
  );
  return (
    <Shot cam={c} look={L_OFFICE} focus={[0, 1.42, -1.42]} quality={quality} extent={4} focusRange={0.8} bokeh={2.4}>
      <Room t={t} />
      <Martin t={t} />
      <DFAAppointmentLetter ink={1} />
      <RubberStamp position={OFFICE.stampHome} rotationY={0.3} />
    </Shot>
  );
};

// =============================================================== 05: Schedule A unfolds across the floor
const docKeys = (off: V3, fov: number, lookY = 0.0) => {
  const keys: { t: number; pos: V3; look: V3; fov: number }[] = [
    { t: 12.0, pos: [1.9, 1.5, 1.3], look: [0.25, 0.95, -0.9], fov: fov - 4 },
    { t: 12.9, pos: [1.9, 1.75, 1.6], look: [0.5, 0.35, -0.3], fov },
  ];
  for (let k = 1; k <= 6; k++) {
    const look: V3 = [OFFICE.docX, lookY, docZ(k) + 0.35];
    keys.push({ t: flipStart(k) + 0.25, pos: [look[0] + off[0], off[1], Math.min(4.5, look[2] + off[2])], look, fov });
  }
  return keys;
};
export const S05: React.FC<SP> = ({ t, quality }) => {
  const p = usePortrait();
  const c = cam(p, docKeys([1.15, 1.75, 1.45], 44), docKeys([0.75, 2.05, 1.35], 56), t, false);
  return (
    <Shot cam={c} look={L_OFFICE} focus={[OFFICE.docX, 0.1, docFront(t) - 0.4]} quality={quality} extent={6} focusRange={3}>
      <Room t={t} />
      <Martin t={t} />
      <Alex t={t} />
      <DFAUnfoldingDocument t={t} />
      <RubberStamp position={OFFICE.stampHome} rotationY={0.3} />
    </Shot>
  );
};

// =============================================================== 08: benefits
const BROCH: V3 = [0.12, OFFICE.deskTop + 0.002, -0.4];
const brochPos = (t: number): V3 => [BROCH[0], BROCH[1], lerp(-0.92, BROCH[2], win(t, 33.2, 33.85))];
const brochOpen = (t: number) => outBack((t - 34.75) / 0.7);
const printerSheets = (t: number) => 6 + Math.floor(Math.max(0, t - BEAT.printer) * 26);
const printerFeed = (t: number) => (t > BEAT.printer && t < 39 ? ((t - BEAT.printer) * 26) % 1 : 0);
const cartX = (t: number) => lerp(4.2, 1.05, outBack((t - BEAT.cartIn) / 0.9));
export const S08: React.FC<SP> = ({ t, quality }) => {
  const p = usePortrait();
  const sub = t < 34.6 ? "a" : t < 36.7 ? "b" : t < 38.0 ? "c" : "d";
  const room = <Room t={t} calendarCircle={win(t, BEAT.sundayCircle, BEAT.sundayCircle + 0.6)} printerSheets={printerSheets(t)} printerFeed={printerFeed(t)} cartX={t > BEAT.cartIn ? cartX(t) : null} />;
  const broch = <DFABenefitsBrochure position={brochPos(t)} rotation={[0, 0, 0]} open={brochOpen(t)} />;
  if (sub === "a") {
    const c = cam(p, push(33, 34.6, { pos: [3.05, 1.35, -0.25], look: [-0.1, 0.85, -0.3], fov: 46 }, { pos: [2.95, 1.33, -0.25], look: [-0.1, 0.85, -0.3], fov: 44 }), push(33, 34.6, { pos: [3.0, 1.5, -0.2], look: [-0.1, 0.8, -0.3], fov: 62 }, { pos: [2.9, 1.48, -0.2], look: [-0.1, 0.8, -0.3], fov: 60 }), t);
    return (
      <Shot cam={c} look={L_OFFICE} focus={[0, 1.0, -0.3]} quality={quality} extent={5} focusRange={2.5}>
        {room}
        <Martin t={t} />
        <Alex t={t} />
        {broch}
      </Shot>
    );
  }
  if (sub === "b") {
    const c = cam(p, push(34.6, 36.7, { pos: [0.12, 1.2, -0.18], look: [0.12, 0.826, -0.41], fov: 34 }, { pos: [0.12, 1.12, -0.22], look: [0.12, 0.826, -0.41], fov: 32 }), push(34.6, 36.7, { pos: [0.12, 1.3, -0.3], look: [0.12, 0.826, -0.42], fov: 30 }, { pos: [0.12, 1.24, -0.32], look: [0.12, 0.826, -0.42], fov: 28 }), t);
    return (
      <Shot cam={c} look={L_OFFICE} focus={[0.12, 0.83, -0.4]} quality={quality} extent={2} focusRange={0.4} bokeh={2}>
        {room}
        {broch}
      </Shot>
    );
  }
  if (sub === "c") {
    const c = cam(p, push(36.7, 38, { pos: [-1.3, 1.75, 3.9], look: [0.9, 0.7, 0.7], fov: 46 }, { pos: [-1.2, 1.7, 3.75], look: [0.95, 0.7, 0.7], fov: 45 }), push(36.7, 38, { pos: [-0.9, 2.0, 4.3], look: [1.0, 0.55, 0.8], fov: 58 }, { pos: [-0.85, 1.95, 4.2], look: [1.0, 0.55, 0.8], fov: 57 }), t);
    return (
      <Shot cam={c} look={L_OFFICE} focus={[0.9, 0.8, 1.0]} quality={quality} extent={6} focusRange={4}>
        {room}
        <Martin t={t} />
        <Alex t={t} />
        {broch}
      </Shot>
    );
  }
  const c = cam(p, fixed([2.15, 1.62, 0.32], [3.17, 1.62, 0.3], 34), fixed([2.3, 1.58, 0.47], [3.17, 1.58, 0.47], 40), t);
  return (
    <Shot cam={c} look={L_OFFICE} focus={[3.17, 1.62, 0.3]} quality={quality} extent={3} focusRange={0.8}>
      {room}
    </Shot>
  );
};

// =============================================================== 09: compensation
const ENV_AT: V3 = [0.06, OFFICE.deskTop + 0.002, -0.36];
const envPos = (t: number): V3 => [ENV_AT[0], ENV_AT[1], lerp(-0.95, ENV_AT[2], win(t, 39.05, 39.5))];
const STATE_AT: V3 = [0.07, OFFICE.deskTop + 0.004, -0.64];
export const S09: React.FC<SP> = ({ t, quality }) => {
  const p = usePortrait();
  const room = <Room t={t} calendarCircle={1} printerSheets={printerSheets(39)} cartX={cartX(39)} />;
  const flap = win(t, 40.15, 40.45);
  const slide = win(t, 40.4, 40.75);
  const stmt = slide > 0 ? <DFACompensationStatement position={[STATE_AT[0], STATE_AT[1], lerp(-0.36, STATE_AT[2] + 0.04, slide)]} rotation={[0, 0.03, 0]} /> : null;
  const env = <Envelope position={envPos(t)} rotationY={Math.PI} flap={flap} />;
  if (t < 40.6) {
    const c = cam(p, push(39, 40.6, { pos: [3.05, 1.35, -0.25], look: [-0.1, 0.85, -0.3], fov: 46 }, { pos: [2.9, 1.32, -0.27], look: [-0.1, 0.84, -0.32], fov: 43 }), push(39, 40.6, { pos: [3.0, 1.5, -0.2], look: [-0.1, 0.8, -0.3], fov: 62 }, { pos: [2.9, 1.47, -0.22], look: [-0.1, 0.8, -0.3], fov: 59 }), t);
    return (
      <Shot cam={c} look={L_OFFICE} focus={[0, 1.0, -0.3]} quality={quality} extent={5} focusRange={2.5}>
        {room}
        <Martin t={t} />
        <Alex t={t} />
        {env}
        {stmt}
      </Shot>
    );
  }
  if (t < 41.35) {
    const c = cam(p, push(40.6, 41.35, { pos: [0.07, 1.12, -0.42], look: [0.07, 0.826, -0.57], fov: 31 }, { pos: [0.07, 1.06, -0.45], look: [0.07, 0.826, -0.57], fov: 29 }), push(40.6, 41.35, { pos: [0.07, 1.3, -0.48], look: [0.07, 0.826, -0.55], fov: 40 }, { pos: [0.07, 1.24, -0.49], look: [0.07, 0.826, -0.55], fov: 38 }), t);
    return (
      <Shot cam={c} look={L_OFFICE} focus={[0.07, 0.83, -0.6]} quality={quality} extent={2} focusRange={0.35} bokeh={2}>
        {room}
        {env}
        {stmt}
      </Shot>
    );
  }
  if (t < 42.6) {
    const c = cam(p, push(41.35, 42.6, { pos: [0.16, 1.13, 0.45], look: [0.0, 1.42, -1.5], fov: 22 }, { pos: [0.15, 1.12, 0.38], look: [0.0, 1.43, -1.5], fov: 21 }), push(41.35, 42.6, { pos: [0.1, 1.1, 0.5], look: [0.0, 1.38, -1.5], fov: 30 }, { pos: [0.09, 1.1, 0.44], look: [0.0, 1.39, -1.5], fov: 29 }), t);
    return (
      <Shot cam={c} look={L_OFFICE} focus={[0, 1.42, -1.42]} quality={quality} extent={4} focusRange={0.8} bokeh={2.4}>
        {room}
        <Martin t={t} />
        {env}
        {stmt}
      </Shot>
    );
  }
  // Alex, from Martin's eye line: small in the frame, a long pause after "Right."
  const c = cam(p, push(42.6, 45, { pos: [-0.12, 1.5, -1.0], look: [0.0, 0.95, 0.95], fov: 28 }, { pos: [-0.1, 1.48, -0.85], look: [0.0, 0.95, 0.95], fov: 26 }), push(42.6, 45, { pos: [-0.08, 1.52, -1.0], look: [0.0, 0.85, 0.95], fov: 36 }, { pos: [-0.07, 1.5, -0.88], look: [0.0, 0.85, 0.95], fov: 34 }), t);
  return (
    <Shot cam={c} look={L_OFFICE} focus={[0, 1.05, 0.95]} quality={quality} extent={4} focusRange={1.0} bokeh={2.0}>
      {room}
      <Alex t={t} />
      {env}
      {stmt}
    </Shot>
  );
};

// =============================================================== 10a: "Technically, you've been doing this for years."
export const DESK_TOP_CAM = { pos: [0.05, 2.25, -0.62] as V3, look: [0.05, 0.826, -0.6] as V3 };
export const S10a: React.FC<SP> = ({ t, quality }) => {
  const p = usePortrait();
  const room = <Room t={t} calendarCircle={1} printerSheets={printerSheets(39)} cartX={cartX(39)} />;
  if (t < 47.9) {
    const c = cam(p, push(45, 47.9, { pos: [0.55, 1.25, 0.25], look: [0.0, 1.32, -1.5], fov: 32 }, { pos: [0.35, 1.25, -0.05], look: [0.0, 1.36, -1.5], fov: 28 }), push(45, 47.9, { pos: [0.35, 1.22, 0.3], look: [0.0, 1.3, -1.5], fov: 42 }, { pos: [0.22, 1.22, 0.0], look: [0.0, 1.33, -1.5], fov: 38 }), t);
    return (
      <Shot cam={c} look={L_OFFICE} focus={[0, 1.4, -1.45]} quality={quality} extent={4} focusRange={1.0} bokeh={2}>
        {room}
        <Martin t={t} />
        <DFACompensationStatement position={STATE_AT} rotation={[0, 0.03, 0]} />
        <Envelope position={ENV_AT} rotationY={Math.PI} flap={1} />
      </Shot>
    );
  }
  // top-down on the desk: the composition the match cut picks up at home
  const c = cam(p, push(47.9, 48.9, { ...DESK_TOP_CAM, fov: 40 }, { pos: [0.05, 2.1, -0.62], look: DESK_TOP_CAM.look, fov: 40 }), push(47.9, 48.9, { ...DESK_TOP_CAM, fov: 52 }, { pos: [0.05, 2.1, -0.62], look: DESK_TOP_CAM.look, fov: 52 }), t);
  return (
    <Shot cam={c} look={L_OFFICE} focus={[0.05, 0.83, -0.6]} quality={quality} extent={3} focusRange={1.2} bokeh={1}>
      {room}
      <Martin t={t} />
      <DFACompensationStatement position={STATE_AT} rotation={[0, 0.03, 0]} />
      <Envelope position={ENV_AT} rotationY={Math.PI} flap={1} />
      <RubberStamp position={OFFICE.stampHome} rotationY={0.3} />
    </Shot>
  );
};
