/**
 * TrafficSignal + VehicleSystem. Vehicles are simulated once at start-up (car following, braking for the signal,
 * the tram's dwell at its stop) for three loops; the last loop is recorded, so playback is periodic and seamless.
 */
import { buildRig, makeSpec, pedalPose, type Rig } from "./rig";
import { C, el, f1, LOOP, mod, setA, shade } from "./util";

// ---------------------------------------------------------------- signal (20 s cycle divides the 60 s loop)
export const CYCLE = 20;
export const vehSignal = (t: number): "green" | "yellow" | "red" => { const c = mod(t, CYCLE); return c < 11 ? "green" : c < 13 ? "yellow" : "red"; };
export const walkSignal = (t: number) => { const c = mod(t, CYCLE); return c >= 13.8 && c < 19.0; };

export const CROSS = { x0: 1192, x1: 1276 };
export const TRAM_STOP = { u: -1560, arrive: 0, dwell: 7 }; // filled by the simulation (absolute loop times)

// ---------------------------------------------------------------- lanes
type Kind = "hatch" | "sedan" | "van" | "suv" | "tram" | "bike";
type LaneDef = { id: string; dir: 1 | -1; y: number; stopX: number; scale: number; spawns: { t: number; kind: Kind; color: string; vmax: number }[] };
const LEN: Record<Kind, number> = { hatch: 150, sedan: 176, van: 196, suv: 170, tram: 400, bike: 70 };

export const LANES: LaneDef[] = [
  { id: "west", dir: -1, y: 806, stopX: CROSS.x1 + 14, scale: 0.9, spawns: [
    { t: 2, kind: "sedan", color: "#8FA7BF", vmax: 150 }, { t: 9, kind: "hatch", color: "#C98B6B", vmax: 140 }, { t: 15.5, kind: "tram", color: "#F1EADC", vmax: 105 },
    { t: 27, kind: "van", color: "#E8E2D6", vmax: 130 }, { t: 34, kind: "suv", color: "#46506B", vmax: 150 }, { t: 44, kind: "hatch", color: "#A9BBA0", vmax: 140 }, { t: 52, kind: "sedan", color: "#D9C3A3", vmax: 145 },
  ] },
  { id: "east", dir: 1, y: 852, stopX: CROSS.x0 - 14, scale: 1, spawns: [
    { t: 0, kind: "hatch", color: "#E8DCC6", vmax: 150 }, { t: 6, kind: "suv", color: "#5E6A80", vmax: 150 }, { t: 13, kind: "sedan", color: "#B96F58", vmax: 145 },
    { t: 21, kind: "van", color: "#F2F0EC", vmax: 130 }, { t: 30, kind: "hatch", color: "#7E9877", vmax: 150 }, { t: 39, kind: "sedan", color: "#CFDDEA", vmax: 150 }, { t: 47, kind: "suv", color: "#9A8C7A", vmax: 140 }, { t: 55, kind: "hatch", color: "#46506B", vmax: 150 },
  ] },
  { id: "bikeE", dir: 1, y: 872, stopX: CROSS.x0 - 10, scale: 1, spawns: [{ t: 4, kind: "bike", color: "#4E5A78", vmax: 62 }, { t: 33, kind: "bike", color: "#B96F58", vmax: 58 }] },
  { id: "bikeW", dir: -1, y: 762, stopX: CROSS.x1 + 10, scale: 0.86, spawns: [{ t: 18, kind: "bike", color: "#7E9877", vmax: 56 }, { t: 47, kind: "bike", color: "#46506B", vmax: 60 }] },
];

export type Track = { lane: LaneDef; kind: Kind; color: string; seed: number; xs: Float32Array; dist: Float32Array };
const FPS = 30, N = LOOP * FPS;

