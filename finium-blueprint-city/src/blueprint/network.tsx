/**
 * FinancialNetwork: the interconnected money layer (fictional, illustrative).
 *
 * Every building carries a FinancialRoutingNode. Nodes are linked by conduits along the rooflines and by arched
 * links across the avenue; everything converges on a clearing hub on the civic dome at the vanishing point.
 * - Ambient flow: packets travel continuously along every link (integer cycles per loop, so the loop is seamless).
 * - Comets: transactions routed hop-by-hop through the graph (street payments → hub, wires hub → building).
 * - WireHit: a wire lands with corner brackets snapping in, rings and a cascade that lights up neighbouring nodes.
 * - DealClick: two nodes reach toward each other, brackets click shut at the meeting point, then the link carries
 *   a burst of traffic both ways.
 * All geometry is static (fixed camera), memoised per camera; only dash offsets and envelopes change per frame.
 */
import React from "react";
import { scr, toCam, type Cam } from "./camera";
import { C, FACADE, clamp01, mod, mulberry32, since, smooth, type V3 } from "./core";
import { byId, gfH } from "./world";
import { BUS } from "./cast";

const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
type P2 = [number, number];
const MONO = "JetBrains Mono, DejaVu Sans Mono, monospace";

// ----------------------------------------------------------------------------- graph
type NodeKind = "bld" | "term" | "relay" | "hub" | "rail";
export type NodeDef = { id: string; p: V3; kind: NodeKind; side: number };
export const NODES: NodeDef[] = [];
const NX = FACADE + 0.15;
const addNode = (id: string, p: V3, kind: NodeKind, side = Math.sign(p[0])) => NODES.push({ id, p, kind, side });
/** Building nodes sit on the fascia band just above the shopfronts, where the links can span the open street. */
const bnode = (id: string) => { const b = byId(id); addNode(id, [b.side * NX, gfH(b) + 0.55, (b.z0 + b.z1) / 2], "bld", b.side); };
for (const id of ["cafe", "grocery", "home", "R4", "restaurant", "flats", "office", "R5", "R6", "R7", "R8", "L4", "L5", "service", "L7"]) bnode(id);
addNode("relayR", [NX, 5.2, 172], "relay");
addNode("relayL", [-NX, 5.2, 172], "relay");
addNode("hub", [0, 8.5, 299], "hub", 0);
// street-level rails along both curbs (they carry the flow through the foreground toward the far blocks)
const GZ = [-3, 13.9, 43.8, 56.2];
GZ.forEach((z, i) => { addNode(`gR${i}`, [7.05, 0.03, z], "rail", 1); addNode(`gL${i}`, [-7.05, 0.03, z], "rail", -1); });
addNode("cafeT", [14.27, 1.12, 5.45], "term");
addNode("grocT", [12.62, 1.04, 12.05], "term");
addNode("restT", [-8.95, 1.08, 4.0], "term");
addNode("busT", [BUS.door[0] + 0.25, 1.3, BUS.door[1]], "term", -1);
addNode("homeT", [10.2, 1.2, 29.25], "term");
addNode("officeT", [-10.4, 3.0, 34.5], "term");
const N = (id: string) => NODES.find((n) => n.id === id)!;

