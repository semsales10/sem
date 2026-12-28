/**
 * DFAInterviewOffice: Martin's office. Room x −3.2…3.2, z −2.6…4.6, height 3.2.
 * Martin sits behind the desk at OFFICE.martin facing +Z; Alex sits in the low chair at OFFICE.alex facing −Z.
 * Also DFAAppointmentLetter, DFAUnfoldingDocument, DFABenefitsBrochure, DFACompensationStatement (3D).
 */
import React from "react";
import * as THREE from "three";
import { cyl, rbox } from "../three/engine/geometry";
import type { V3 } from "../three/engine/math";
import { Box, glowMat, Plant, std, WallClock } from "../three/assets/props";
import { Instanced } from "../three/engine/Instanced";
import { composeMatrix } from "../three/engine/math";
import {
  appointmentTex,
  brochureCoverTex,
  brochureInsideTex,
  calendarTex,
  compensationTex,
  DFAInstitutionalSeal,
  PAL,
  Panel,
  scheduleCoverTex,
  schedulePanelTex,
  Sheet,
  signTex,
} from "./identity";
import { BankerLamp, FilingCabinet, FilingCart, G, InkPad, Nameplate, Printer, RubberStamp, StampMark, Tray } from "./machinery";
import { CUE, M3_HEADINGS, M3_ITEMS, BEAT, clamp01, lerp, outBack, win } from "./timeline";

export const OFFICE = {
  W: 3.2,
  back: -2.6,
  front: 4.9,
  H: 3.2,
  deskTop: 0.825,
  deskZ: -0.7,
  deskFront: -0.275,
  martin: [0, 0, -1.5] as V3,
  alex: [0, 0, 0.95] as V3,
  letter: [0.05, 0.826, -0.55] as V3,
  stampHome: [0.62, 0.826, -0.52] as V3,
  docX: 0.78,
  calendar: [3.17, 1.65, 0.3] as V3,
  printer: [2.5, 0, -1.25] as V3,
};

const TILE = new THREE.BoxGeometry(0.495, 0.02, 0.495);
const TILE_M = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 });
const Floor: React.FC<{ x0: number; x1: number; z0: number; z1: number; a?: string; b?: string }> = ({ x0, x1, z0, z1, a = "#8E978B", b = "#B4B8AA" }) => {
  const nx = Math.round((x1 - x0) / 0.5);
  const nz = Math.round((z1 - z0) / 0.5);
  return (
    <>
      <Box s={[x1 - x0, 0.02, z1 - z0]} p={[(x0 + x1) / 2, -0.012, (z0 + z1) / 2]} c="#5E625A" r={0.002} />
      <Instanced
        geometry={TILE}
        material={TILE_M}
        count={nx * nz}
        colors
        castShadow={false}
        write={(i, set) => {
          const ix = i % nx;
          const iz = Math.floor(i / nx);
          set.matrix(composeMatrix([x0 + 0.25 + ix * 0.5, -0.01, z0 + 0.25 + iz * 0.5]));
          const worn = Math.sin(ix * 12.9898 + iz * 78.233) * 43758.5453;
          const w = (worn - Math.floor(worn)) * 0.08;
          set.color(new THREE.Color((ix + iz) % 2 ? a : b).multiplyScalar(1 - w));
        }}
      />
    </>
  );
};

/** Wall with optional rectangular openings, built from boxes. Runs along local X from 0 to L at z=0, thickness T. */
const Wall: React.FC<{ L: number; H: number; T?: number; c: string; holes?: { x0: number; x1: number; y0: number; y1: number }[]; position?: V3; rotationY?: number; wains?: string }> = ({ L, H, T = 0.12, c, holes = [], position = [0, 0, 0], rotationY = 0, wains }) => {
  const parts: [number, number, number, number][] = []; // x0,x1,y0,y1
  let x = 0;
  const sorted = [...holes].sort((a, b) => a.x0 - b.x0);
  for (const h of sorted) {
    if (h.x0 > x) parts.push([x, h.x0, 0, H]);
    parts.push([h.x0, h.x1, 0, h.y0]);
    parts.push([h.x0, h.x1, h.y1, H]);
    x = h.x1;
  }
  if (x < L) parts.push([x, L, 0, H]);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {parts.filter((p) => p[1] - p[0] > 0.001 && p[3] - p[2] > 0.001).map(([a, b, y0, y1], i) => (
        <mesh key={i} geometry={rbox(b - a, y1 - y0, T, 0.004, 1)} material={std(c, 0.92)} position={[(a + b) / 2, (y0 + y1) / 2, 0]} castShadow receiveShadow />
      ))}
      {wains
        ? parts
            .filter((p) => p[2] < 0.01 && p[1] - p[0] > 0.001)
            .map(([a, b, , y1], i) => {
              const wh = Math.min(1.0, y1);
              return (
                <group key={`w${i}`}>
                  <Box s={[b - a, wh, 0.03]} p={[(a + b) / 2, wh / 2, T / 2 + 0.015]} c={wains} r={0.004} />
                  <Box s={[b - a, 0.05, 0.05]} p={[(a + b) / 2, wh, T / 2 + 0.025]} c={PAL.woodDark} r={0.01} />
                  <Box s={[b - a, 0.1, 0.04]} p={[(a + b) / 2, 0.05, T / 2 + 0.02]} c="#3A2E24" r={0.004} />
                </group>
              );
            })
        : null}
    </group>
  );
};

