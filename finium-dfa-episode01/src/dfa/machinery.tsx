/** DFAOfficeMachinery + small props. All geometry procedural; all motion from props. */
import React from "react";
import { cyl } from "../three/engine/geometry";
import type { V3 } from "../three/engine/math";
import { Box, glowMat, std } from "../three/assets/props";
import { PAL, Panel, Sheet, signTex, slipTex, stampInkTex } from "./identity";

type GP = { position?: V3; rotationY?: number; scale?: number };
export const G: React.FC<GP & { children: React.ReactNode; rot?: V3 }> = ({ position = [0, 0, 0], rotationY = 0, scale = 1, rot, children }) => (
  <group position={position} rotation={rot ?? [0, rotationY, 0]} scale={scale}>
    {children}
  </group>
);

/** Rubber stamp: wooden knob + neck + base, rubber face at y=0 (local). */
export const RubberStamp: React.FC<GP & { tilt?: number }> = ({ tilt = 0, ...g }) => (
  <G {...g} rot={[tilt, g.rotationY ?? 0, 0]}>
    <Box s={[0.11, 0.012, 0.05]} p={[0, 0.006, 0]} c="#5A2A28" r={0.004} />
    <Box s={[0.115, 0.03, 0.055]} p={[0, 0.027, 0]} c={PAL.wood} r={0.006} />
    <mesh geometry={cyl(0.012, 0.016, 0.07, 10)} material={std(PAL.wood, 0.5)} position={[0, 0.075, 0]} castShadow />
    <mesh geometry={cyl(0.03, 0.022, 0.035, 14)} material={std("#2E2420", 0.35)} position={[0, 0.125, 0]} castShadow />
  </G>
);
export const InkPad: React.FC<GP> = (g) => (
  <G {...g}>
    <Box s={[0.15, 0.018, 0.09]} p={[0, 0.009, 0]} c="#3A3F45" r={0.004} />
    <Box s={[0.13, 0.004, 0.07]} p={[0, 0.019, 0]} c="#6A2E2C" r={0.002} shadow={false} />
  </G>
);
/** Banker's lamp: brass base, green glass shade glowing underneath. */
export const BankerLamp: React.FC<GP & { on?: number }> = ({ on = 1, ...g }) => (
  <G {...g}>
    <Box s={[0.22, 0.03, 0.14]} p={[0, 0.015, 0]} c={PAL.brass} r={0.01} />
    <mesh geometry={cyl(0.012, 0.012, 0.3, 8)} material={std(PAL.brass, 0.35, 0.7)} position={[0, 0.18, -0.03]} />
    <group position={[0, 0.34, 0.0]} rotation={[0.15, 0, 0]}>
      <mesh geometry={cyl(0.07, 0.07, 0.36, 14)} material={std("#2F5A3E", 0.25, 0.1, "#2F5A3E", 0.12)} rotation={[0, 0, Math.PI / 2]} castShadow />
      <Box s={[0.33, 0.01, 0.11]} p={[0, -0.045, 0]} m={glowMat("#FFE2A8", 1.6 * on)} shadow={false} />
    </group>
    <mesh geometry={cyl(0.004, 0.004, 0.12, 4)} material={std(PAL.brass, 0.4, 0.6)} position={[0.12, 0.25, 0.03]} />
  </G>
);
/** Tall four-drawer filing cabinet; `labels` printed on drawer cards; drawer `open` index pulls out. */
export const FilingCabinet: React.FC<GP & { color?: string; labels?: string[]; open?: number; openAmt?: number }> = ({ color = "#7E877E", labels, open = -1, openAmt = 0, ...g }) => {
  const n = labels?.length ?? 4;
  const H = 1.32;
  const dh = (H - 0.06) / n;
  return (
    <G {...g}>
      <Box s={[0.5, H, 0.62]} p={[0, H / 2, 0]} c={color} r={0.01} />
      {Array.from({ length: n }, (_, i) => {
        const y = H - 0.03 - dh * (i + 0.5);
        const out = i === open ? openAmt * 0.42 : 0;
        return (
          <group key={i} position={[0, y, 0.31 + out]}>
            <Box s={[0.46, dh - 0.03, 0.03]} c={color} r={0.008} />
            {out > 0.02 ? <Box s={[0.42, dh - 0.08, out]} p={[0, 0.01, -out / 2]} c="#6E766E" r={0.004} /> : null}
            {out > 0.05 ? Array.from({ length: 6 }, (_, k) => <Box key={k} s={[0.38, dh - 0.12, 0.008]} p={[0, 0.04, -0.03 - k * (out / 7)]} c={["#E8DCB8", "#D9C9A0", "#E2D4AE"][k % 3]} r={0.002} shadow={false} />) : null}
            <Box s={[0.12, 0.022, 0.03]} p={[0, -dh * 0.18, 0.025]} c="#B9B4A6" r={0.006} />
            {labels?.[i] ? <Panel tex={signTex(labels[i], { bg: "#EEE9DC", fg: PAL.ink, w: 512, h: 160, size: 64 })} tkey={`cab|${labels[i]}`} w={0.2} h={0.065} position={[0, dh * 0.16, 0.017]} /> : <Box s={[0.1, 0.04, 0.005]} p={[0, dh * 0.16, 0.017]} c="#EEE9DC" shadow={false} />}
          </group>
        );
      })}
    </G>
  );
};
/** Filing cart on casters, loaded with folders (count = n). */
export const FilingCart: React.FC<GP & { n?: number; wheel?: number }> = ({ n = 18, wheel = 0, ...g }) => (
  <G {...g}>
    <Box s={[0.9, 0.04, 0.5]} p={[0, 0.2, 0]} c="#6E7478" r={0.01} />
    <Box s={[0.9, 0.04, 0.5]} p={[0, 0.62, 0]} c="#6E7478" r={0.01} />
    {[[-0.43, -0.23], [0.43, -0.23], [-0.43, 0.23], [0.43, 0.23]].map(([x, z], i) => (
      <group key={i}>
        <Box s={[0.03, 0.95, 0.03]} p={[x, 0.55, z]} c="#55595C" r={0.008} />
        <mesh geometry={cyl(0.05, 0.05, 0.03, 10)} material={std("#2A2A2A", 0.6)} position={[x, 0.05, z]} rotation={[wheel, 0, Math.PI / 2]} />
      </group>
    ))}
    <Box s={[0.9, 0.03, 0.03]} p={[0, 1.02, -0.23]} c="#55595C" r={0.01} />
    {Array.from({ length: n }, (_, i) => {
      const row = i < n / 2 ? 0 : 1;
      const k = row ? i - Math.ceil(n / 2) : i;
      return <Box key={i} s={[0.045, 0.3, 0.42]} p={[-0.38 + k * 0.085, row ? 0.79 : 0.37, 0]} rot={[0, 0, Math.sin(i * 2.1) * 0.08]} c={["#C9B98E", "#B5A57A", PAL.burgundy, "#D8CBA4", PAL.blueGray][i % 5]} r={0.004} />;
    })}
  </G>
);
/** Office printer; `sheets` count piled in the output tray; `feed` 0–1 shows one sheet emerging. */
export const Printer: React.FC<GP & { sheets?: number; feed?: number; busy?: number }> = ({ sheets = 0, feed = 0, busy = 0, ...g }) => (
  <G {...g}>
    <Box s={[0.6, 0.36, 0.5]} p={[0, 0.18, 0]} c="#C9C6BD" r={0.02} />
    <Box s={[0.5, 0.05, 0.35]} p={[0, 0.39, -0.03]} c="#AEABA2" r={0.01} />
    <Box s={[0.42, 0.02, 0.3]} p={[0, 0.25, 0.32]} c="#9A978E" r={0.005} />
    <Box s={[0.06, 0.02, 0.01]} p={[0.2, 0.33, 0.252]} m={glowMat(busy > 0.5 ? "#7BD88F" : "#4A8A5A", 1.4)} shadow={false} />
    {Array.from({ length: Math.min(sheets, 120) }, (_, i) => (
      <Box key={i} s={[0.21, 0.004, 0.29]} p={[Math.sin(i * 1.7) * 0.006, 0.265 + i * 0.0042, 0.33 + Math.cos(i * 2.3) * 0.006]} c="#F4F2EC" r={0.0015} shadow={i === sheets - 1} />
    ))}
    {feed > 0.01 ? <Box s={[0.21, 0.003, 0.29 * feed]} p={[0, 0.3, 0.2 + 0.145 * feed]} c="#F7F5EF" r={0.001} /> : null}
  </G>
);
/** Office envelope, flap open amount 0–1. */
export const Envelope: React.FC<GP & { flap?: number; label?: string }> = ({ flap = 0, label = "CONFIDENTIAL · COMPENSATION", ...g }) => (
  <G {...g}>
    <Box s={[0.24, 0.006, 0.12]} p={[0, 0.003, 0]} c="#D8C9A4" r={0.002} />
    <Panel tex={signTex(label, { bg: "#D8C9A4", fg: "#5A4A30", w: 1024, h: 512, size: 70, font: "type" })} tkey={`env|${label}`} w={0.22} h={0.11} position={[0, 0.0065, 0]} rotation={[-Math.PI / 2, 0, 0]} />
    <group position={[0, 0.006, -0.06]} rotation={[-flap * 2.6, 0, 0]}>
      <Box s={[0.24, 0.003, 0.07]} p={[0, 0.0015, 0.035]} c="#CDBE98" r={0.001} />
    </group>
  </G>
);
/** Rotating amber emergency beacon (ceiling). Sweeping cone of light as a translucent fan. */
export const Beacon: React.FC<GP & { t: number; on?: number }> = ({ t, on = 1, ...g }) => {
  const a = t * 5.2;
  return (
    <G {...g}>
      <mesh geometry={cyl(0.09, 0.11, 0.06, 14)} material={std("#3A3A3A", 0.5)} position={[0, 0.03, 0]} />
      <mesh geometry={cyl(0.075, 0.085, 0.15, 14)} material={std("#E89A3A", 0.2, 0, "#FFB04A", 1.2 + 1.4 * on * (0.5 + 0.5 * Math.sin(a)))} position={[0, -0.07, 0]} />
      <group rotation={[0, a, 0]} position={[0, -0.07, 0]}>
        <mesh material={glowMat("#FFB860", 0.35 * on)} position={[0.9, -0.5, 0]} rotation={[0, 0, 0.55]}>
          <coneGeometry args={[0.55, 2.0, 16, 1, true]} />
        </mesh>
      </group>
    </G>
  );
};
/** Desk nameplate. */
export const Nameplate: React.FC<GP & { name: string; title: string }> = ({ name, title, ...g }) => (
  <G {...g}>
    <Box s={[0.34, 0.075, 0.05]} p={[0, 0.04, 0]} rot={[-0.35, 0, 0]} c={PAL.woodDark} r={0.006} />
    <Panel tex={signTex(name, { bg: "#B89A5C", fg: "#2A2216", w: 1024, h: 220, size: 96, font: "serif", sub: title })} tkey={`name|${name}`} w={0.3} h={0.064} position={[0, 0.042, 0.027]} rotation={[-0.35, 0, 0]} rough={0.4} />
  </G>
);
/** Wire in/out tray with a paper stack of n sheets. */
export const Tray: React.FC<GP & { n?: number }> = ({ n = 10, ...g }) => (
  <G {...g}>
    <Box s={[0.27, 0.008, 0.34]} p={[0, 0.004, 0]} c="#5A5E62" r={0.003} />
    {[-1, 1].map((s) => <Box key={s} s={[0.006, 0.06, 0.34]} p={[s * 0.135, 0.03, 0]} c="#5A5E62" r={0.002} />)}
    {Array.from({ length: n }, (_, i) => <Box key={i} s={[0.21, 0.004, 0.29]} p={[Math.sin(i * 2.1) * 0.008, 0.01 + i * 0.0045, Math.cos(i * 1.3) * 0.008]} rot={[0, Math.sin(i) * 0.04, 0]} c={i % 4 === 0 ? "#E2D7BA" : "#F1EEE6"} r={0.0015} shadow={false} />)}
  </G>
);
/** Paper stack (pile of `n` sheets), cheaper than Tray. */
export const Stack: React.FC<GP & { n: number; w?: number; d?: number; mess?: number; c?: string }> = ({ n, w = 0.21, d = 0.29, mess = 0.5, c = "#F1EEE6", ...g }) => (
  <G {...g}>
    {n > 0 ? <Box s={[w, 0.0045 * n, d]} p={[0, 0.00225 * n, 0]} c={c} r={0.0015} /> : null}
    {Array.from({ length: Math.min(6, n) }, (_, i) => (
      <Box key={i} s={[w, 0.003, d]} p={[Math.sin(i * 3.1 + n) * 0.012 * mess, 0.0045 * n - i * 0.02 * 0, Math.cos(i * 1.7 + n) * 0.012 * mess]} rot={[0, Math.sin(i * 2.3 + n) * 0.12 * mess, 0]} c={i % 3 ? c : "#E6DFCC"} r={0.0015} shadow={false} />
    ))}
  </G>
);
/** Conveyor belt along local X, length L; `feed` = belt travel (m) for moving sheets. */
export const Conveyor: React.FC<GP & { L: number; feed: number; n?: number; stop?: number }> = ({ L, feed, n = 14, ...g }) => (
  <G {...g}>
    <Box s={[L, 0.08, 0.7]} p={[0, 0.82, 0]} c="#3E4448" r={0.01} />
    <Box s={[L, 0.02, 0.62]} p={[0, 0.87, 0]} c="#24282B" r={0.005} />
    {Array.from({ length: Math.ceil(L / 1.6) + 1 }, (_, i) => (
      <Box key={i} s={[0.08, 0.8, 0.7]} p={[-L / 2 + i * 1.6 * (L / (Math.ceil(L / 1.6) * 1.6)), 0.4, 0]} c="#4C5357" r={0.01} />
    ))}
    {Array.from({ length: n }, (_, i) => {
      const x = ((((i / n) * L + feed) % L) + L) % L - L / 2;
      return <Box key={i} s={[0.3, 0.006, 0.22]} p={[x, 0.885, Math.sin(i * 2.7) * 0.12]} rot={[0, Math.sin(i * 1.9) * 0.3, 0]} c={i % 5 === 0 ? "#E2D7BA" : "#F1EEE6"} r={0.002} shadow={false} />;
    })}
  </G>
);
/** Stamping press over a conveyor: frame + piston that cycles (`phase` 0–1). */
export const StampPress: React.FC<GP & { phase: number }> = ({ phase, ...g }) => {
  const down = phase < 0.25 ? Math.sin((phase / 0.25) * Math.PI) : 0;
  return (
    <G {...g}>
      {[-1, 1].map((s) => <Box key={s} s={[0.1, 2.0, 0.1]} p={[0, 1.0, s * 0.42]} c="#5E6A66" r={0.01} />)}
      <Box s={[0.5, 0.25, 1.0]} p={[0, 2.0, 0]} c="#65736A" r={0.02} />
      <Box s={[0.16, 0.6, 0.16]} p={[0, 1.5 - down * 0.48, 0]} c="#8A8F8C" r={0.01} />
      <Box s={[0.34, 0.08, 0.28]} p={[0, 1.18 - down * 0.48, 0]} c="#6A2E2C" r={0.01} />
      <Box s={[0.08, 0.04, 0.02]} p={[0.18, 2.0, 0.51]} m={glowMat(down > 0.3 ? "#FF9A6A" : "#9A5A4A", 1.5)} shadow={false} />
    </G>
  );
};
/** A street pigeon (blocky): body, head that pecks, tail. `peck` 0–1, `walk` phase. */
export const Pigeon: React.FC<GP & { peck?: number; step?: number }> = ({ peck = 0, step = 0, ...g }) => (
  <G {...g}>
    <Box s={[0.12, 0.11, 0.2]} p={[0, 0.11 + Math.abs(Math.sin(step)) * 0.01, 0]} c="#8A8E96" r={0.035} />
    <Box s={[0.1, 0.04, 0.12]} p={[0, 0.1, -0.13]} rot={[0.3, 0, 0]} c="#5E626A" r={0.01} />
    <group position={[0, 0.17, 0.09]} rotation={[0.6 * peck, 0, 0]}>
      <Box s={[0.07, 0.08, 0.07]} p={[0, 0.03, 0.03]} c="#6E7280" r={0.02} />
      <Box s={[0.075, 0.03, 0.05]} p={[0, -0.01, 0.02]} c="#6E8A7A" r={0.01} />
      <Box s={[0.02, 0.015, 0.04]} p={[0, 0.03, 0.075]} c="#C9B48A" r={0.004} />
      {[1, -1].map((s) => <Box key={s} s={[0.012, 0.012, 0.012]} p={[s * 0.036, 0.045, 0.05]} c="#E07A3A" shadow={false} />)}
    </group>
    {[1, -1].map((s) => <Box key={s} s={[0.012, 0.06, 0.012]} p={[s * 0.03, 0.03, 0.02 + s * Math.sin(step) * 0.02]} c="#C46A6A" r={0.003} />)}
  </G>
);
/** Labelled slip lying flat (paycheck parts etc.). */
export const Slip: React.FC<GP & { title: string; amount: string; w?: number; bg?: string; sub?: string }> = ({ title, amount, w = 0.3, bg, sub, ...g }) => (
  <G {...g}>
    <Sheet tex={slipTex(title, amount, { bg, sub })} tkey={`slip|${title}|${amount}`} w={w} h={w / 2} />
  </G>
);
/** The HIRED impression decal (flat, transparent), fades in with `k`. */
export const StampMark: React.FC<GP & { k: number; text?: string; w?: number }> = ({ k, text = "HIRED", w = 0.14, ...g }) =>
  k > 0.001 ? (
    <G {...g}>
      <Panel tex={stampInkTex(text)} tkey={`ink|${text}`} w={w} h={w * 0.41} rotation={[-Math.PI / 2, 0, 0]} transparent opacity={Math.min(1, k)} />
    </G>
  ) : null;