type EdgeKind = "chain" | "cross" | "term" | "trunk" | "rail" | "riser";
type EdgeDef = { a: string; b: string; kind: EdgeKind; pts: V3[]; wlen: number; both: boolean };
export const EDGES: EdgeDef[] = [];
const wl = (pts: V3[]) => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); return s; };
const addEdge = (a: string, b: string, kind: EdgeKind, pts: V3[], both = false) => EDGES.push({ a, b, kind, pts, wlen: wl(pts), both });
const arch = (A: V3, B: V3, lift: number, n = 16): V3[] => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u + lift * 4 * u * (1 - u), A[2] + (B[2] - A[2]) * u] as V3; });
/** Conduit along the roofline: runs level, steps at the party wall, runs on. */
/** Diagonal links across the avenue. */
const DIAG: [string, string][] = [["cafe", "flats"], ["grocery", "restaurant"], ["grocery", "office"], ["home", "flats"], ["R4", "L4"], ["R5", "office"], ["R6", "L4"], ["R7", "L5"], ["R8", "service"], ["home", "L4"]];
const conduit = (a: string, b: string) => { const A = N(a).p, B = N(b).p; const zj = (A[2] + B[2]) / 2; addEdge(a, b, "chain", [A, [A[0], A[1], zj], [B[0], B[1], zj], B]); };
const chainR = ["cafe", "grocery", "home", "R4", "R5", "R6", "R7", "R8"];
const chainL = ["restaurant", "flats", "office", "L4", "L5", "service", "L7"];
for (const ch of [chainR, chainL]) for (let i = 0; i < ch.length - 1; i++) conduit(ch[i], ch[i + 1]);
addEdge("R8", "relayR", "trunk", [N("R8").p, N("relayR").p]);
addEdge("L7", "relayL", "trunk", [N("L7").p, N("relayL").p]);
addEdge("relayR", "hub", "trunk", arch(N("relayR").p, N("hub").p, 2.5, 20));
addEdge("relayL", "hub", "trunk", arch(N("relayL").p, N("hub").p, 2.5, 20));
for (const [a, b] of [["cafe", "restaurant"], ["grocery", "flats"], ["home", "office"], ["R4", "office"], ["R5", "L4"], ["R6", "L5"], ["R7", "service"], ["R8", "L7"]]) {
  const A = N(a).p, B = N(b).p; addEdge(a, b, "cross", arch(A, B, 1.6), true);
}
for (const [a, b] of DIAG) { const A = N(a).p, B = N(b).p; addEdge(a, b, "cross", arch(A, B, 2.4 + Math.hypot(A[0] - B[0], A[2] - B[2]) * 0.05, 20), true); }
/** Terminals run out to the facade and up it to the building's node, like a drawn cable riser. */
for (const [t, b] of [["cafeT", "cafe"], ["grocT", "grocery"], ["restT", "restaurant"], ["homeT", "home"], ["officeT", "office"]]) {
  const T = N(t).p, B = N(b).p; const x = Math.sign(B[0]) * NX;
  addEdge(t, b, "term", [T, [x, T[1], T[2]], [x, B[1], T[2]], B]);
}
{ const T = N("busT").p, B = N("flats").p; addEdge("busT", "flats", "term", [T, [T[0], B[1], T[2]], [-NX, B[1], T[2]], B]); }

for (const sd of ["R", "L"]) {
  for (let i = 0; i < GZ.length - 1; i++) addEdge(`g${sd}${i}`, `g${sd}${i + 1}`, "rail", [N(`g${sd}${i}`).p, N(`g${sd}${i + 1}`).p]);
}
for (let i = 0; i < GZ.length; i++) addEdge(`gR${i}`, `gL${i}`, "rail", [N(`gR${i}`).p, N(`gL${i}`).p], true);
/** Risers: from a curb rail across the pavement and up the facade to the building node. */
const riser = (g: string, b: string) => { const G = N(g).p, B = N(b).p; addEdge(g, b, "riser", [G, [B[0], 0.03, G[2]], [B[0], 0.03, B[2]], B]); };
riser("gR0", "cafe"); riser("gL0", "restaurant"); riser("gR1", "grocery"); riser("gL1", "flats");
riser("gR2", "R4"); riser("gL2", "office"); riser("gR3", "R5"); riser("gL3", "L4");

const ADJ = new Map<string, { e: number; to: string }[]>();
EDGES.forEach((e, i) => { for (const [x, y] of [[e.a, e.b], [e.b, e.a]]) { if (!ADJ.has(x)) ADJ.set(x, []); ADJ.get(x)!.push({ e: i, to: y }); } });

/** Dijkstra on world length: the list of (edge, reversed) hops from a to b. */
const pathHops = (a: string, b: string) => {
  const dist = new Map<string, number>([[a, 0]]), prev = new Map<string, { e: number; from: string }>(), done = new Set<string>();
  for (;;) {
    let u = "", best = Infinity;
    for (const [k, d] of dist) if (!done.has(k) && d < best) { best = d; u = k; }
    if (!u || u === b) break;
    done.add(u);
    for (const { e, to } of ADJ.get(u) ?? []) { const d = best + EDGES[e].wlen; if (d < (dist.get(to) ?? Infinity)) { dist.set(to, d); prev.set(to, { e, from: u }); } }
  }
  const hops: { e: number; rev: boolean; to: string }[] = [];
  for (let x = b; x !== a;) { const p = prev.get(x)!; hops.unshift({ e: p.e, rev: EDGES[p.e].b !== x, to: x }); x = p.from; }
  return hops;
};

