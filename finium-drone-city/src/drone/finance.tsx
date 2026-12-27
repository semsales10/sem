/**
 * FinancialEventSystem + FinancialInfrastructureNetwork + TransactionPulse.
 *
 * A quiet layer of thin lavender channels set into the streets, short spurs to the buildings that take part,
 * and small geometric nodes. It is mostly at rest: a channel only lights while a pulse passes along it.
 * Pulses are triggered by what the city's people actually do (the café tap, the grocery checkout, the bus
 * boarding, the retail purchase) plus two household flows (payroll split into allocations, a recurring bill).
 *
 * ILLUSTRATIVE ONLY. Amounts live in data (EVENTS below) and set the size and brightness of a pulse; nothing is
 * written on screen, nothing implies a real Finium account, transaction or live functionality.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { cyl } from "../three/engine/geometry";
import { composeMatrix } from "../three/engine/math";
import { Instanced } from "../three/engine/Instanced";
import { C, LOOP, mod, XN, ZE, type V3 } from "./core";
import { SITES } from "./buildings";
import { peopleEvents } from "./people";

type P = [number, number];
const Y = 0.055;
const MK = ZE[1], ELM = ZE[2];
const cM = MK + 0.45, cE = ELM + 0.45; // channel lines sit just off the centre dashes
const aA = XN[4] + 0.45, aB = XN[5] + 0.45;

// ----------------------------------------------------------------------------- network
export const NODES = {
  cafe: [SITES.cafeTerminal[0], 19.15] as P,
  grocery: [SITES.groceryTerminal[0], 19.15] as P,
  retail: [SITES.retailTerminal[0], 19.15] as P,
  transit: [SITES.busStop[0] - 1.4, -13.7] as P,
  office: [16.8, -26.2] as P,
  home: [-44 + 17 * 0.22, -25.7] as P,         // residential coordination node (apartments on Elm St)
  service: [-84, -26.2] as P,                  // service destination (utilities office)
  savings: [-44 + 17 * 0.22 - 2.2, -25.7] as P, // foot of the facade riser
  hubM12: [aA, cM] as P, hubM36: [aB, cM] as P, hubE12: [aA, cE] as P, hubE36: [aB, cE] as P,
};
const N = NODES;
/** Channels (segments) of the network. */
const CHANNELS: [P, P][] = [
  [[-130, cM], [150, cM]], [[-130, cE], [150, cE]], [[aA, -120], [aA, 64]], [[aB, -120], [aB, 64]],
  [[XN[3] + 0.45, -60], [XN[3] + 0.45, 64]], [[XN[6] + 0.45, -60], [XN[6] + 0.45, 64]],
  // spurs to participating buildings
  [N.cafe, [N.cafe[0], cM]], [N.grocery, [N.grocery[0], cM]], [N.retail, [N.retail[0], cM]],
  [N.transit, [N.transit[0], cE]], [N.office, [N.office[0], cE]], [N.home, [N.home[0], cE]], [N.service, [N.service[0], cE]],
  [N.savings, N.home],
];