export const simulate = (): Track[] => {
  const tracks: Track[] = [];
  for (const lane of LANES) {
    type V = { kind: Kind; color: string; u: number; v: number; vmax: number; len: number; born: number; seed: number; xs: Float32Array; dist: Float32Array; d: number; dwellDone: boolean };
    const live: V[] = [];
    const uStart = -60, uEnd = 1920 + 520; // u = travel coordinate (x for eastbound, W - x for westbound)
    const toX = (u: number) => (lane.dir === 1 ? u : 1920 - u);
    const stopU = lane.dir === 1 ? lane.stopX : 1920 - lane.stopX;
    const tramStopU = 1920 - 1560;
    let seedN = 0;
    for (let tick = 0; tick < 3 * N; tick++) {
      const T = tick / FPS;
      for (const s of lane.spawns) if (Math.abs(mod(T, LOOP) - s.t) < 0.5 / FPS) {
        const last = live[live.length - 1];
        const u0 = Math.min(uStart, last ? last.u - last.len - 40 : uStart);
        live.push({ kind: s.kind, color: s.color, u: u0, v: s.vmax * 0.9, vmax: s.vmax, len: LEN[s.kind], born: T, seed: seedN++, xs: new Float32Array(N).fill(NaN), dist: new Float32Array(N).fill(NaN), d: 0, dwellDone: false });
      }
      const dt = 1 / FPS, B = 220;
      for (let i = 0; i < live.length; i++) {
        const c = live[i], lead = live[i - 1];
        let vt = Math.min(c.vmax, c.v + 110 * dt);
        if (lead) vt = Math.min(vt, Math.sqrt(2 * B * Math.max(0, lead.u - lead.len - c.u - 26)));
        const sig = vehSignal(T);
        if (c.u < stopU - 1) {
          const toStop = stopU - c.u;
          const mustStop = sig === "red" || (sig === "yellow" && toStop > (c.v * c.v) / (2 * B) + 4);
          if (mustStop) vt = Math.min(vt, Math.sqrt(2 * B * Math.max(0, toStop - 2)));
        }
        if (c.kind === "tram" && !c.dwellDone) {
          const toStop = tramStopU - c.u;
          if (toStop > 0.5) vt = Math.min(vt, Math.sqrt(2 * 160 * Math.max(0, toStop)));
          else {
            if (TRAM_STOP.arrive === 0 || T - TRAM_STOP.arrive > 30) TRAM_STOP.arrive = T;
            vt = 0;
            if (T - TRAM_STOP.arrive >= TRAM_STOP.dwell) c.dwellDone = true;
          }
        }
        c.v = Math.max(0, vt); c.u += c.v * dt; c.d += c.v * dt;
        if (T >= 2 * LOOP) { const k = tick - 2 * N; c.xs[k] = toX(c.u); c.dist[k] = c.d; }
      }
      for (let i = live.length - 1; i >= 0; i--) if (live[i].u - live[i].len > uEnd) {
        const c = live[i];
        if (c.xs.some((x) => !Number.isNaN(x))) tracks.push({ lane, kind: c.kind, color: c.color, seed: c.seed, xs: c.xs, dist: c.dist });
        live.splice(i, 1);
      }
    }
    for (const c of live) if (c.xs.some((x) => !Number.isNaN(x))) tracks.push({ lane, kind: c.kind, color: c.color, seed: c.seed, xs: c.xs, dist: c.dist });
  }
  TRAM_STOP.arrive = mod(TRAM_STOP.arrive, LOOP);
  return tracks;
};

// ---------------------------------------------------------------- drawings (side view with a visible roof plane)
const carSVG = (g: SVGGElement, kind: Kind, color: string) => {
  const dark = shade(color, 0.78), light = shade(color, 1.08);
  const L = LEN[kind];
  if (kind === "tram") {
    el("rect", { x: 0, y: -98, width: L, height: 84, rx: 14, fill: color }, g);
    el("rect", { x: 0, y: -104, width: L, height: 10, rx: 5, fill: shade(color, 1.04) }, g);
    el("rect", { x: 0, y: -38, width: L, height: 16, fill: "#46506B" }, g);
    for (let i = 0; i < 7; i++) el("rect", { x: 18 + i * 54, y: -88, width: 42, height: 34, rx: 5, fill: C.glass }, g);
    for (let i = 0; i < 7; i++) if (i % 2) el("rect", { x: 24 + i * 54, y: -80, width: 14, height: 26, rx: 6, fill: shade(C.slate, 1.1), opacity: 0.55 }, g);
    el("rect", { x: 0, y: -88, width: 14, height: 46, rx: 6, fill: C.glassDeep }, g);
    [40, 100, L - 100, L - 40].forEach((x) => el("circle", { cx: x, cy: -12, r: 12, fill: C.charcoal }, g));
    return;
  }
  if (kind === "bike") return;
  const h = kind === "van" ? 74 : kind === "suv" ? 62 : 52;
  const cab = kind === "van" ? `M${L * 0.62} ${-h} L${L * 0.62} ${-h - 36} L${L * 0.86} ${-h - 36} L${L} ${-h + 6} Z` : `M${L * 0.2} ${-h + 4} L${L * 0.34} ${-h - 30} L${L * 0.72} ${-h - 30} L${L * 0.86} ${-h + 4} Z`;
  el("path", { d: `M8 -16 L8 ${-h + 8} Q8 ${-h} 18 ${-h} L${L - 12} ${-h} Q${L} ${-h} ${L} ${-h + 12} L${L} -16 Z`, fill: color }, g);
  el("path", { d: cab, fill: dark }, g);
  if (kind === "van") el("rect", { x: 8, y: -h - 36, width: L * 0.56, height: 42, rx: 6, fill: light }, g);
  const win = kind === "van" ? `M${L * 0.66} ${-h - 2} L${L * 0.66} ${-h - 30} L${L * 0.84} ${-h - 30} L${L * 0.95} ${-h - 2} Z` : `M${L * 0.26} ${-h} L${L * 0.37} ${-h - 25} L${L * 0.7} ${-h - 25} L${L * 0.8} ${-h} Z`;
  el("path", { d: win, fill: C.glass }, g);
  el("rect", { x: 8, y: -28, width: L - 8, height: 6, fill: dark, opacity: 0.6 }, g);
  el("rect", { x: L - 10, y: -h + 10, width: 8, height: 8, rx: 2, fill: "#FFF3D6" }, g);
  el("rect", { x: 8, y: -h + 10, width: 6, height: 8, rx: 2, fill: "#D9786A" }, g);
  [L * 0.22, L * 0.78].forEach((x) => { el("circle", { cx: x, cy: -14, r: 15, fill: C.charcoal }, g); el("circle", { cx: x, cy: -14, r: 6, fill: C.stone }, g); });
};