// ----------------------------------------------------------------------------- screen geometry (memoised per camera)
const proj = (cam: Cam, p: V3) => { const q = toCam(cam, p); return q[2] < 0.8 ? null : { s: scr(cam, q) as P2, k: cam.f / q[2] }; };
const densify = (cam: Cam, pts: V3[]) => {
  const out: P2[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.2));
    for (let k = i ? 1 : 0; k <= n; k++) { const u = k / n; const p = proj(cam, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]); if (p) out.push(p.s); }
  }
  return out;
};
type Poly = { pts: P2[]; cum: number[]; len: number; d: string };
const poly = (pts: P2[]): Poly => {
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, len: cum[cum.length - 1] ?? 0, d: pts.map((q, i) => `${i ? "L" : "M"}${f1(q[0])} ${f1(q[1])}`).join("") };
};
const pointAt = (g: Poly, s: number): P2 => {
  if (g.pts.length < 2) return g.pts[0] ?? [0, 0];
  let lo = 0, hi = g.cum.length - 1; s = Math.max(0, Math.min(g.len, s));
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (g.cum[m] < s) lo = m; else hi = m; }
  const u = (s - g.cum[lo]) / Math.max(1e-6, g.cum[hi] - g.cum[lo]);
  return [g.pts[lo][0] + (g.pts[hi][0] - g.pts[lo][0]) * u, g.pts[lo][1] + (g.pts[hi][1] - g.pts[lo][1]) * u];
};
type Route = Poly & { nodes: { id: string; frac: number }[]; m: number };
type Geo = { node: Map<string, { s: P2; k: number } | null>; edge: (Poly & { wlen: number; m: number })[]; routes: Map<string, Route>; deals: Map<string, Poly> };
const GEO = new Map<string, Geo>();
const geoOf = (cam: Cam): Geo => {
  const key = `${cam.id}:${cam.W}`;
  let g = GEO.get(key);
  if (!g) {
    g = { node: new Map(NODES.map((n) => [n.id, proj(cam, n.p)])), edge: EDGES.map((e) => { const pts = e.pts; let ks = 0, n = 0; for (const p of pts) { const q = proj(cam, p); if (q) { ks += q.k; n++; } } return { ...poly(densify(cam, e.pts)), wlen: e.wlen, m: Math.max(0.8, Math.min(2.4, (n ? ks / n : 30) / 34)) }; }), routes: new Map(), deals: new Map() };
    GEO.set(key, g);
  }
  return g;
};
/** Route through the graph; "a>via>b" ids chain shortest paths through the waypoints. */
const routeOf = (cam: Cam, a: string, b: string): Route => {
  const g = geoOf(cam), key = `${a}>${b}`;
  let r = g.routes.get(key);
  if (!r) {
    const ids = [a, ...b.split(">")];
    a = ids[0];
    const hops = ids.slice(1).flatMap((x, i) => pathHops(ids[i], x));
    const pts: P2[] = []; const marks: { id: string; at: number }[] = [{ id: a, at: 0 }];
    for (const h of hops) {
      const ep = g.edge[h.e].pts.slice(); if (h.rev) ep.reverse();
      for (let i = pts.length ? 1 : 0; i < ep.length; i++) pts.push(ep[i]);
      marks.push({ id: h.to, at: pts.length - 1 });
    }
    const pl = poly(pts);
    let ks = 0; for (const mk of marks) ks += g.node.get(mk.id)?.k ?? 30;
    r = { ...pl, nodes: marks.map((m) => ({ id: m.id, frac: pl.len ? pl.cum[m.at] / pl.len : 0 })), m: Math.max(0.85, Math.min(1.9, ks / marks.length / 34)) };
    g.routes.set(key, r);
  }
  return r;
};
const dealOf = (cam: Cam, a: string, b: string): Poly => {
  const g = geoOf(cam), key = `${a}~${b}`;
  let d = g.deals.get(key);
  if (!d) { const A = N(a).p, B = N(b).p; d = poly(densify(cam, arch(A, B, 3 + Math.hypot(A[0] - B[0], A[2] - B[2]) * 0.1, 28))); g.deals.set(key, d); }
  return d;
};

// ----------------------------------------------------------------------------- the program (seconds in the 60 s loop)
const env = (t: number, a: number, b: number, fi = 0.3, fo = 1) => { const u = since(t, a), L = b - a; return u < 0 || u > L ? 0 : Math.min(smooth(u / fi), smooth((L - u) / fo)); };
type Tx = { a: string; b: string; t0: number; dur: number; w?: number; trail?: number; tag?: string };
type Wire = { a: string; b: string; t0: number; dur: number; label: string; ref: string; dx?: number; dy?: number };
type Deal = { a: string; b: string; t0: number; label: string; ref: string; dy?: number };
export type NetEvents = { tx: Tx[]; wires: Wire[]; deals: Deal[] };

