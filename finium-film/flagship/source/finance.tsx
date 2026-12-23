import React from "react";
import { Glyph, Status, type GlyphKind } from "./kit";
import { F, P, shade } from "./theme";
import { clamp01, ease, hash, lerp, out, win } from "./timeline";

/**
 * The financial clutter that accumulates around Alex (scene 2), freezes (scene 3) and reorganises into
 * obligations, connected accounts and goal destinations. Nothing appears or vanishes by magic: every
 * object either becomes an organised card or merges into the card that now represents it.
 */
type Kind = "bill" | "statement" | "budget" | "sub" | "note" | "sticky";
type Group = "obl" | "acc" | "goal";
export type Item = { id: number; kind: Kind; title: string; sub: string; g: GlyphKind; t0: number; ang: number; rad: number; rot: number; group: Group; slot: number; primary: boolean };

const RAW: [Kind, string, string, GlyphKind, Group, number][] = [
  ["bill", "Electricity", "Due Friday", "bolt", "obl", 1],
  ["note", "Card payment due", "In 3 days", "card", "obl", 4],
  ["statement", "Checking", "Statement · March", "bank", "acc", 0],
  ["sub", "Streaming", "Renews tomorrow", "repeat", "obl", 5],
  ["bill", "Rent", "Due on the 1st", "home", "obl", 0],
  ["note", "Low balance alert", "Checking account", "bank", "acc", 0],
  ["budget", "Budget", "March plan", "doc", "goal", 0],
  ["bill", "Insurance", "Renewal notice", "shield", "obl", 2],
  ["sub", "Gym", "Renews in 2 days", "repeat", "obl", 5],
  ["statement", "Credit card", "Statement", "card", "acc", 2],
  ["note", "Phone bill ready", "Due on the 22nd", "phone", "obl", 3],
  ["sticky", "Save for trip?", "", "plane", "goal", 1],
  ["bill", "Phone", "Due on the 22nd", "phone", "obl", 3],
  ["note", "Savings transfer", "Missed last month", "bank", "acc", 1],
  ["statement", "Savings", "Statement", "bank", "acc", 1],
  ["sub", "Music", "Renews Monday", "repeat", "obl", 5],
  ["note", "Loan payment", "Due on the 25th", "doc", "acc", 3],
  ["budget", "Spreadsheet", "Expenses v3", "doc", "goal", 2],
  ["sticky", "Emergency fund!", "", "shield", "goal", 0],
  ["note", "Insurance renewal", "Review options", "shield", "obl", 2],
  ["bill", "Water", "Due in 5 days", "bolt", "obl", 1],
  ["statement", "Loan", "Balance summary", "doc", "acc", 3],
  ["note", "Rent reminder", "In 4 days", "home", "obl", 0],
  ["sticky", "New home deposit", "", "home", "goal", 2],
  ["sub", "Cloud storage", "Renews Friday", "repeat", "obl", 4],
  ["note", "Card payment", "Minimum due", "card", "obl", 4],
];
export const ITEMS: Item[] = (() => {
  const seen = new Set<string>();
  return RAW.map(([kind, title, sub, g, group, slot], i) => {
    const key = `${group}${slot}`;
    const primary = !seen.has(key);
    seen.add(key);
    // spawn 9.4 → 14.6 s, accelerating (more items later)
    const u = i / (RAW.length - 1);
    const t0 = 9.4 + 5.2 * Math.pow(u, 0.8);
    // place around Alex: golden-angle spiral over the upper half, avoiding his face
    const ang = -Math.PI * (0.02 + 0.96 * ((i * 0.618034) % 1));
    const rad = 0.55 + 0.45 * hash(i + 11);
    return { id: i, kind, title, sub, g, t0, ang, rad, rot: (hash(i + 3) - 0.5) * 18, group, slot, primary };
  });
})();

const SIZE: Record<Kind, [number, number]> = { bill: [150, 188], statement: [176, 214], budget: [214, 150], sub: [236, 70], note: [262, 70], sticky: [104, 104] };
export const ORG_SIZE: Record<Group, [number, number]> = { obl: [270, 58], acc: [200, 96], goal: [190, 64] };