// ----------------------------------------------------------------------------- events (data)
type Flow = { id: string; label: string; amount: number; t: number; path: (P | V3)[]; speed?: number; share?: number; from: string };
const SAVINGS_TOP: V3 = [N.savings[0], 11.2, -25.62];
const payrollT = 49.5;
const flows = (): Flow[] => {
  const ev = (id: string) => peopleEvents().find((e) => e.id === id)!.t;
  const settle = (node: P, dir: 1 | -1, line: "M" | "E"): P[] => {
    const z = line === "M" ? cM : cE;
    return [node, [node[0], z], [node[0] + dir * 38, z]];
  };
  const toHome: P[] = [N.office, [N.office[0], cE], [N.home[0], cE], N.home];
  return [
    { id: "A", label: "Coffee", amount: 4.5, t: ev("coffee") + 0.4, path: settle(N.cafe, 1, "M"), from: "café terminal" },
    { id: "B", label: "Groceries", amount: 68.4, t: ev("grocery") + 0.4, path: settle(N.grocery, -1, "M"), from: "grocery checkout" },
    { id: "C", label: "Transit fare", amount: 2.75, t: ev("transit") + 0.2, path: settle(N.transit, 1, "E"), from: "bus boarding" },
    { id: "D", label: "Retail purchase", amount: 36.0, t: ev("retail") + 0.4, path: settle(N.retail, -1, "M"), from: "retail counter" },
    { id: "E", label: "Payroll", amount: 2400, t: payrollT, path: toHome, speed: 16, from: "office" },
    // allocations branch from the residential coordination node when the payroll arrives
    { id: "E1", label: "Essentials", amount: 1200, share: 0.5, t: payrollT + 5.2, path: [N.home, [N.home[0], cE], [aA, cE], [aA, cM], [N.grocery[0], cM], N.grocery], speed: 18, from: "home" },
    { id: "E2", label: "Savings", amount: 360, share: 0.15, t: payrollT + 5.2, path: [N.home, N.savings, SAVINGS_TOP], speed: 5, from: "home" },
    { id: "E3", label: "Obligations", amount: 600, share: 0.25, t: payrollT + 5.2, path: [N.home, [N.home[0], cE], [N.service[0], cE], N.service], speed: 14, from: "home" },
    { id: "E4", label: "Discretionary", amount: 240, share: 0.1, t: payrollT + 5.2, path: [N.home, [N.home[0], cE], [aA, cE], [aA, cM], [N.retail[0], cM], N.retail], speed: 20, from: "home" },
    { id: "F", label: "Recurring bill", amount: 85, t: 83.5, path: [N.home, [N.home[0], cE], [N.service[0], cE], N.service], speed: 12, from: "home" },
  ];
};
export const FinancialEventSystem = { flows, NODES };

// ----------------------------------------------------------------------------- geometry helpers
const v3 = (p: P | V3): V3 => (p.length === 3 ? (p as V3) : [p[0], Y + 0.02, p[1]]);
const lenOf = (path: V3[]) => path.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - path[i][0], b[1] - path[i][1], b[2] - path[i][2]), 0);
const at = (path: V3[], d: number): V3 => {
  let r = d;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (r <= L || i === path.length - 1) { const u = L ? Math.min(1, Math.max(0, r / L)) : 1; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
    r -= L;
  }
  return path[path.length - 1];
};

const UNIT = new THREE.BoxGeometry(1, 1, 1);
const BEAD = new THREE.SphereGeometry(1, 14, 10);
const lineMat = new THREE.MeshBasicMaterial({ color: C.lav, transparent: true, opacity: 0.42, depthWrite: false });
const nodeMat = new THREE.MeshStandardMaterial({ color: C.lavSoft, roughness: 0.5, emissive: C.lav, emissiveIntensity: 0.15 });
const glowLine = (o: number) => new THREE.MeshBasicMaterial({ color: "#A994E0", transparent: true, opacity: o, depthWrite: false });
const TRAIL_MATS = Array.from({ length: 16 }, (_, k) => glowLine(0.85 * (1 - k / 16)));
const WAKE = Array.from({ length: 6 }, (_, k) => glowLine(0.16 * (k + 1)));
const beadMat = new THREE.MeshStandardMaterial({ color: "#E4DBF8", emissive: "#9179CB", emissiveIntensity: 1.6, roughness: 0.3 });