const COMET_EXP = 1.25; // head position = len · u^1.25: wires speed up into the hit
const hitTime = (w: Wire) => w.t0 + w.dur;
const dest = (b: string) => b.split(">").pop()!;

/** Node "touches" (id, time, strength): comets passing, wire hits and cascades, deal clicks. */
const touchesOf = (cam: Cam, ev: NetEvents) => {
  const out: { id: string; t: number; k: number }[] = [];
  const pass = (a: string, b: string, t0: number, dur: number, k: number) => { for (const n of routeOf(cam, a, b).nodes) out.push({ id: n.id, t: t0 + dur * Math.pow(n.frac, 1 / COMET_EXP), k }); };
  for (const x of ev.tx) pass(x.a, x.b, x.t0, x.dur, 0.7);
  for (const w of ev.wires) {
    pass(w.a, w.b, w.t0, w.dur, 0.9);
    const th = hitTime(w);
    for (const c of cascade(dest(w.b))) out.push({ id: c.to, t: th + c.hop * 0.45, k: c.hop === 1 ? 0.75 : 0.45 });
  }
  for (const d of ev.deals) for (const id of [d.a, d.b]) { out.push({ id, t: d.t0, k: 0.8 }); out.push({ id, t: d.t0 + 0.95, k: 1 }); }
  return out;
};
const CASC = new Map<string, { from: string; to: string; hop: number }[]>();
const cascade = (id: string) => {
  let c = CASC.get(id);
  if (!c) {
    c = []; const seen = new Set([id]); let front = [id];
    for (let hop = 1; hop <= 2; hop++) {
      const next: string[] = [];
      for (const f of front) for (const { to } of ADJ.get(f) ?? []) if (!seen.has(to) && N(to).kind !== "term") { seen.add(to); next.push(to); c.push({ from: f, to, hop }); }
      front = next;
    }
    CASC.set(id, c);
  }
  return c;
};
const TOUCH = new Map<string, { id: string; t: number; k: number }[]>();

// ----------------------------------------------------------------------------- drawing
const Comet: React.FC<{ g: Route; t: number; t0: number; dur: number; w?: number; trail?: number; o?: number; col?: string }> = ({ g, t, t0, dur, w: w0 = 1.6, trail: tr0 = 110, o = 1, col = C.fin }) => {
  const w = w0 * g.m, trail = tr0 * g.m;
  const u = since(t, t0) / dur;
  if (u < 0 || u > 1 || g.len < 2) return null;
  const s = g.len * Math.pow(u, COMET_EXP);
  const tr = Math.min(trail, g.len * 0.6);
  const head = pointAt(g, s);
  const fade = Math.min(1, (1 - u) * 12, u * 20) * o;
  const dash = (L: number, sw: number, op: number, k: string) => <path key={k} d={g.d} stroke={col} strokeWidth={sw} strokeOpacity={op * fade} strokeDasharray={`${f1(L)} ${f1(g.len + L)}`} strokeDashoffset={f1(L - s)} />;
  return (
    <g fill="none" strokeLinecap="round">
      {dash(tr, w * 0.55, 0.35, "a")}
      {dash(tr * 0.45, w, 0.7, "b")}
      {dash(Math.min(tr * 0.12, 14), w * 1.6, 1, "c")}
      <circle cx={head[0]} cy={head[1]} r={w * 1.6} fill={C.ink} fillOpacity={0.95 * fade} />
      <circle cx={head[0]} cy={head[1]} r={w * 3.4} fill="none" stroke={col} strokeWidth={0.7} strokeOpacity={0.7 * fade} />
    </g>
  );
};

const Label: React.FC<{ at: P2; text: string; sub?: string; dx: number; dy: number; o: number; col?: string }> = ({ at, text, sub, dx, dy, o, col = C.fin }) => {
  if (o <= 0.001) return null;
  const x = at[0] + dx, y = at[1] + dy, fs = 13, w = text.length * fs * 0.62;
  const left = dx < 0;
  const x0 = left ? x - w : x;
  return (
    <g opacity={o}>
      <path d={`M${f1(at[0])} ${f1(at[1])}L${f1(left ? x + 3 : x - 3)} ${f1(y + 4)}L${f1(left ? x0 : x0 + w)} ${f1(y + 4)}`} fill="none" stroke={C.fin2} strokeWidth={0.7} strokeDasharray="2 2" />
      <text x={x0} y={y} fill={col} fontFamily={MONO} fontSize={fs} letterSpacing={0.6}>{text}</text>
      {sub ? <text x={x0} y={y + 15} fill={C.fin2} fontFamily={MONO} fontSize={9.5} letterSpacing={0.8} opacity={0.9}>{sub}</text> : null}
    </g>
  );
};