const Blinds: React.FC<{ position: V3; w: number; h: number; tilt?: number }> = ({ position, w, h, tilt = 0.55 }) => {
  const n = Math.floor(h / 0.09);
  return (
    <group position={position}>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[0, -i * 0.09, 0]} rotation={[0, 0, tilt]}>
          <Box s={[0.07, 0.004, w]} c="#DCD7C9" r={0.001} />
        </group>
      ))}
      <Box s={[0.06, 0.05, w + 0.04]} p={[0, 0.04, 0]} c="#BDB7A8" r={0.01} />
      {[-0.3, 0.3].map((z) => <Box key={z} s={[0.004, h, 0.004]} p={[0.02, -h / 2, z * w]} c="#BDB7A8" shadow={false} />)}
    </group>
  );
};

/** Big wooden desk; top surface at OFFICE.deskTop. */
const BigDesk: React.FC = () => {
  const z = OFFICE.deskZ;
  return (
    <group>
      <Box s={[2.3, 0.05, 0.9]} p={[0, OFFICE.deskTop - 0.025, z]} c={PAL.wood} r={0.012} />
      <Box s={[1.5, 0.004, 0.62]} p={[-0.1, OFFICE.deskTop - 0.0015, z + 0.05]} c="#3E4A3C" r={0.001} />
      {[-0.86, 0.86].map((x) => (
        <group key={x}>
          <Box s={[0.52, 0.78, 0.82]} p={[x, 0.39, z]} c={PAL.woodDark} r={0.01} />
          {[0.18, 0.42, 0.64].map((y) => (
            <group key={y}>
              <Box s={[0.46, 0.2, 0.02]} p={[x, y, z - 0.42]} c={PAL.wood} r={0.006} />
              <Box s={[0.1, 0.02, 0.02]} p={[x, y, z - 0.44]} c={PAL.brass} r={0.004} />
            </group>
          ))}
        </group>
      ))}
      <Box s={[1.22, 0.56, 0.04]} p={[0, 0.5, z + 0.41]} c={PAL.woodDark} r={0.006} />
      <Box s={[1.18, 0.06, 0.06]} p={[0, 0.76, z + 0.42]} c={PAL.wood} r={0.008} />
    </group>
  );
};
const DirectorChair: React.FC<{ position: V3 }> = ({ position }) => (
  <G position={position}>
    <Box s={[0.62, 0.12, 0.58]} p={[0, 0.46, 0]} c="#5A3A30" r={0.04} />
    <Box s={[0.64, 0.95, 0.14]} p={[0, 0.98, -0.3]} c="#5A3A30" r={0.05} />
    {[-1, 1].map((s) => <Box key={s} s={[0.08, 0.08, 0.5]} p={[s * 0.34, 0.68, -0.02]} c="#4A2E26" r={0.03} />)}
    <mesh geometry={cyl(0.035, 0.035, 0.38, 8)} material={std("#2A2622", 0.4, 0.5)} position={[0, 0.2, 0]} />
    {Array.from({ length: 5 }, (_, i) => <Box key={i} s={[0.05, 0.04, 0.34]} p={[Math.sin((i / 5) * Math.PI * 2) * 0.17, 0.03, Math.cos((i / 5) * Math.PI * 2) * 0.17]} rot={[0, (i / 5) * Math.PI * 2, 0]} c="#2A2622" />)}
  </G>
);
/** The applicant's chair: comically low and small. Seat top 0.16 m. */
export const LowChair: React.FC<{ position: V3; rotationY?: number }> = ({ position, rotationY = 0 }) => (
  <G position={position} rotationY={rotationY}>
    <Box s={[0.4, 0.04, 0.36]} p={[0, 0.14, 0]} c="#6E7468" r={0.01} />
    <Box s={[0.38, 0.32, 0.04]} p={[0, 0.32, -0.18]} c="#6E7468" r={0.01} />
    {[[-0.17, -0.15], [0.17, -0.15], [-0.17, 0.15], [0.17, 0.15]].map(([x, z], i) => <Box key={i} s={[0.025, 0.13, 0.025]} p={[x, 0.065, z]} c="#3A3A36" r={0.006} />)}
  </G>
);