/** TransactionPulse: a bead travelling a path with a short lit trail; the destination node breathes on arrival. */
export const TransactionPulse: React.FC<{ f: Flow; t: number }> = ({ f, t }) => {
  const path = useMemo(() => f.path.map(v3), [f]);
  const L = useMemo(() => lenOf(path), [path]);
  const speed = f.speed ?? 11;
  const dur = L / speed;
  const lt = mod(t - f.t, LOOP);
  const size = f.share !== undefined ? 0.26 + 0.5 * Math.sqrt(f.share) : 0.26 + 0.1 * Math.log10(1 + f.amount);
  if (lt > dur + 1.6) return null;
  const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
  const u = Math.min(1, lt / dur);
  const d = ease(u) * L;
  const head = at(path, d);
  const fade = lt > dur ? Math.max(0, 1 - (lt - dur) / 1.6) : Math.min(1, lt / 0.3);
  const end = path[path.length - 1];
  const arr = lt > dur ? (lt - dur) / 1.6 : -1;
  return (
    <group>
      {/* lit trail along the channel */}
      {lt <= dur
        ? TRAIL_MATS.map((m, k) => {
            const p = at(path, Math.max(0, d - k * 0.9));
            return <mesh key={k} geometry={UNIT} material={m} position={[p[0], p[1] + 0.005, p[2]]} scale={[0.42, 0.02, 0.42]} />;
          })
        : null}
      {/* wake: the channel stays faintly lit behind the pulse for a moment */}
      {WAKE.map((m, k) => {
        const age = (5 - k) * 0.35, dd = ease(Math.min(1, Math.max(0, (lt - age) / dur))) * L;
        if (lt - age < 0 || lt - age > dur + 0.8) return null;
        const p = at(path, dd);
        return <mesh key={`w${k}`} geometry={UNIT} material={m} position={[p[0], p[1], p[2]]} scale={[0.3, 0.015, 0.3]} />;
      })}
      {lt <= dur ? <mesh geometry={BEAD} material={beadMat} position={[head[0], head[1] + size * 0.6, head[2]]} scale={size * fade} /> : null}
      {/* arrival: a thin ring expands from the node */}
      {arr >= 0 ? (
        <mesh position={[end[0], end[1] + 0.02, end[2]]} rotation={end[1] > 1 ? [0, 0, 0] : [-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.35 + arr * 1.6, 0.42 + arr * 1.6, 32]} />
          <meshBasicMaterial color="#B7A6E6" transparent opacity={0.6 * (1 - arr)} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
    </group>
  );
};

/** FinancialInfrastructureNetwork: channels, spurs, nodes and the active pulses. */
export const FinancialInfrastructureNetwork: React.FC<{ t: number }> = ({ t }) => {
  const F = useMemo(flows, []);
  const segs = useMemo(() => CHANNELS.map(([a, b]) => ({ a, b, L: Math.hypot(b[0] - a[0], b[1] - a[1]) })), []);
  const nodes = useMemo(() => [...Object.values(NODES)], []);
  // node breathing: any flow arriving within the last 1.6 s or departing in the next 0.6 s
  const pulseAt = (n: P) => F.reduce((m, f) => {
    const path = f.path.map(v3), Lp = lenOf(path), dur = Lp / (f.speed ?? 11), lt = mod(t - f.t, LOOP);
    const s0 = path[0], s1 = path[path.length - 1];
    const near = (p: V3) => Math.hypot(p[0] - n[0], p[2] - n[1]) < 0.6;
    let k = 0;
    if (near(s1) && lt > dur && lt < dur + 1.6) k = Math.sin(((lt - dur) / 1.6) * Math.PI);
    if (near(s0) && (lt < 0.8 || mod(f.t - t, LOOP) < 0.6)) k = Math.max(k, 0.6);
    return Math.max(m, k);
  }, 0);
  return (
    <group>
      <Instanced geometry={UNIT} material={lineMat} count={segs.length} castShadow={false} write={(i, s) => {
        const g = segs[i];
        const cx = (g.a[0] + g.b[0]) / 2, cz = (g.a[1] + g.b[1]) / 2;
        const ry = Math.atan2(-(g.b[1] - g.a[1]), g.b[0] - g.a[0]);
        s.matrix(composeMatrix([cx, Y, cz], ry, [g.L, 0.012, 0.15]));
      }} />
      {/* small geometric nodes; the residential coordination node is larger with a collar */}
      {nodes.map((n, i) => {
        const k = pulseAt(n as P);
        const big = n === NODES.home;
        const r = big ? 0.55 : 0.3;
        return (
          <group key={i} position={[n[0], Y, n[1]]} scale={1 + 0.35 * k}>
            <mesh geometry={cyl(r, r, 0.08, 8)} material={nodeMat} rotation={[0, Math.PI / 8, 0]} receiveShadow />
            {big ? <mesh geometry={cyl(r + 0.35, r + 0.35, 0.03, 8)} material={lineMat} rotation={[0, Math.PI / 8, 0]} /> : null}
            {k > 0.01 ? <mesh geometry={cyl(r * 0.55, r * 0.55, 0.1, 8)} material={beadMat} position={[0, 0.02, 0]} /> : null}
          </group>
        );
      })}
      {/* the savings riser: a hairline up the facade to a small node */}
      <mesh geometry={UNIT} material={lineMat} position={[SAVINGS_TOP[0], SAVINGS_TOP[1] / 2, SAVINGS_TOP[2]]} scale={[0.07, SAVINGS_TOP[1], 0.02]} />
      <mesh geometry={cyl(0.22, 0.22, 0.05, 8)} material={nodeMat} position={SAVINGS_TOP} rotation={[Math.PI / 2, 0, Math.PI / 8]} />
      {F.map((f) => <TransactionPulse key={f.id} f={f} t={t} />)}
    </group>
  );
};