/** WireHit: corner brackets snap in around the node, two rings expand, a crosshair settles; label + reference. */
const WireHit: React.FC<{ at: P2; k: number; t: number; th: number; label: string; sub: string; dx: number; dy: number }> = ({ at, k, t, th, label, sub, dx, dy }) => {
  const W = C.warm;
  const u = since(t, th);
  if (u < 0 || u > 3.6) return null;
  const o = Math.min(1, smooth((3.6 - u) / 1.1));
  const R = Math.max(15, Math.min(30, 1.1 * k));
  const snap = u < 0.32 ? 1 + 1.6 * Math.pow(1 - u / 0.32, 2) : 1 - 0.08 * Math.sin(Math.min(1, (u - 0.32) / 0.25) * Math.PI);
  const r = R * snap, l = R * 0.45;
  let br = "";
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const cx = at[0] + sx * r, cy = at[1] + sy * r;
    br += `M${f1(cx)} ${f1(cy - sy * l)}L${f1(cx)} ${f1(cy)}L${f1(cx - sx * l)} ${f1(cy)}`;
  }
  const rings = [0, 0.22].map((d, i) => { const v = clamp01((u - d) / 1.0); return v > 0 && v < 1 ? <circle key={i} cx={at[0]} cy={at[1]} r={R * (0.3 + 2.8 * v)} fill="none" stroke={W} strokeWidth={1.6 - 0.5 * i} strokeOpacity={(1 - v) * 0.9} /> : null; });
  const ch = R * 0.35;
  return (
    <g>
      {rings}
      <g opacity={o} fill="none" stroke={W} strokeLinecap="square">
        <path d={br} strokeWidth={2} />
        <path d={`M${f1(at[0] - ch)} ${f1(at[1])}L${f1(at[0] + ch)} ${f1(at[1])}M${f1(at[0])} ${f1(at[1] - ch)}L${f1(at[0])} ${f1(at[1] + ch)}`} strokeWidth={0.8} />
      </g>
      <circle cx={at[0]} cy={at[1]} r={3.2} fill={C.ink} fillOpacity={o} />
      <Label at={[at[0] + Math.sign(dx) * r, at[1] - r]} text={label} sub={sub} dx={dx} dy={dy} o={o * smooth(clamp01((u - 0.15) / 0.35))} col={W} />
    </g>
  );
};