/** The office set. Pass time for clock and small animations; `calendarCircle` 0–1 draws the Sunday ring. */
export const DFAInterviewOffice: React.FC<{ t: number; calendarCircle?: number; printerSheets?: number; printerFeed?: number; cartX?: number | null; hideDeskLetter?: boolean; lampOn?: number }> = ({
  t,
  calendarCircle = 0,
  printerSheets = 6,
  printerFeed = 0,
  cartX = null,
  lampOn = 1,
}) => {
  const W = OFFICE.W;
  const B = OFFICE.back;
  const F = OFFICE.front;
  const H = OFFICE.H;
  const paperWall = "#DCD5C4";
  return (
    <group>
      <Floor x0={-W} x1={W} z0={B} z1={F} />
      {/* back wall (behind Martin) */}
      <Wall L={2 * W} H={H} c={paperWall} position={[-W, 0, B - 0.06]} wains={PAL.green} />
      {/* front wall (behind Alex) with a door */}
      <Wall L={2 * W} H={H} c={paperWall} position={[W, 0, F + 0.06]} rotationY={Math.PI} holes={[{ x0: W + 1.6, x1: W + 2.6, y0: 0, y1: 2.2 }]} wains={PAL.green} />
      <Box s={[1.0, 2.2, 0.05]} p={[-2.1, 1.1, F + 0.08]} c="#5A4634" r={0.01} />
      <Panel tex={signTex("FORMS IN · FORMS OUT", { bg: "#E9E3D3", fg: PAL.ink, w: 1024, h: 200, size: 70, font: "sans" })} tkey="forms-door" w={0.6} h={0.12} position={[-2.1, 1.75, F + 0.05]} rotation={[0, Math.PI, 0]} />
      {/* left wall with window + blinds */}
      <Wall L={F - B} H={H} c={paperWall} position={[-W - 0.06, 0, F]} rotationY={Math.PI / 2} holes={[{ x0: F - 0.7, x1: F + 1.7, y0: 0.95, y1: 2.65 }]} wains={PAL.green} />
      <Blinds position={[-W + 0.02, 2.6, -0.5]} w={2.4} h={1.65} tilt={0.65} />
      <Box s={[0.14, 0.06, 2.5]} p={[-W + 0.04, 0.93, -0.5]} c="#C9C2B0" r={0.01} />
      {/* right wall */}
      <Wall L={F - B} H={H} c={paperWall} position={[W + 0.06, 0, B]} rotationY={-Math.PI / 2} wains={PAL.green} />
      {/* ceiling + fluorescent fixtures */}
      <mesh geometry={rbox(2 * W, 0.08, F - B, 0.01, 1)} material={std("#CFCBBE", 0.95)} position={[0, H + 0.04, (B + F) / 2]} receiveShadow />
      {[-0.6, 2.4].map((z) => (
        <group key={z} position={[0, H - 0.04, z]}>
          <Box s={[1.4, 0.06, 0.42]} c="#BDB8AA" r={0.01} shadow={false} />
          {[-0.1, 0.1].map((dz) => <Box key={dz} s={[1.3, 0.03, 0.08]} p={[0, -0.035, dz]} m={glowMat(z < 0 ? "#EEF3EA" : "#D8DCD0", z < 0 ? 1.3 : 0.6)} shadow={false} />)}
        </group>
      ))}
      {/* back wall dressing */}
      <DFAInstitutionalSeal position={[0, 2.35, B + 0.04]} r={0.38} metal />
      <WallClock hours={9 + 2.0 / 60 + t / 3600} size={0.4} position={[-1.35, 2.4, B + 0.03]} />
      {[[1.25, 2.3, "CERTIFICATE OF TENURE", "M. WHITMORE · 26 YEARS"], [1.95, 2.3, "EMPLOYEE OF THE DECADE", "M. WHITMORE"], [1.6, 1.68, "IN RECOGNITION OF FORMS", "FILED IN TRIPLICATE"]].map(([x, y, a, b]) => (
        <group key={a as string} position={[x as number, y as number, B + 0.03]}>
          <Box s={[0.5, 0.38, 0.03]} c={PAL.woodDark} r={0.006} />
          <Panel tex={signTex(a as string, { bg: "#EEE8D8", fg: PAL.ink, w: 1024, h: 760, size: 64, font: "serif", sub: b as string, border: PAL.brass })} tkey={`cert|${a}`} w={0.44} h={0.32} position={[0, 0, 0.017]} />
        </group>
      ))}
      <FilingCabinet position={[-2.55, 0, B + 0.36]} labels={["A–F", "G–M", "N–S", "T–Z"]} />
      <FilingCabinet position={[-1.98, 0, B + 0.36]} labels={["PENDING", "PENDING", "PENDING", "PENDING"]} color="#737C73" />
      <FilingCabinet position={[2.55, 0, B + 0.36]} labels={["THIS YEAR", "LAST YEAR", "ARCHIVE", "MISC."]} color="#6E776F" />
      <Plant position={[2.0, 0, B + 0.4]} s={0.85} />
      {/* droop: a few sagging leaves over the pot */}
      {[0, 1, 2].map((i) => <Box key={i} s={[0.05, 0.02, 0.28]} p={[2.0 + (i - 1) * 0.1, 0.62, B + 0.55]} rot={[0.9, (i - 1) * 0.5, 0]} c="#7E8A5A" r={0.008} />)}
      {/* desk and chairs */}
      <BigDesk />
      <DirectorChair position={[0, 0, -1.6]} />
      <LowChair position={OFFICE.alex} rotationY={Math.PI} />
      <BankerLamp position={[-0.8, OFFICE.deskTop, -0.92]} rotationY={0.25} on={lampOn} />
      <Nameplate position={[-0.3, OFFICE.deskTop, -0.36]} name="MARTIN WHITMORE" title="DIRECTOR · HOUSEHOLD FINANCIAL OPERATIONS" />
      <InkPad position={[0.62, OFFICE.deskTop, -0.75]} />
      <Tray position={[0.82, OFFICE.deskTop, -0.98]} n={14} />
      <Tray position={[0.82, OFFICE.deskTop + 0.075, -0.98]} n={22} />
      <Box s={[0.18, 0.08, 0.12]} p={[-0.4, OFFICE.deskTop + 0.04, -1.0]} c="#2E3236" r={0.02} />
      <Box s={[0.2, 0.03, 0.06]} p={[-0.4, OFFICE.deskTop + 0.095, -1.0]} c="#22262A" r={0.015} />
      <mesh geometry={cyl(0.03, 0.028, 0.1, 10)} material={std(PAL.green, 0.6)} position={[0.35, OFFICE.deskTop + 0.05, -1.02]} />
      {[0, 1, 2].map((i) => <mesh key={i} geometry={cyl(0.004, 0.004, 0.15, 5)} material={std(["#22262A", PAL.burgundy, PAL.blueGray][i], 0.5)} position={[0.34 + i * 0.012, OFFICE.deskTop + 0.12, -1.02]} rotation={[0.1 * (i - 1), 0, 0.12 * (i - 1)]} />)}
      {/* right side: calendar, printer table, the cart */}
      <group position={OFFICE.calendar} rotation={[0, -Math.PI / 2, 0]}>
        <Panel tex={calendarTex()} tkey="calendar" w={0.62} h={0.72} />
        {calendarCircle > 0.001 ? <SundayRing k={calendarCircle} /> : null}
      </group>
      <Box s={[0.9, 0.72, 0.6]} p={[OFFICE.printer[0], 0.36, OFFICE.printer[2]]} c={PAL.woodDark} r={0.01} />
      <Printer position={[OFFICE.printer[0], 0.72, OFFICE.printer[2]]} rotationY={-Math.PI / 2} sheets={printerSheets} feed={printerFeed} busy={printerFeed > 0 ? 1 : 0} />
      {cartX !== null ? <FilingCart position={[cartX, 0, 1.75]} rotationY={0} wheel={cartX * 12} n={20} /> : null}
      <FilingCabinet position={[2.75, 0, 3.6]} rotationY={-Math.PI / 2} labels={["FORMS A", "FORMS B", "FORMS C"]} />
      <FilingCabinet position={[2.75, 0, 3.05]} rotationY={-Math.PI / 2} labels={["MORE FORMS", "MORE FORMS", "MORE FORMS"]} color="#737C73" />
      <FilingCabinet position={[-2.75, 0, 3.4]} rotationY={Math.PI / 2} labels={["RECEIPTS", "RECEIPTS", "RECEIPTS"]} />
    </group>
  );
};

