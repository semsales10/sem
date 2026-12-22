import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../engine/math";
import { rbox } from "../engine/geometry";
import { TERMINAL, shopPt } from "./world";
import { SHOP_TERMINAL } from "./arch";
import { mod, span, win } from "./loop";

const LAV = "#9A8CF0";
const RING = new THREE.TorusGeometry(1, 0.035, 8, 48);
const PERI = "#8EA2F0";

/** A soft lavender pulse rising from a payment terminal at time t0 (no numbers, no data). */
export const PayPulse: React.FC<{ p: V3; t: number; t0: number; k?: number }> = ({ p, t, t0, k = 1 }) => {
  const u = mod(t - t0, 60);
  if (u > 1.6) return null;
  return (
    <group position={p}>
      {[0, 0.35].map((d, i) => {
        const v = Math.max(0, Math.min(1, (u - d) / 1.2));
        if (v <= 0 || v >= 1) return null;
        const r = 0.1 + 0.85 * v * k;
        return (
          <mesh key={i} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.06 + 0.25 * v, 0]} geometry={RING} scale={[r, r, r]}>
            <meshBasicMaterial color={LAV} transparent opacity={0.85 * (1 - v) * (i ? 0.6 : 1)} toneMapped={false} depthWrite={false} />
          </mesh>
        );
      })}
      <mesh position={[0, 0.04, 0]}>
        <sphereGeometry args={[0.08, 16, 12]} />
        <meshBasicMaterial color="#E4DEFF" transparent opacity={0.9 * span(u, 0, 1.2, 0.15, 0.6)} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
};
/** All payment moments in the world: the two story payments plus quiet background ones. */
export const Payments: React.FC<{ t: number }> = ({ t }) => (
  <>
    <PayPulse p={[TERMINAL.coffee[0], TERMINAL.coffee[1] + 0.12, TERMINAL.coffee[2]]} t={t} t0={12.55} />
    <PayPulse p={[TERMINAL.grocery[0], TERMINAL.grocery[1] + 0.1, TERMINAL.grocery[2]]} t={t} t0={17.55} />
    {[[2, 3.5], [2, 26], [3, 6], [3, 38], [2, 47], [3, 52]].map(([i, t0], k) => {
      const tp = SHOP_TERMINAL[(["coffee", "grocery", "retail", "restaurant"] as const)[i]];
      return <PayPulse key={k} p={shopPt(i, tp[0], tp[2], tp[1] + 0.1)} t={t} t0={t0} k={0.8} />;
    })}
  </>
);