/** DealClick: both parties reach toward the meeting point; brackets click shut, ring, tick; then two-way traffic. */
const DealClick: React.FC<{ g: Poly; t: number; t0: number; label: string; sub: string; dy: number }> = ({ g, t, t0, label, sub, dy }) => {
  const u = since(t, t0);
  if (u < 0 || u > 7.5 || g.len < 4) return null;
  const L = g.len, M = pointAt(g, L / 2);
  const reach = smooth(clamp01(u / 0.95)) * (L / 2);
  const o = Math.min(1, smooth((7.5 - u) / 1.6));
  const uc = u - 0.95; // after the click
  const parts: React.ReactNode[] = [];
  // the reaching arms (both ends grow toward the middle)
  parts.push(<path key="arm" d={g.d} fill="none" stroke={C.fin} strokeWidth={uc > 0 ? 2.2 : 1.6} strokeOpacity={0.95 * o} strokeDasharray={`${f1(reach)} ${f1(Math.max(0, L - 2 * reach))} ${f1(reach)} ${f1(L)}`} strokeLinecap="round" />);
  if (uc < 0) {
    for (const s of [reach, L - reach]) { const p = pointAt(g, s); parts.push(<circle key={`h${s}`} cx={p[0]} cy={p[1]} r={2.6} fill={C.ink} />); }
  } else {
    // two-way traffic on the closed link
    const sp = 140;
    for (const [dir, k] of [[1, "f"], [-1, "r"]] as const) parts.push(<path key={k} d={g.d} fill="none" stroke={C.ink} strokeWidth={2} strokeOpacity={0.9 * o * Math.min(1, uc * 3)} strokeDasharray="7 38" strokeDashoffset={f1(-dir * uc * sp + (dir < 0 ? 22 : 0))} strokeLinecap="round" />);
    // brackets clicking shut at the meeting point
    const cs = clamp01(uc / 0.18), gap = 4 + 18 * Math.pow(1 - cs, 2) - (cs >= 1 ? 1.5 * Math.sin(Math.min(1, (uc - 0.18) / 0.2) * Math.PI) : 0);
    const h = 12;
    const bl = `M${f1(M[0] - gap + 4)} ${f1(M[1] - h)}L${f1(M[0] - gap)} ${f1(M[1] - h)}L${f1(M[0] - gap)} ${f1(M[1] + h)}L${f1(M[0] - gap + 4)} ${f1(M[1] + h)}`;
    const brr = `M${f1(M[0] + gap - 4)} ${f1(M[1] - h)}L${f1(M[0] + gap)} ${f1(M[1] - h)}L${f1(M[0] + gap)} ${f1(M[1] + h)}L${f1(M[0] + gap - 4)} ${f1(M[1] + h)}`;
    parts.push(<path key="br" d={bl + brr} fill="none" stroke={C.fin} strokeWidth={2.2} strokeOpacity={o} />);
    const v = clamp01(uc / 0.8);
    if (v < 1) parts.push(<circle key="ring" cx={M[0]} cy={M[1]} r={8 + 48 * v} fill="none" stroke={C.fin} strokeWidth={1.6} strokeOpacity={(1 - v) * 0.9} />);
    parts.push(<rect key="lock" x={M[0] - 2.6} y={M[1] - 2.6} width={5.2} height={5.2} fill={C.ink} fillOpacity={o * cs} transform={`rotate(45 ${f1(M[0])} ${f1(M[1])})`} />);
    const tk = smooth(clamp01((uc - 0.2) / 0.35)), ty = M[1] - 22;
    parts.push(<path key="tick" d={`M${f1(M[0] - 6)} ${f1(ty)}L${f1(M[0] - 1.5)} ${f1(ty + 4.5)}L${f1(M[0] + 7)} ${f1(ty - 5)}`} fill="none" stroke={C.fin} strokeWidth={1.4} strokeOpacity={o} strokeDasharray={`${f1(tk * 22)} 40`} strokeLinecap="round" />);
    parts.push(<Label key="lab" at={[M[0], ty - 6]} text={label} sub={sub} dx={14} dy={dy} o={o * smooth(clamp01((uc - 0.25) / 0.4))} />);
  }
  return <g>{parts}</g>;
};

/** FinancialRoutingNode (network form): diamond with a short mast; flashes with ring + fill when touched. */
const NodeGlyph: React.FC<{ n: NodeDef; p: { s: P2; k: number }; act: number; t: number }> = ({ n, p, act, t }) => {
  const [x, y] = p.s;
  if (n.kind === "hub") {
    const R = 16, spin = t * ((2 * Math.PI * 3) / 60);
    const ticks = Array.from({ length: 8 }, (_, i) => { const a = spin + (i * Math.PI) / 4; return `M${f1(x + Math.cos(a) * R * 1.3)} ${f1(y + Math.sin(a) * R * 0.5 * 1.3)}L${f1(x + Math.cos(a) * R * 1.6)} ${f1(y + Math.sin(a) * R * 0.5 * 1.6)}`; }).join("");
    const beat = mod(t, 1.5) / 1.5; // 40 beats per loop
    return (
      <g fill="none" stroke={C.fin}>
        <ellipse cx={x} cy={y} rx={R} ry={R * 0.5} strokeWidth={1.1} strokeOpacity={0.75 + 0.25 * act} />
        <ellipse cx={x} cy={y} rx={R * 0.55} ry={R * 0.27} strokeWidth={0.7} strokeDasharray="2 2" />
        <path d={ticks} strokeWidth={0.8} strokeOpacity={0.8} />
        <ellipse cx={x} cy={y} rx={R * (1 + 1.6 * beat)} ry={R * 0.5 * (1 + 1.6 * beat)} strokeWidth={0.7} strokeOpacity={0.5 * (1 - beat)} />
        {act > 0.01 ? <ellipse cx={x} cy={y} rx={R * (1.2 + 1.5 * (1 - act))} ry={R * 0.5 * (1.2 + 1.5 * (1 - act))} strokeWidth={1.2} strokeOpacity={act} /> : null}
        <circle cx={x} cy={y} r={2.8 + 1.5 * act} fill={C.ink} stroke="none" />
      </g>
    );
  }
  if (n.kind === "rail") {
    const r = Math.max(3, Math.min(9, 0.16 * p.k));
    return (
      <g fill="none" stroke={C.fin}>
        <ellipse cx={x} cy={y} rx={r} ry={r * 0.45} strokeWidth={1} strokeOpacity={0.7 + 0.3 * act} fill={C.fin} fillOpacity={0.1 + 0.7 * act} />
        {act > 0.02 ? <ellipse cx={x} cy={y} rx={r * (1.4 + 2.4 * (1 - act))} ry={r * 0.45 * (1.4 + 2.4 * (1 - act))} strokeWidth={1.1} strokeOpacity={act * 0.9} /> : null}
      </g>
    );
  }
  const r = n.kind === "term" ? Math.max(2.2, Math.min(5, 0.18 * p.k)) : Math.max(3, Math.min(8, 0.3 * p.k));
  const mast = n.kind === "bld" ? `M${f1(x)} ${f1(y - r)}L${f1(x)} ${f1(y - r - r * 1.6)}M${f1(x - r * 0.5)} ${f1(y - r - r * 1.2)}L${f1(x + r * 0.5)} ${f1(y - r - r * 1.2)}` : "";
  return (
    <g fill="none" stroke={C.fin}>
      <path d={`M${f1(x)} ${f1(y - r)}L${f1(x + r)} ${f1(y)}L${f1(x)} ${f1(y + r)}L${f1(x - r)} ${f1(y)}Z${mast}`} strokeWidth={0.9} strokeOpacity={0.6 + 0.4 * act} fill={C.fin} fillOpacity={0.12 + 0.75 * act} />
      {act > 0.02 ? <circle cx={x} cy={y} r={r * (1.4 + 2.2 * (1 - act))} strokeWidth={1} strokeOpacity={act * 0.9} /> : null}
    </g>
  );
};

