/**
 * BlueprintCity: one fixed architectural perspective of a living street, drawn as a cyanotype.
 * Layering (ArchitecturalOcclusion): ground, far blocks, far cross-street objects, middle blocks, near cross-street
 * objects, near blocks, then everything on the avenue sorted by depth. Lines of sight to anything on the avenue never
 * pass through a building, so this ordering is exact for the avenue and correct for each cross street.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CAM_TALL, CAM_WIDE, project, type Cam } from "./camera";
import { C, CROSS, CROSS2, FPS, LOOP, mod } from "./core";
import { buildingDraws, drawCivic, drawSkyline, type BuildingDraw } from "./arch";
import { drawGround } from "./ground";
import { Layers } from "./render";
import { CAST, DOOR_EVENTS, sampleMember } from "./cast";
import { Pen, at } from "./pen";
import { since, smooth } from "./core";
import { Figure, type PoseIn } from "./rig";
import { trafficAt } from "./traffic";
import { vehicleNode } from "./vehicles";
import { Birds, envDrawables } from "./env";
import { FinanceLayer } from "./finance";
import { BUILDINGS } from "./world";

export type Drawable = { depth: number; zone: number; key: string; node: React.ReactNode };
/** Zone of a ground position: 0 = avenue, 1 = first cross street, 2 = second, 9 = inside buildings. */
export const zoneOf = (x: number, z: number) => (Math.abs(x) <= 10.6 || z < 0.3 ? 0 : Math.abs(z - CROSS) < 8 ? 1 : Math.abs(z - CROSS2) < 8 ? 2 : 9);
/** Building whose ground-floor interior contains a point (people seen through glass and doors). */
export const buildingAt = (x: number, z: number) => BUILDINGS.find((b) => Math.sign(x) === b.side && Math.abs(x) > 10.5 + (b.xo ?? 0) + 0.3 && z > b.z0 + 0.05 && z < b.z1 - 0.05 && Math.abs(x) < 10.5 + (b.xo ?? 0) + b.depth);

const memo = <T,>(f: (c: Cam) => T) => { const m = new Map<string, T>(); return (c: Cam) => { let v = m.get(c.id); if (v === undefined) m.set(c.id, (v = f(c))); return v; }; };
const groundFor = memo(drawGround);
const civicFor = memo(drawCivic);
const skylineFor = memo(drawSkyline);

/** CyanotypeTexture: stable paper grain, tonal drift and fibres composited over the whole drawing (never per-frame noise). */
export const CyanotypeTexture: React.FC<{ cam: Cam }> = ({ cam }) => (
  <image href={staticFile(`blueprint/paper-${cam.id}-overlay.png`)} x={0} y={0} width={cam.W} height={cam.H} preserveAspectRatio="none" style={{ pointerEvents: "none" }} />
);

export const PerspectiveGrid: React.FC<{ cam: Cam }> = ({ cam }) => {
  const vp = project(cam, [0, cam.pos[1], 1e6]);
  const rays = [-60, -30, -14, -7, 7, 14, 30, 60].map((x) => project(cam, [x, 0, -10]));
  return (
    <g stroke={C.ink3} strokeOpacity={0.12} strokeWidth={0.35} fill="none">
      <path d={`M0 ${vp[1]}L${cam.W} ${vp[1]}`} strokeDasharray="6 10" />
      {rays.map((r, i) => <path key={i} d={`M${vp[0]} ${vp[1]}L${r[0]} ${r[1]}`} strokeDasharray="2 9" />)}
    </g>
  );
};

/** Door leaves swing open around each pass through a doorway (events come from the routes). */
const doorOpen = (id: string, t: number) => { let o = 0; for (const e of DOOR_EVENTS) if (e.id === id) { const u = since(t, e.t); o = Math.max(o, u < -0.6 || u > 2.6 ? 0 : Math.min(smooth((u + 0.6) / 0.6), smooth((2.6 - u) / 0.9))); } return o; };
const DoorLeaves: React.FC<{ cam: Cam; d: BuildingDraw; t: number }> = ({ cam, d, t }) => {
  if (!d.doors.length) return null;
  const pen = new Pen(cam);
  for (const ds of d.doors) {
    const th = doorOpen(ds.id, t) * 1.25;
    const hu = ds.u + ds.hinge * (ds.w / 2), L = ds.w * 0.98;
    const P = (k: number, v: number) => at(ds.F, hu - ds.hinge * Math.cos(th) * L * k, v, Math.sin(th) * L * k + 0.02);
    const leaf = [P(0, 0.02), P(1, 0.02), P(1, ds.h), P(0, ds.h)];
    pen.layer(); pen.fill(leaf); pen.poly(leaf, "feat", true);
    pen.poly([P(0.14, 0.35), P(0.86, 0.35), P(0.86, ds.h - 0.2), P(0.14, ds.h - 0.2)], "fine", true);
    pen.seg(P(0.84, 1.0), P(0.84, 1.25), "fine");
  }
  return <Layers layers={pen.out()} />;
};