// ----------------------------------------------------------------------------- desk tiles
type Glyph = "home" | "bolt" | "card" | "cart" | "calendar" | "phone" | "income" | "savings" | "check";
const drawGlyph = (g: Glyph) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 192;
  const x = c.getContext("2d")!;
  x.clearRect(0, 0, 256, 192);
  x.strokeStyle = "#FFFFFF";
  x.fillStyle = "#FFFFFF";
  x.lineWidth = 11;
  x.lineCap = "round";
  x.lineJoin = "round";
  const cx = 128;
  const cy = 96;
  x.beginPath();
  if (g === "home") { x.moveTo(cx - 48, cy + 5); x.lineTo(cx, cy - 40); x.lineTo(cx + 48, cy + 5); x.moveTo(cx - 34, cy - 6); x.lineTo(cx - 34, cy + 44); x.lineTo(cx + 34, cy + 44); x.lineTo(cx + 34, cy - 6); x.moveTo(cx - 9, cy + 44); x.lineTo(cx - 9, cy + 16); x.lineTo(cx + 9, cy + 16); x.lineTo(cx + 9, cy + 44); }
  if (g === "bolt") { x.moveTo(cx + 10, cy - 50); x.lineTo(cx - 24, cy + 6); x.lineTo(cx + 4, cy + 6); x.lineTo(cx - 10, cy + 50); x.lineTo(cx + 26, cy - 8); x.lineTo(cx - 2, cy - 8); x.closePath(); }
  if (g === "card") { x.roundRect(cx - 58, cy - 38, 116, 76, 12); x.moveTo(cx - 58, cy - 14); x.lineTo(cx + 58, cy - 14); x.moveTo(cx - 40, cy + 18); x.lineTo(cx - 10, cy + 18); }
  if (g === "cart") { x.moveTo(cx - 60, cy - 40); x.lineTo(cx - 42, cy - 40); x.lineTo(cx - 26, cy + 20); x.lineTo(cx + 40, cy + 20); x.lineTo(cx + 54, cy - 24); x.lineTo(cx - 36, cy - 24); x.moveTo(cx - 14, cy + 44); x.arc(cx - 20, cy + 44, 6, 0, Math.PI * 2); x.moveTo(cx + 36, cy + 44); x.arc(cx + 30, cy + 44, 6, 0, Math.PI * 2); }
  if (g === "calendar") { x.roundRect(cx - 50, cy - 36, 100, 84, 10); x.moveTo(cx - 50, cy - 10); x.lineTo(cx + 50, cy - 10); x.moveTo(cx - 26, cy - 50); x.lineTo(cx - 26, cy - 26); x.moveTo(cx + 26, cy - 50); x.lineTo(cx + 26, cy - 26); x.moveTo(cx - 20, cy + 16); x.lineTo(cx - 20, cy + 17); x.moveTo(cx + 2, cy + 16); x.lineTo(cx + 2, cy + 17); x.moveTo(cx + 24, cy + 16); x.lineTo(cx + 24, cy + 17); }
  if (g === "phone") { x.roundRect(cx - 28, cy - 52, 56, 104, 12); x.moveTo(cx - 8, cy + 36); x.lineTo(cx + 8, cy + 36); }
  if (g === "income") { x.moveTo(cx - 54, cy + 30); x.lineTo(cx - 20, cy - 4); x.lineTo(cx + 6, cy + 18); x.lineTo(cx + 52, cy - 30); x.moveTo(cx + 24, cy - 32); x.lineTo(cx + 54, cy - 32); x.lineTo(cx + 54, cy - 4); }
  if (g === "savings") { x.roundRect(cx - 62, cy - 16, 124, 32, 16); }
  if (g === "check") { x.lineWidth = 15; x.moveTo(cx - 40, cy + 2); x.lineTo(cx - 10, cy + 32); x.lineTo(cx + 44, cy - 30); }
  x.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
};
const TILE_GEO = rbox(0.4, 0.3, 0.018, 0.05, 3);
const SAV_GEO = rbox(0.62, 0.12, 0.018, 0.05, 3);
const OK_GEO = rbox(0.3, 0.3, 0.02, 0.15, 4);
type TileDef = { g: Glyph; burden: V3; rot: number; order: V3; appear: number };
/** Burden positions scatter around Alex (x −5.7, head ≈ 1.45, z 12.1). Ordered: a calm arc beyond the desk, facing the window. */
const TILES: TileDef[] = [
  { g: "home", burden: [-5.0, 2.05, 13.25], rot: 0.25, order: [-5.05, 2.25, 11.15], appear: 21.0 },
  { g: "bolt", burden: [-5.25, 1.75, 10.95], rot: -0.3, order: [-5.05, 2.25, 11.65], appear: 22.2 },
  { g: "card", burden: [-4.85, 2.35, 11.6], rot: 0.18, order: [-5.05, 2.25, 12.15], appear: 23.2 },
  { g: "cart", burden: [-5.45, 2.4, 12.75], rot: -0.22, order: [-5.05, 2.25, 12.65], appear: 24.3 },
  { g: "calendar", burden: [-4.75, 1.55, 13.5], rot: 0.35, order: [-5.05, 2.25, 13.15], appear: 25.4 },
  { g: "phone", burden: [-5.15, 2.6, 11.15], rot: -0.12, order: [-5.05, 1.85, 13.65], appear: 26.5 },
];
const INCOME_POS: V3 = [-5.05, 1.6, 10.55];
const SAVINGS_POS: V3 = [-5.05, 1.62, 13.0];
const APPROVE_POS: V3 = [-5.05, 2.68, 12.4];
const MATS = new Map<string, THREE.MeshStandardMaterial>();
/** Cached per slot; only colour and opacity change per frame (no per-frame allocations). */
const glassTile = (opacity: number, tint: string, slot = tint) => {
  let m = MATS.get(slot);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.25, metalness: 0, transparent: true, emissive: tint, emissiveIntensity: 0.25, depthWrite: false });
    MATS.set(slot, m);
  }
  m.color.set(tint);
  m.emissive.set(tint);
  m.opacity = opacity;
  return m;
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export const DeskFX: React.FC<{ t: number }> = ({ t }) => {
  const tex = useMemo(() => Object.fromEntries((["home", "bolt", "card", "cart", "calendar", "phone", "income", "savings", "check"] as Glyph[]).map((g) => [g, drawGlyph(g)])) as unknown as Record<Glyph, THREE.Texture>, []);
  const vis = span(t, 20.8, 41.5, 0.8, 1.6);
  if (vis <= 0) return null;
  const order = win(t, 30.4, 33.2);
  const calm = win(t, 37.0, 40.5);
  const tint = order > 0.5 ? "#9C90E8" : "#A7A3BC";
  // the organised panel compresses toward the phone/pocket as Alex leaves
  const stow = (p: V3): V3 => lerp3(p, [-5.3, 1.3, 12.4], calm * 0.85);
  const stowS = 1 - 0.75 * calm;
  return (
    <group>
      {TILES.map((d, i) => {
        const a = win(t, d.appear, d.appear + 0.7);
        if (a <= 0) return null;
        const jit = (1 - order) * 0.04;
        const b: V3 = [d.burden[0] + jit * Math.sin(t * 2.3 + i), d.burden[1] + jit * Math.sin(t * 1.7 + i * 2) + 0.015 * Math.sin(t * 1.2 + i), d.burden[2] + jit * Math.cos(t * 2.1 + i)];
        const p = stow(lerp3(b, d.order, order));
        const rot = d.rot * (1 - order) + 0.12 * (1 - order) * Math.sin(t * 1.4 + i);
        const s = (0.6 + 0.4 * a) * stowS * (1 + 0.15 * (1 - order) * Math.sin(t * 2 + i));
        return (
          <group key={d.g} position={p} rotation={[rot * 0.4, Math.PI / 2 + rot * 0.5, rot]} scale={s}>
            <mesh geometry={TILE_GEO} material={glassTile(0.55 * a * vis, tint, d.g)} />
            <mesh position={[0, 0, 0.012]}>
              <planeGeometry args={[0.3, 0.225]} />
              <meshBasicMaterial map={tex[d.g]} transparent opacity={0.95 * a * vis} toneMapped={false} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
      {/* income source, savings progress and the approval, which arrive as the plan forms */}
      {(() => {
        const inc = win(t, 30.6, 31.6);
        const sav = win(t, 31.2, 32.2);
        const ok = win(t, 34.45, 34.9);
        const fill = 0.28 + 0.36 * win(t, 32.0, 36.0);
        return (
          <>
            {inc > 0 ? (
              <group position={stow(INCOME_POS)} rotation={[0, Math.PI / 2, 0]} scale={1.15 * stowS}>
                <mesh geometry={TILE_GEO} material={glassTile(0.6 * inc * vis, "#8E86E0", "inc")} />
                <mesh position={[0, 0, 0.012]}><planeGeometry args={[0.3, 0.225]} /><meshBasicMaterial map={tex.income} transparent opacity={inc * vis} toneMapped={false} depthWrite={false} /></mesh>
              </group>
            ) : null}
            {sav > 0 ? (
              <group position={stow(SAVINGS_POS)} rotation={[0, Math.PI / 2, 0]} scale={stowS}>
                <mesh geometry={SAV_GEO} material={glassTile(0.5 * sav * vis, "#8E86E0", "sav")} />
                <mesh position={[-0.27 + 0.27 * fill, 0, 0.014]} scale={[fill, 1, 1]}>
                  <boxGeometry args={[0.54, 0.06, 0.004]} />
                  <meshBasicMaterial color="#C9C0FF" transparent opacity={0.95 * sav * vis} toneMapped={false} depthWrite={false} />
                </mesh>
              </group>
            ) : null}
            {ok > 0 ? (
              <group position={stow(APPROVE_POS)} rotation={[0, Math.PI / 2, 0]} scale={(0.85 + 0.15 * ok + 0.08 * Math.sin(Math.min(1, (t - 34.45) / 0.5) * Math.PI)) * stowS}>
                <mesh geometry={OK_GEO} material={glassTile(0.75 * ok * vis, "#7C6CE8", "ok")} />
                <mesh position={[0, 0, 0.013]}><planeGeometry args={[0.24, 0.18]} /><meshBasicMaterial map={tex.check} transparent opacity={ok * vis} toneMapped={false} depthWrite={false} /></mesh>
              </group>
            ) : null}
            {/* streams: beads flowing from income into each responsibility and the savings bar */}
            {inc > 0
              ? [...TILES.map((d) => d.order), SAVINGS_POS].map((to, i) => {
                  const strength = span(t, 31.0 + i * 0.25, 38.5, 0.6, 1.2) * vis;
                  if (strength <= 0) return null;
                  return Array.from({ length: 5 }, (_, j) => {
                    const u = mod(t * 0.55 + j / 5 + i * 0.13, 1);
                    const from = INCOME_POS;
                    const mid: V3 = [-5.05, Math.max(from[1], to[1]) + 0.35, (from[2] + to[2]) / 2];
                    const q = (a: number, b: number, c: number) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * b + u * u * c;
                    const p = stow([q(from[0], mid[0], to[0]), q(from[1], mid[1], to[1]), q(from[2], mid[2], to[2])]);
                    return (
                      <mesh key={`${i}-${j}`} position={p} scale={stowS}>
                        <sphereGeometry args={[0.018, 10, 8]} />
                        <meshBasicMaterial color={i === TILES.length ? "#C9C0FF" : "#B3A8FF"} transparent opacity={strength * Math.sin(u * Math.PI)} toneMapped={false} depthWrite={false} />
                      </mesh>
                    );
                  });
                })
              : null}
          </>
        );
      })()}
    </group>
  );
};
export const FX_COLORS = { LAV, PERI };