/** Relay masts (drawn once, static): a dotted riser from the ground to the relay node. */
const Masts: React.FC<{ cam: Cam }> = ({ cam }) => (
  <g fill="none" stroke={C.fin2} strokeWidth={0.6} strokeOpacity={0.45} strokeDasharray="1.5 3">
    {NODES.filter((n) => n.kind === "relay").map((n) => { const a = proj(cam, [n.p[0], 0, n.p[2]]), b = proj(cam, n.p); return a && b ? <path key={n.id} d={`M${f1(a.s[0])} ${f1(a.s[1])}L${f1(b.s[0])} ${f1(b.s[1])}`} /> : null; })}
  </g>
);

/** Ambient flow on every link: dotted conduit plus moving packets (integer cycles per loop → seamless). */
const Links: React.FC<{ cam: Cam; t: number }> = ({ cam, t }) => {
  const g = geoOf(cam);
  return (
    <g fill="none" strokeLinecap="round">
      {EDGES.map((e, i) => {
        const p = g.edge[i];
        if (p.len < 3) return null;
        const base = e.kind === "term" ? 0.45 : 0.6, m = p.m;
        const k = Math.max(1, Math.round(e.wlen / 4.5)), seg = p.len / k;
        const cyc = Math.max(1, Math.round((60 * 8) / (e.wlen / k)));
        const dash = Math.max(2.5, Math.min(26, seg * 0.14));
        const flow = (dir: 1 | -1, ph: number) => { const u = mod((t * cyc) / 60 + ph, 1); return <path key={`${i}${dir}`} d={p.d} stroke={C.fin} strokeWidth={(e.kind === "term" ? 1.6 : 2.2) * m} strokeOpacity={0.95} strokeDasharray={`${f1(dash)} ${f1(seg - dash)}`} strokeDashoffset={f1(mod(dir > 0 ? -u * seg : u * seg, seg))} />; };
        return (
          <g key={i}>
            <path d={p.d} stroke={C.fin2} strokeWidth={1.0 * m} strokeOpacity={base} strokeDasharray={e.kind === "cross" ? "4 3" : "1.6 3"} />
            {flow(1, (i * 0.37) % 1)}
            {e.both ? flow(-1, (i * 0.61 + 0.5) % 1) : null}
          </g>
        );
      })}
    </g>
  );
};