/** Organised layout, per format. Returns world centre of a slot. */
export const orgSlot = (v: boolean, g: Group, i: number): [number, number] => {
  if (v) {
    if (g === "acc") return [-160 + (i % 2) * 220, -1090 + Math.floor(i / 2) * 116];
    if (g === "obl") return [-205, -800 + i * 70];
    return [290, -800 + i * 150];
  }
  if (g === "obl") return [-470, -700 + i * 62];
  if (g === "acc") return [-10 + (i % 2) * 220, -690 + Math.floor(i / 2) * 116];
  return [500, -690 + i * 110];
};
export const ORG_LABELS: Record<Group, string[]> = {
  obl: ["Rent", "Utilities", "Insurance", "Phone", "Card payment", "Subscriptions"],
  acc: ["Checking", "Savings", "Credit card", "Loan"],
  goal: ["Emergency fund", "Summer trip", "New home"],
};
const ORG_SUB: Record<Group, string[]> = {
  obl: ["1st", "14th", "20th", "22nd", "25th", "Reviewed"],
  acc: ["", "", "", ""],
  goal: ["", "", ""],
};
const ORG_GLYPH: Record<Group, GlyphKind[]> = {
  obl: ["home", "bolt", "shield", "phone", "card", "repeat"],
  acc: ["bank", "bank", "card", "doc"],
  goal: ["shield", "plane", "home"],
};

const Paper: React.FC<{ it: Item; w: number; h: number }> = ({ it, w, h }) => {
  const x = -w / 2, y = -h / 2;
  const tx = (s: string, yy: number, size: number, wgt = 600, col: string = P.charcoal) => (
    <text x={x + 16} y={yy} fontFamily={F.ui} fontSize={size} fontWeight={wgt} fill={col}>{s}</text>
  );
  switch (it.kind) {
    case "bill":
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} rx={4} fill={P.white} />
          <rect x={x} y={y} width={w} height={34} rx={4} fill={P.lavSoft} />
          <Glyph k={it.g} x={x + 22} y={y + 17} s={0.8} c={P.lavDeep} />
          <text x={x + 38} y={y + 23} fontFamily={F.ui} fontSize={15} fontWeight={700} fill={P.charcoal}>{it.title}</text>
          {[0, 1, 2, 3].map((r) => <rect key={r} x={x + 16} y={y + 52 + r * 20} width={w - 32 - (r % 2) * 30} height={6} rx={3} fill={P.stone} />)}
          <rect x={x + 12} y={y + h - 40} width={w - 24} height={28} rx={6} fill="#FBE9DD" />
          <text x={x + 22} y={y + h - 21} fontFamily={F.ui} fontSize={13} fontWeight={650} fill={P.warmDeep}>{it.sub}</text>
        </g>
      );
    case "statement":
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} rx={4} fill={P.white} />
          <Glyph k={it.g} x={x + 24} y={y + 24} s={0.9} c={P.slate} />
          {tx(it.title, y + 30, 15, 700)}
          {tx(it.sub, y + 50, 12, 500, P.slate)}
          {[0, 1, 2, 3, 4, 5].map((r) => (
            <g key={r}>
              <rect x={x + 16} y={y + 70 + r * 22} width={w * 0.45} height={5} rx={2.5} fill={P.stone} />
              <rect x={x + w - 56} y={y + 70 + r * 22} width={40} height={5} rx={2.5} fill={r % 3 === 1 ? P.lavLight : P.stone} />
            </g>
          ))}
        </g>
      );
    case "budget":
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} rx={4} fill={P.white} />
          {tx(it.title, y + 24, 14, 700)}
          {tx(it.sub, y + 40, 11, 500, P.slate)}
          {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3].map((c) => (
            <rect key={`${r}${c}`} x={x + 12 + c * ((w - 24) / 4)} y={y + 52 + r * 18} width={(w - 24) / 4 - 3} height={15} fill={(r + c) % 5 === 0 ? P.lavSoft : "#F3F1F6"} stroke={P.stone} strokeWidth={0.8} />
          )))}
        </g>
      );
    case "sub":
    case "note":
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} rx={18} fill={P.white} />
          <circle cx={x + 34} cy={0} r={20} fill={it.kind === "sub" ? "#FBE9DD" : P.lavSoft} />
          <Glyph k={it.g} x={x + 34} y={0} s={0.9} c={it.kind === "sub" ? P.warmDeep : P.lavDeep} />
          <text x={x + 64} y={-4} fontFamily={F.ui} fontSize={15} fontWeight={700} fill={P.charcoal}>{it.title}</text>
          <text x={x + 64} y={16} fontFamily={F.ui} fontSize={12.5} fontWeight={500} fill={P.slate}>{it.sub}</text>
          <circle cx={x + w - 18} cy={-h / 2 + 14} r={5} fill={P.warmDeep} />
        </g>
      );
    case "sticky":
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} rx={3} fill="#F4E7B3" />
          <rect x={x} y={y} width={w} height={14} fill="#EAD98F" />
          <text x={0} y={y + 52} textAnchor="middle" fontFamily='"Finium Serif", serif' fontStyle="italic" fontSize={19} fill={P.charcoal}>
            {it.title.split(" ").slice(0, 2).join(" ")}
          </text>
          <text x={0} y={y + 76} textAnchor="middle" fontFamily='"Finium Serif", serif' fontStyle="italic" fontSize={19} fill={P.charcoal}>
            {it.title.split(" ").slice(2).join(" ")}
          </text>
        </g>
      );
  }
};