/** Red marker ring drawn around the Sunday column of the wall calendar (k 0→1 draws it). */
const SundayRing: React.FC<{ k: number }> = ({ k }) => {
  const n = Math.max(2, Math.round(40 * k));
  const pts: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + (i / 40) * Math.PI * 2.15;
    pts.push([0.229 + Math.cos(a) * 0.055, -0.05 + Math.sin(a) * 0.3, 0.004]);
  }
  return (
    <group>
      {pts.slice(1).map((p, i) => {
        const q = pts[i];
        const dx = p[0] - q[0];
        const dy = p[1] - q[1];
        const len = Math.hypot(dx, dy);
        return <Box key={i} s={[len + 0.004, 0.009, 0.002]} p={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0.004]} rot={[0, 0, Math.atan2(dy, dx)]} c="#B0302C" r={0.001} shadow={false} />;
      })}
    </group>
  );
};

// ------------------------------------------------------------------ documents in 3D
/** DFAAppointmentLetter on the desk + the HIRED impression. */
export const DFAAppointmentLetter: React.FC<{ position?: V3; rotationY?: number; ink: number }> = ({ position = OFFICE.letter, rotationY = 0.04, ink }) => (
  <G position={position} rotationY={rotationY}>
    <Sheet tex={appointmentTex()} tkey="appointment" w={0.216} h={0.279} />
    <StampMark k={ink} position={[0.04, 0.0025, 0.035]} rotationY={0.12} w={0.12} />
  </G>
);