/** Background settlement traffic: deterministic routed transactions so several are always in flight. */
export const ambientTx = (n = 110, seed = 909) => {
  const r = mulberry32(seed);
  const src = NODES.filter((x) => x.kind === "bld" || x.kind === "rail").map((x) => x.id);
  const bld = NODES.filter((x) => x.kind === "bld").map((x) => x.id);
  const out: Tx[] = [];
  for (let i = 0; i < n; i++) {
    const a = src[Math.floor(r() * src.length)];
    const mode = r();
    const t0 = (i / n) * 60 + r() * 0.5, dur = 2.0 + r() * 1.4;
    const amt = (3 + Math.pow(r(), 2.2) * 180).toFixed(2);
    if (mode < 0.4) out.push({ a, b: "hub", t0, dur, w: 0.95, trail: 70 });
    else if (mode < 0.6) { const b = bld[Math.floor(r() * bld.length)]; out.push({ a: "hub", b: b === a ? "office" : b, t0, dur, w: 0.95, trail: 70, tag: r() < 0.5 ? `+$${amt}` : undefined }); }
    else { let b = bld[Math.floor(r() * bld.length)]; if (b === a) b = a === "home" ? "office" : "home"; out.push({ a, b, t0, dur: dur * 0.8, w: 0.95, trail: 60, tag: r() < 0.6 ? `$${amt}` : undefined }); }
  }
  return out;
};

/** Small amount tag that pops where a transaction lands. */
const Tag: React.FC<{ at: P2; t: number; th: number; text: string; up: number }> = ({ at, t, th, text, up }) => {
  const u = since(t, th);
  if (u < 0 || u > 1.8) return null;
  const o = Math.min(smooth(u / 0.15), smooth((1.8 - u) / 0.6));
  const y = at[1] - 10 - 10 * smooth(u / 1.8);
  return (
    <g opacity={o}>
      <circle cx={at[0]} cy={at[1]} r={3 + 10 * smooth(Math.min(1, u / 0.5))} fill="none" stroke={C.fin} strokeWidth={0.9} strokeOpacity={1 - Math.min(1, u / 0.5)} />
      <text x={at[0] + (up > 0 ? 6 : -6)} y={y} fill={C.fin} fontFamily={MONO} fontSize={10} letterSpacing={0.3} textAnchor={up > 0 ? "start" : "end"}>{text}</text>
    </g>
  );
};

export const FinancialNetwork: React.FC<{ cam: Cam; t: number; ev: NetEvents }> = ({ cam, t, ev }) => {
  const g = geoOf(cam);
  const tkey = `${cam.id}:${cam.W}`;
  if (!TOUCH.has(tkey)) TOUCH.set(tkey, touchesOf(cam, ev));
  const touches = TOUCH.get(tkey)!;
  const act = new Map<string, number>();
  for (const x of touches) { const v = env(t, x.t - 0.06, x.t + 1.5, 0.06, 1.3) * x.k; if (v > (act.get(x.id) ?? 0)) act.set(x.id, v); }
  return (
    <g>
      <Masts cam={cam} />
      <Links cam={cam} t={t} />
      {ev.tx.map((x, i) => <Comet key={`t${i}`} g={routeOf(cam, x.a, x.b)} t={t} t0={x.t0} dur={x.dur} w={x.w ?? 1.3} trail={x.trail ?? 80} />)}
      {ev.wires.map((w, i) => <Comet key={`w${i}`} g={routeOf(cam, w.a, w.b)} t={t} t0={w.t0} dur={w.dur} w={2.4} trail={200} col={C.warm} />)}
      {ev.wires.flatMap((w, i) => cascade(dest(w.b)).map((c, j) => <Comet key={`c${i}-${j}`} g={routeOf(cam, c.from, c.to)} t={t} t0={hitTime(w) + (c.hop - 1) * 0.45} dur={0.45} w={1.2} trail={50} o={c.hop === 1 ? 1 : 0.7} col={C.warm} />))}
      {ev.tx.map((x, i) => { if (!x.tag) return null; const id = dest(x.b), p = g.node.get(id); return p ? <Tag key={`g${i}`} at={p.s} t={t} th={x.t0 + x.dur} text={x.tag} up={N(id).side >= 0 ? 1 : -1} /> : null; })}
      {ev.deals.map((d, i) => <DealClick key={`d${i}`} g={dealOf(cam, d.a, d.b)} t={t} t0={d.t0} label={d.label} sub={d.ref} dy={d.dy ?? -18} />)}
      {NODES.map((n) => { const p = g.node.get(n.id); return p ? <NodeGlyph key={n.id} n={n} p={p} act={act.get(n.id) ?? 0} t={t} /> : null; })}
      {ev.wires.map((w, i) => { const p = g.node.get(dest(w.b)); return p ? <WireHit key={`h${i}`} at={p.s} k={p.k} t={t} th={hitTime(w)} label={w.label} sub={w.ref} dx={w.dx ?? 18} dy={w.dy ?? -14} /> : null; })}
    </g>
  );
};

/** Screen position of a node (for annotations placed by the choreography). */
export const nodeScreen = (cam: Cam, id: string) => geoOf(cam).node.get(id) ?? null;