const Building: React.FC<{ d: BuildingDraw; interior?: React.ReactNode; overlay?: React.ReactNode }> = ({ d, interior, overlay }) => (
  <g>
    <Layers layers={d.back} />
    {d.clip ? (
      <g clipPath={`url(#clip-${d.b.id})`}>
        <Layers layers={d.interior} />
        {interior}
      </g>
    ) : null}
    <Layers layers={d.front} />
    {overlay}
    <Layers layers={d.over} />
  </g>
);

export type CityProps = { cam: Cam; t: number; layers?: { people?: boolean; traffic?: boolean; finance?: boolean; env?: boolean } };
export const CityFrame: React.FC<CityProps> = ({ cam, t }) => {
  const draws = useMemo(() => buildingDraws(cam), [cam]);
  const ground = groundFor(cam);
  const groupOf = (d: BuildingDraw) => (d.b.z0 >= CROSS2 ? 2 : d.b.z0 >= CROSS ? 1 : 0);
  const depthKey = (d: BuildingDraw) => project(cam, [d.b.side * 10.5, 0, d.b.z0])[2];
  const sorted = [...draws].sort((a, b) => depthKey(b) - depthKey(a));
  const objs: Drawable[] = [];
  const inner = new Map<string, Drawable[]>();
  const put = (x: number, z: number, d: Drawable) => {
    const b = buildingAt(x, z);
    if (b) { const a = inner.get(b.id) ?? []; a.push(d); inner.set(b.id, a); return; }
    if (d.zone !== 9) objs.push(d);
  };
  // pedestrians
  for (const m of CAST) {
    const s = sampleMember(m, t);
    if (s.kind === "hidden") continue;
    const k = s.kind === "sit" && (s.act === "pay" || s.act === "reach") ? Math.sin(Math.PI * Math.min(1, s.tau / Math.max(0.1, s.dur))) : s.k;
    const p: PoseIn = { x: s.x, z: s.z, y: s.y, h: s.h, dist: s.dist, v: s.v, kind: s.kind, act: s.act, hold: s.hold, k: m.follow ? 1 : k, sitK: s.sitK, seat: s.seat, t, seed: s.seed + m.sp.seed };
    const d = project(cam, [s.x, 0, s.z])[2];
    put(s.x, s.z, { depth: d, zone: zoneOf(s.x, s.z), key: m.id, node: <Figure cam={cam} sp={m.sp} p={p} /> });
  }
  // traffic
  for (const v of trafficAt(t)) {
    if (Math.abs(v.x) > 11 && zoneOf(v.x, v.z) === 9) continue;
    const d = project(cam, [v.x, 0, v.z])[2];
    objs.push({ depth: d, zone: zoneOf(v.x, v.z), key: `v${v.id}-${v.s.toFixed(0)}`, node: vehicleNode(cam, v, t) });
  }
  for (const e of envDrawables(cam, t)) objs.push(e);
  const interiorOf = (id: string) => (inner.get(id) ?? []).sort((a, b) => b.depth - a.depth).map((o) => <React.Fragment key={o.key}>{o.node}</React.Fragment>);
  const zoneObjs = (z: number) => objs.filter((o) => o.zone === z).sort((a, b) => b.depth - a.depth).map((o) => <React.Fragment key={o.key}>{o.node}</React.Fragment>);
  return (
    <svg width={cam.W} height={cam.H} viewBox={`0 0 ${cam.W} ${cam.H}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <defs>
        {draws.map((d) => (d.clip ? <clipPath key={d.b.id} id={`clip-${d.b.id}`}><path d={d.clip} /></clipPath> : null))}
      </defs>
      <rect width={cam.W} height={cam.H} fill={C.bg} />
      <PerspectiveGrid cam={cam} />
      <Layers layers={skylineFor(cam)} />
      <Birds cam={cam} t={t} />
      <Layers layers={ground} />
      <Layers layers={civicFor(cam)} />
      {sorted.filter((d) => groupOf(d) === 2).map((d) => <Building key={d.b.id} d={d} interior={interiorOf(d.b.id)} overlay={<DoorLeaves cam={cam} d={d} t={t} />} />)}
      {zoneObjs(2)}
      {sorted.filter((d) => groupOf(d) === 1).map((d) => <Building key={d.b.id} d={d} interior={interiorOf(d.b.id)} overlay={<DoorLeaves cam={cam} d={d} t={t} />} />)}
      {zoneObjs(1)}
      {sorted.filter((d) => groupOf(d) === 0).map((d) => <Building key={d.b.id} d={d} interior={interiorOf(d.b.id)} overlay={<DoorLeaves cam={cam} d={d} t={t} />} />)}
      {zoneObjs(0)}
      <FinanceLayer cam={cam} t={t} />
      <CyanotypeTexture cam={cam} />
    </svg>
  );
};

export const FiniumLivingBlueprintCity: React.FC<{ variant?: "wide" | "tall" }> = ({ variant = "wide" }) => {
  const frame = useCurrentFrame();
  const t = mod(frame / FPS, LOOP);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <CityFrame cam={variant === "tall" ? CAM_TALL : CAM_WIDE} t={t} />
    </AbsoluteFill>
  );
};
export const FiniumLivingBlueprintCityStill: React.FC<{ variant?: "wide" | "tall"; at: number }> = ({ variant = "wide", at }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <CityFrame cam={variant === "tall" ? CAM_TALL : CAM_WIDE} t={mod(at, LOOP)} />
  </AbsoluteFill>
);