/** The stamp in Martin's hand coming down onto the letter. `y` is the stamp face height above the desk. */
export const StampInHand: React.FC<{ position: V3; y: number; squash?: number }> = ({ position, y, squash = 0 }) => (
  <group position={[position[0], position[1] + y, position[2]]}>
    <group scale={[1 + squash * 0.06, 1 - squash * 0.12, 1 + squash * 0.06]}>
      <RubberStamp />
    </group>
    {/* Martin's hand and charcoal sleeve reaching from across the desk */}
    <group position={[0, 0.14, 0]}>
      <Box s={[0.085, 0.07, 0.1]} p={[0, 0.02, -0.01]} c="#E3C3A6" r={0.025} />
      <Box s={[0.03, 0.03, 0.06]} p={[0.045, 0.0, 0.01]} c="#E3C3A6" r={0.01} />
      <group rotation={[0.55, 0, 0]}>
        <Box s={[0.1, 0.035, 0.11]} p={[0, 0.07, -0.05]} c="#ECE7DA" r={0.01} />
        <Box s={[0.12, 0.42, 0.13]} p={[0, 0.29, -0.06]} c="#3A3F45" r={0.02} />
      </group>
    </group>
  </group>
);

/**
 * DFAUnfoldingDocument: Schedule A tips off the desk (cover page stays caught on the desk edge) and the
 * folded stack flips forward panel by panel across the floor, revealing each heading as Martin says it.
 */