const OrgCard: React.FC<{ g: Group; i: number; w: number; h: number; a: number; done?: number }> = ({ g, i, w, h, a, done = 0 }) => {
  const x = -w / 2, y = -h / 2;
  if (g === "obl")
    return (
      <g opacity={a}>
        <rect x={x} y={y} width={w} height={h} rx={14} fill={P.white} />
        <rect x={x} y={y + 10} width={5} height={h - 20} rx={2.5} fill={P.lav} />
        <circle cx={x + 34} cy={0} r={17} fill={P.lavSoft} />
        <Glyph k={ORG_GLYPH.obl[i]} x={x + 34} y={0} s={0.8} c={P.lavDeep} />
        <text x={x + 62} y={5} fontFamily={F.ui} fontSize={16} fontWeight={650} fill={P.charcoal}>{ORG_LABELS.obl[i]}</text>
        <text x={x + w - 18} y={5} textAnchor="end" fontFamily={F.ui} fontSize={13} fontWeight={600} fill={P.slate}>{ORG_SUB.obl[i]}</text>
        {done > 0 ? <circle cx={x + w - 74} cy={0} r={6} fill={P.lav} opacity={done} /> : null}
      </g>
    );
  if (g === "acc")
    return (
      <g opacity={a}>
        <rect x={x} y={y} width={w} height={h} rx={18} fill={P.white} />
        <rect x={x + 16} y={y + 16} width={34} height={34} rx={10} fill={i === 2 ? P.charcoal : P.lavSoft} />
        <Glyph k={ORG_GLYPH.acc[i]} x={x + 33} y={y + 33} s={0.85} c={i === 2 ? P.white : P.lavDeep} />
        <text x={x + 60} y={y + 38} fontFamily={F.ui} fontSize={16} fontWeight={650} fill={P.charcoal}>{ORG_LABELS.acc[i]}</text>
        <rect x={x + 16} y={y + 64} width={w - 32} height={8} rx={4} fill={P.lavSoft} />
        <rect x={x + 16} y={y + 64} width={(w - 32) * [0.62, 0.4, 0.25, 0.55][i]} height={8} rx={4} fill={P.lav} />
      </g>
    );
  return (
    <g opacity={a}>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={P.white} />
      <circle cx={x + h / 2} cy={0} r={h / 2 - 9} fill={P.lav} />
      <Glyph k={ORG_GLYPH.goal[i]} x={x + h / 2} y={0} s={0.85} c={P.white} />
      <text x={x + h + 4} y={5} fontFamily={F.ui} fontSize={15} fontWeight={650} fill={P.charcoal}>{ORG_LABELS.goal[i]}</text>
    </g>
  );
};

/**
 * Clutter field.
 * phase timings: spawn (item.t0), freeze at 15.2, reorganise 17.0–20.2 (staggered), organised after.
 * `cx,cy,rx,ry` define the ring of clutter around Alex.
 */