export type VehicleView = { update: (t: number) => void; cullX?: (x0: number, x1: number) => void };
export const buildVehicles = (layers: Record<string, SVGGElement>, tracks: Track[]): VehicleView => {
  const views = tracks.map((tr) => {
    const g = el("g", { display: "none" }, layers[tr.lane.id]);
    const body = el("g", {}, g);
    el("ellipse", { cx: LEN[tr.kind] / 2, cy: 0, rx: LEN[tr.kind] * 0.55, ry: 8, fill: C.charcoal, opacity: 0.1 }, body);
    carSVG(body, tr.kind, tr.color);
    let rider: Rig | undefined;
    if (tr.kind === "bike") rider = buildRig(body, makeSpec(900 + tr.seed * 31 + tr.lane.y, { top: tr.color }), { bike: true });
    return { tr, g, body, rider };
  });
  let x0 = -Infinity, x1 = Infinity;
  const update = (t: number) => {
    const fi = mod(t, LOOP) * FPS, i0 = Math.floor(fi) % N, i1 = (i0 + 1) % N, a = fi - Math.floor(fi);
    for (const v of views) {
      const xa = v.tr.xs[i0], xb = v.tr.xs[i1];
      if (Number.isNaN(xa)) { setA(v.g, "display", "none"); continue; }
      const x = Number.isNaN(xb) ? xa : xa + (xb - xa) * a;
      const L = LEN[v.tr.kind], s = v.tr.lane.scale;
      const left = v.tr.lane.dir === 1 ? x - L * s : x;
      if (left > x1 + 40 || left + L * s < x0 - 40) { setA(v.g, "display", "none"); continue; }
      setA(v.g, "display", "inline");
      // front bumper at x; drawings face +x
      const tf = v.tr.lane.dir === 1 ? `translate(${f1(x - L * s)},${v.tr.lane.y}) scale(${s})` : `translate(${f1(x + L * s)},${v.tr.lane.y}) scale(${-s},${s})`;
      setA(v.g, "transform", tf);
      if (v.rider) {
        const d = v.tr.dist[i0] || 0, th = d / 9;
        v.rider.place(L / 2, 0, 0.34, 1, 1);
        v.rider.pose(pedalPose(th));
        v.rider.bike?.(th * 0.55);
      }
    }
  };
  return { update, cullX: (a, b) => { x0 = a; x1 = b; } };
};

// ---------------------------------------------------------------- traffic signals
export const buildSignals = (parent: SVGGElement) => {
  const mk = (x: number, y: number, s: number) => {
    const g = el("g", { transform: `translate(${x},${y}) scale(${s})` }, parent);
    el("rect", { x: -3, y: -170, width: 6, height: 170, fill: "#5A5866" }, g);
    el("rect", { x: -13, y: -226, width: 26, height: 62, rx: 7, fill: C.charcoal }, g);
    const lamps = ["#E06A5A", "#E8B04A", "#6DB38A"].map((c, i) => el("circle", { cx: 0, cy: -214 + i * 19, r: 6.5, fill: c }, g));
    el("rect", { x: 8, y: -150, width: 22, height: 24, rx: 4, fill: C.charcoal }, g);
    const walk = el("path", { d: "M19 -146 a3 3 0 1 0 0.1 0 M19 -142 L19 -134 M19 -138 L14 -134 M19 -138 L24 -136 M19 -134 L15 -128 M19 -134 L23 -128", stroke: "#F2F0EC", "stroke-width": 2, fill: "none" }, g);
    return { lamps, walk };
  };
  const a = mk(CROSS.x1 + 30, 744, 0.62), b = mk(CROSS.x0 - 30, 890, 0.72);
  return (t: number) => {
    const st = vehSignal(t), w = walkSignal(t);
    for (const s of [a, b]) {
      s.lamps.forEach((l, i) => setA(l, "opacity", (i === 0 && st === "red") || (i === 1 && st === "yellow") || (i === 2 && st === "green") ? "1" : "0.18"));
      setA(s.walk, "stroke", w ? "#8FE0B0" : "#E06A5A");
    }
  };
};