export const DOC_L = 0.7;
export const DOC_W = 0.55;
export const docZ = (k: number) => -0.2 + (k - 1) * DOC_L; // near edge of floor panel k (1..6)
export const flipStart = (k: number) => CUE.m3 + M3_ITEMS[k - 1] - 0.45;
export const DFAUnfoldingDocument: React.FC<{ t: number }> = ({ t }) => {
  const x = OFFICE.docX;
  const drop = BEAT.docDrop;
  const top = OFFICE.deskTop;
  // stack: on the desk → tips off → lands on panel 1 → flips forward onto each next panel
  let flips = 0;
  let cur = 0;
  for (let k = 1; k <= 6; k++) {
    const a = flipStart(k);
    if (t >= a + 0.4) flips = k;
    else if (t >= a) {
      cur = k;
      break;
    }
  }
  const thick = 0.05;
  let stack: React.ReactNode;
  if (t < drop) {
    const slide = win(t, CUE.m3 + 0.2, drop);
    stack = <Box s={[DOC_W, thick, DOC_L]} p={[x, top + thick / 2, lerp(-0.75, -0.5, slide)]} c="#E4DDCB" r={0.006} />;
  } else if (t < drop + 0.4) {
    const u = clamp01((t - drop) / 0.4);
    const z = lerp(-0.5, docZ(1) + DOC_L / 2, u);
    const y = lerp(top + thick / 2, thick / 2 + 0.006, u * u) + Math.sin(u * Math.PI) * 0.12;
    stack = <Box s={[DOC_W, thick, DOC_L]} p={[x, y, z]} rot={[-Math.PI * u, 0, 0]} c="#E4DDCB" r={0.006} />;
  } else {
    // stack lies over panel (flips + 1); while flipping k it rotates about the far edge of panel k
    const under = flips + 1;
    if (cur > 0) {
      const u = outBack((t - flipStart(cur)) / 0.4);
      const hinge = docZ(cur) + DOC_L;
      stack = (
        <group position={[x, 0.006 + thick / 2, hinge]} rotation={[-Math.PI + Math.PI * u, 0, 0]}>
          <Box s={[DOC_W, thick, DOC_L]} p={[0, 0, DOC_L / 2]} c="#E4DDCB" r={0.006} />
        </group>
      );
    } else {
      stack = <Box s={[DOC_W, thick, DOC_L]} p={[x, thick / 2 + 0.006, docZ(under) + DOC_L / 2]} c="#E4DDCB" r={0.006} />;
    }
  }
  // the cover: caught on the desk edge and hanging to the floor
  const cover = t >= drop + 0.1 ? outBack((t - drop - 0.1) / 0.35) : 0;
  return (
    <group>
      {stack}
      {cover > 0 ? (
        <group position={[x, top + 0.004, OFFICE.deskFront + 0.005]} rotation={[Math.PI - (Math.PI / 2) * cover, 0, 0]}>
          <Sheet tex={scheduleCoverTex()} tkey="sched-cover" w={DOC_W} h={0.8} position={[0, 0, 0.4]} />
        </group>
      ) : null}
      {M3_HEADINGS.map((h, i) => {
        const k = i + 1;
        // panel k becomes visible (uncovered) when the stack flips off it
        if (t < flipStart(k) + 0.12) return null;
        return <Sheet key={h} tex={schedulePanelTex(i, h)} tkey={`sched|${i}`} w={DOC_W} h={DOC_L} position={[x, 0.004, docZ(k) + DOC_L / 2]} rotation={[0, (i % 2 ? 1 : -1) * 0.012, 0]} />;
      })}
    </group>
  );
};

let THIRDS: THREE.Texture[] | null = null;
const brochureThirds = () => {
  if (!THIRDS) {
    const inside = brochureInsideTex();
    THIRDS = [0, 1, 2].map((i) => {
      const tx = inside.clone();
      tx.repeat.set(1 / 3, 1);
      tx.offset.set(i / 3, 0);
      tx.needsUpdate = true;
      return tx;
    });
  }
  return THIRDS;
};
/** DFABenefitsBrochure: tri-fold, `open` 0 (folded) → 1 (flat). Lies in local XZ, inside panels face up. */
export const DFABenefitsBrochure: React.FC<{ position?: V3; rotation?: V3; open: number; scale?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], open, scale = 1 }) => {
  const pw = 0.1;
  const ph = 0.21;
  const o = clamp01(open);
  const thirds = brochureThirds();
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* centre panel */}
      <Sheet tex={thirds[1]} tkey="broch-in-1" w={pw} h={ph} />
      {/* left panel hinged on the left edge of the centre */}
      <group position={[-pw / 2, 0.001, 0]} rotation={[0, 0, -Math.PI * (1 - o) * 0.98]}>
        <Sheet tex={thirds[0]} tkey="broch-in-0" w={pw} h={ph} position={[-pw / 2, 0, 0]} />
      </group>
      {/* right panel (cover on its back) hinged on the right edge */}
      <group position={[pw / 2, 0.002, 0]} rotation={[0, 0, Math.PI * (1 - o) * 0.99]}>
        <Sheet tex={thirds[2]} tkey="broch-in-2" w={pw} h={ph} position={[pw / 2, 0, 0]} />
        <Panel tex={brochureCoverTex()} tkey="broch-cover" w={pw} h={ph} position={[pw / 2, -0.0006, 0]} rotation={[Math.PI / 2, 0, Math.PI]} />
      </group>
    </group>
  );
};
/** DFACompensationStatement sheet (flat). */
export const DFACompensationStatement: React.FC<{ position?: V3; rotation?: V3 }> = ({ position = [0, 0, 0], rotation = [0, 0, 0] }) => (
  <Sheet tex={compensationTex()} tkey="comp" w={0.216} h={0.279} position={position} rotation={rotation} />
);
export { StampMark };