export const ClutterField: React.FC<{ t: number; v: boolean; cx: number; cy: number; rx: number; ry: number; faint?: number; organisedOnly?: boolean; tension?: number }> = ({ t, v, cx, cy, rx, ry, faint = 1, organisedOnly, tension = 1 }) => {
  const freeze = win(t, 15.0, 15.8);
  const bobT = Math.min(t, 15.0 + 0.6 * win(t, 15, 16)); // motion slows to a stop
  const elements: React.ReactNode[] = [];
  const reorgStart = 17.0;
  const items = organisedOnly ? ITEMS.filter((i) => i.primary) : ITEMS;
  for (const it of items) {
    const appear = organisedOnly ? 1 : out((t - it.t0) / 0.45);
    if (appear <= 0) continue;
    const [w0, h0] = SIZE[it.kind];
    const [w1, h1] = ORG_SIZE[it.group];
    // clutter position
    const px = cx + Math.cos(it.ang) * rx * it.rad;
    const py = cy + Math.sin(it.ang) * ry * it.rad * 1.05;
    // fly in from outside the ring
    const fx = cx + Math.cos(it.ang) * rx * 2.4, fy = cy + Math.sin(it.ang) * ry * 2.2 - 200;
    const ix = lerp(fx, px, appear), iy = lerp(fy, py, appear);
    const bob = (1 - freeze) * tension * (3 + 5 * hash(it.id)) * Math.sin(bobT * Math.PI * 4 + it.id);
    const drift = freeze * Math.sin(t * 0.8 + it.id) * 3;
    const k = organisedOnly ? 1 : ease((t - reorgStart - (it.id % 13) * 0.11) / 1.5);
    const [ox, oy] = orgSlot(v, it.group, it.slot);
    const x = lerp(ix, ox, k), y = lerp(iy + bob + drift, oy, k) - Math.sin(Math.PI * k) * 60;
    const rot = lerp(it.rot * (1 + 0.15 * (1 - freeze) * Math.sin(bobT * 6 + it.id)), 0, k);
    const sc = lerp(0.6 + 0.4 * appear, 1, k);
    const w = lerp(w0, w1, k), h = lerp(h0, h1, k);
    const op = (it.primary ? 1 : 1 - win(k, 0.75, 1)) * faint;
    if (op <= 0.01) continue;
    elements.push(
      <g key={it.id} transform={`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${sc.toFixed(3)})`} opacity={op}>
        <rect x={-w / 2 + 4} y={-h / 2 + 8} width={w} height={h} rx={10} fill={P.charcoal} opacity={0.12 * (1 - k * 0.5)} />
        {k < 0.98 ? <g opacity={1 - win(k, 0.35, 0.7)} transform={`scale(${w / w0},${h / h0})`}><Paper it={it} w={w0} h={h0} /></g> : null}
        {k > 0.35 ? <OrgCard g={it.group} i={it.slot} w={w} h={h} a={win(k, 0.4, 0.8)} done={organisedOnly ? 1 : win(t, 19.6 + it.slot * 0.15, 20.0 + it.slot * 0.15)} /> : null}
      </g>,
    );
  }
  // connectors + group labels after organising
  const c = organisedOnly ? 1 : win(t, 19.0, 20.0);
  const lbl = (g: Group, s: string) => {
    const [x, y] = orgSlot(v, g, 0);
    const [w, h] = ORG_SIZE[g];
    return <text x={x - w / 2 + (g === "acc" ? 0 : 4)} y={y - h / 2 - 16} fontFamily={F.ui} fontSize={14} fontWeight={700} letterSpacing={2.4} fill={P.slate} opacity={c * faint}>{s}</text>;
  };
  const acc = [0, 1, 2, 3].map((i) => orgSlot(v, "acc", i));
  const goals = [0, 1, 2].map((i) => orgSlot(v, "goal", i));
  return (
    <g>
      {c > 0 ? (
        <g opacity={c * faint}>
          {[[0, 1], [0, 2], [0, 3], [1, 3]].map(([a, b], i) => (
            <path key={i} d={`M ${acc[a][0]} ${acc[a][1]} L ${acc[b][0]} ${acc[b][1]}`} stroke={P.lav} strokeWidth={3} strokeDasharray="2 9" strokeLinecap="round" strokeDashoffset={-t * 30} />
          ))}
          <path d={`M ${goals[0][0] - 70} ${goals[0][1]} ${goals.map((g) => `L ${g[0] - 70} ${g[1]}`).join(" ")}`} stroke={P.lavLight} strokeWidth={3} strokeDasharray="2 10" strokeLinecap="round" fill="none" />
        </g>
      ) : null}
      {elements}
      {lbl("obl", "OBLIGATIONS")}
      {lbl("acc", "ACCOUNTS")}
      {lbl("goal", "GOALS")}
    </g>
  );
};
export { Status, clamp01, shade };
