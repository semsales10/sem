/**
 * DFA institutional identity: an ORIGINAL fictional emblem and stationery, drawn into canvas textures and
 * mapped onto 3D paper. Nothing here reproduces a real government seal, crest or agency mark.
 * Fonts are system fonts present in the render container (Bitstream Charter, Courier 10 Pitch, Inter).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { rbox } from "../three/engine/geometry";
import type { V3 } from "../three/engine/math";

export const PAL = {
  charcoal: "#20272E",
  blueGray: "#455E70",
  limestone: "#D3CFC2",
  paper: "#E8E3D8",
  porcelain: "#F8F7FB",
  green: "#65736A",
  burgundy: "#70434A",
  lav: "#9179CB",
  ink: "#2A2C33",
  stampRed: "#A2423F",
  brass: "#A88B57",
  wood: "#6E4E35",
  woodDark: "#4A3424",
};
const SERIF = '"Bitstream Charter", "DejaVu Serif", Georgia, serif';
const TYPE = '"Courier 10 Pitch", "FreeMono", "DejaVu Sans Mono", monospace';
const SANS = '"Inter", "DejaVu Sans", sans-serif';

type G = CanvasRenderingContext2D;
const TEX = new Map<string, THREE.CanvasTexture>();
/** Cached canvas texture. `draw` receives a context sized w×h. */
export const canvasTex = (key: string, w: number, h: number, draw: (g: G, w: number, h: number) => void) => {
  let t = TEX.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d")!;
    draw(g, w, h);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    TEX.set(key, t);
  }
  return t;
};

const fit = (g: G, text: string, maxW: number, size: number, family: string, weight = "700") => {
  let s = size;
  g.font = `${weight} ${s}px ${family}`;
  while (g.measureText(text).width > maxW && s > 8) {
    s -= 2;
    g.font = `${weight} ${s}px ${family}`;
  }
  return s;
};
const centered = (g: G, text: string, x: number, y: number, maxW: number, size: number, family = SERIF, weight = "700", color = PAL.ink, track = 0) => {
  if (track) (g as unknown as { letterSpacing: string }).letterSpacing = `${track}px`;
  fit(g, text, maxW, size, family, weight);
  g.fillStyle = color;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, x, y);
  if (track) (g as unknown as { letterSpacing: string }).letterSpacing = "0px";
};
const paperGrain = (g: G, w: number, h: number, base = PAL.paper, seed = 1, age = 1) => {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  let s = seed * 9301 + 49297;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 900 * age; i++) {
    g.fillStyle = `rgba(110,95,70,${0.02 + r() * 0.035})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
  // a soft edge-yellowing
  const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
  gr.addColorStop(0, "rgba(0,0,0,0)");
  gr.addColorStop(1, `rgba(150,120,70,${0.16 * age})`);
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
};
const rule = (g: G, x0: number, x1: number, y: number, c = PAL.ink, lw = 2) => {
  g.strokeStyle = c;
  g.lineWidth = lw;
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(x1, y);
  g.stroke();
};
const typed = (g: G, text: string, x: number, y: number, size = 26, color = "#33343A") => {
  g.font = `400 ${size}px ${TYPE}`;
  g.fillStyle = color;
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  g.fillText(text, x, y);
};
const label = (g: G, text: string, x: number, y: number, size = 18, color = "#5A5C63") => {
  g.font = `700 ${size}px ${SANS}`;
  g.fillStyle = color;
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  (g as unknown as { letterSpacing: string }).letterSpacing = "2px";
  g.fillText(text, x, y);
  (g as unknown as { letterSpacing: string }).letterSpacing = "0px";
};

// ------------------------------------------------------------------ the emblem (original)
/**
 * The DFA emblem: a ring of lettering, laurel, a three-drawer filing cabinet with two crossed pens,
 * and the motto ribbon "IN TRIPLICATE". Drawn at (cx, cy) with radius R.
 */
export const drawSeal = (g: G, cx: number, cy: number, R: number, ink = PAL.ink, fill?: string) => {
  g.save();
  g.translate(cx, cy);
  if (fill) {
    g.fillStyle = fill;
    g.beginPath();
    g.arc(0, 0, R, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineWidth = R * 0.035;
  g.beginPath();
  g.arc(0, 0, R * 0.97, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = R * 0.015;
  g.beginPath();
  g.arc(0, 0, R * 0.9, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(0, 0, R * 0.66, 0, Math.PI * 2);
  g.stroke();
  // ring lettering
  const ring = (text: string, start: number, end: number, rr: number, flip = false) => {
    g.font = `700 ${R * 0.12}px ${SERIF}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const n = text.length;
    for (let i = 0; i < n; i++) {
      const a = start + ((end - start) * (i + 0.5)) / n;
      g.save();
      g.rotate(a);
      g.translate(0, flip ? rr : -rr);
      if (flip) g.rotate(Math.PI);
      g.fillText(text[i], 0, 0);
      g.restore();
    }
  };
  ring("DEPARTMENT OF FINANCIAL", -1.78, 1.78, R * 0.78);
  ring("ADMINISTRATION", 1.02, -1.02, R * 0.78, true);
  // stars between texts
  for (const a of [-1.98, 1.98]) {
    g.save();
    g.rotate(a);
    g.translate(0, -R * 0.78);
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const rr = k % 2 ? R * 0.022 : R * 0.055;
      const aa = (k * Math.PI) / 5 - Math.PI / 2;
      g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr);
    }
    g.closePath();
    g.fill();
    g.restore();
  }
  // laurel
  for (const s of [1, -1]) {
    for (let k = 0; k < 7; k++) {
      const a = Math.PI / 2 + s * (0.35 + k * 0.27);
      const x = Math.cos(a) * R * 0.56;
      const y = Math.sin(a) * R * 0.56;
      g.save();
      g.translate(x, y);
      g.rotate(a + s * 0.9);
      g.beginPath();
      g.ellipse(0, 0, R * 0.06, R * 0.022, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }
  // crossed pens behind the cabinet
  g.lineWidth = R * 0.034;
  g.lineCap = "round";
  for (const sd of [1, -1]) {
    g.beginPath();
    g.moveTo(sd * R * 0.4, -R * 0.44);
    g.lineTo(-sd * R * 0.33, R * 0.26);
    g.stroke();
    // nib
    g.beginPath();
    g.moveTo(-sd * R * 0.33, R * 0.26);
    g.lineTo(-sd * R * 0.29, R * 0.2);
    g.lineTo(-sd * R * 0.37, R * 0.21);
    g.closePath();
    g.fill();
  }
  g.lineCap = "butt";
  // filing cabinet
  const cw = R * 0.36;
  const ch = R * 0.46;
  const cy0 = -ch / 2 - R * 0.06;
  g.fillStyle = fill ?? PAL.paper;
  g.fillRect(-cw / 2, cy0, cw, ch);
  g.fillStyle = ink;
  g.lineWidth = R * 0.03;
  g.strokeRect(-cw / 2, cy0, cw, ch);
  for (let k = 1; k < 3; k++) rule(g, -cw / 2, cw / 2, cy0 + (ch * k) / 3, ink, R * 0.02);
  for (let k = 0; k < 3; k++) g.fillRect(-R * 0.055, cy0 + (ch * (k + 0.5)) / 3 - R * 0.012, R * 0.11, R * 0.024);
  // motto ribbon
  g.fillStyle = fill ?? PAL.paper;
  g.fillRect(-R * 0.5, R * 0.3, R * 1.0, R * 0.17);
  g.strokeRect(-R * 0.5, R * 0.3, R * 1.0, R * 0.17);
  g.fillStyle = ink;
  g.font = `700 ${R * 0.1}px ${SERIF}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("IN TRIPLICATE", 0, R * 0.39);
  g.restore();
};
export const sealTex = (ink = PAL.ink, fill = PAL.paper) =>
  canvasTex(`seal|${ink}|${fill}`, 1024, 1024, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    drawSeal(g, w / 2, h / 2, w * 0.48, ink, fill);
  });

const letterhead = (g: G, w: number, y = 70, compact = false) => {
  drawSeal(g, w / 2, y + 62, 58, PAL.ink);
  centered(g, "DEPARTMENT OF FINANCIAL ADMINISTRATION", w / 2, y + 152, w - 160, compact ? 30 : 34, SERIF, "700", PAL.ink, 3);
  centered(g, "Bureau of Household Financial Operations · Form DFA-001-A", w / 2, y + 190, w - 200, 19, SANS, "500", "#5A5C63");
  rule(g, 80, w - 80, y + 214, PAL.ink, 3);
  rule(g, 80, w - 80, y + 221, PAL.ink, 1);
};
const footer = (g: G, w: number, h: number, text = "Fictional document · All amounts illustrative · An original satire by Finium") => {
  rule(g, 80, w - 80, h - 62, "#8A8780", 1);
  centered(g, text, w / 2, h - 40, w - 160, 16, SANS, "500", "#7A776F");
};
const box = (g: G, x: number, y: number, s: number, checked = false) => {
  g.strokeStyle = PAL.ink;
  g.lineWidth = 2;
  g.strokeRect(x, y, s, s);
  if (checked) {
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(x + 4, y + s * 0.55);
    g.lineTo(x + s * 0.4, y + s - 5);
    g.lineTo(x + s + 4, y - 6);
    g.stroke();
  }
};

// ------------------------------------------------------------------ documents
/** DFAAppointmentLetter: NOTICE OF APPOINTMENT. */
export const appointmentTex = () =>
  canvasTex("appointment", 1024, 1325, (g, w, h) => {
    paperGrain(g, w, h, PAL.paper, 3);
    letterhead(g, w);
    centered(g, "NOTICE OF APPOINTMENT", w / 2, 380, w - 200, 64, SERIF, "700", PAL.ink, 4);
    centered(g, "EMPLOYMENT STATUS: MANDATORY", w / 2, 450, w - 260, 34, SANS, "800", PAL.burgundy, 4);
    const rows: [string, string][] = [
      ["APPOINTEE", "Alex"],
      ["POSITION", "Household Financial Administrator"],
      ["DEPARTMENT", "Your household"],
      ["START DATE", "Already in effect"],
      ["REPORTS TO", "Yourself"],
      ["HOURS", "Whenever required"],
    ];
    rows.forEach(([k, v], i) => {
      const y = 560 + i * 82;
      label(g, k, 110, y);
      typed(g, v, 360, y + 2, 30);
      rule(g, 350, w - 110, y + 14, "#9A968C", 1.5);
    });
    typed(g, "The appointee is hereby informed that the", 110, 1080, 24);
    typed(g, "position has been accepted on their behalf.", 110, 1114, 24);
    // signature
    g.strokeStyle = "#2C3A5A";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(640, 1130);
    g.bezierCurveTo(680, 1080, 700, 1150, 740, 1110);
    g.bezierCurveTo(770, 1085, 790, 1140, 840, 1105);
    g.lineTo(900, 1112);
    g.stroke();
    rule(g, 620, 920, 1150, "#9A968C", 1.5);
    label(g, "M. WHITMORE, DIRECTOR", 640, 1176, 15);
    footer(g, w, h);
  });

/** The rubber-stamp impression (transparent texture). */
export const stampInkTex = (text = "HIRED") =>
  canvasTex(`ink|${text}`, 1024, 420, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = PAL.stampRed;
    g.fillStyle = PAL.stampRed;
    g.lineWidth = 22;
    g.strokeRect(30, 30, w - 60, h - 60);
    g.lineWidth = 6;
    g.strokeRect(62, 62, w - 124, h - 124);
    centered(g, text, w / 2, h / 2 + 8, w - 200, 230, SERIF, "700", PAL.stampRed, 26);
    // worn ink: knock holes out
    g.globalCompositeOperation = "destination-out";
    let s = 77;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.7})`;
      const x = r() * w;
      const y = r() * h;
      g.fillRect(x, y, 2 + r() * 7, 1 + r() * 4);
    }
    g.globalCompositeOperation = "source-over";
  });

/** One panel of the unfolding responsibilities document (DFAUnfoldingDocument). */
export const schedulePanelTex = (i: number, heading: string) =>
  canvasTex(`sched|${i}`, 768, 1024, (g, w, h) => {
    paperGrain(g, w, h, i % 2 ? "#E6E0D3" : PAL.paper, 10 + i);
    label(g, `SCHEDULE A · SECTION ${i + 1} OF 6`, 60, 70, 17);
    rule(g, 60, w - 60, 88, PAL.ink, 2);
    centered(g, heading, w / 2, 160, w - 110, 52, SERIF, "700", PAL.ink, 2);
    rule(g, 160, w - 160, 205, PAL.burgundy, 3);
    const duties: Record<string, string[]> = {
      "INCOME ALLOCATION": ["Divide each paycheck", "Assign every dollar a job", "Repeat monthly", "Recalculate when it changes"],
      "RECURRING EXPENSES": ["Rent, utilities, insurance", "Track due dates", "Avoid late fees", "Remember the annual ones"],
      "DEBT MANAGEMENT": ["Minimum payments", "Interest monitoring", "Payoff order", "Statement review"],
      SAVINGS: ["Set money aside", "Do not touch it", "Touch it anyway", "Start again"],
      SUBSCRIPTIONS: ["Identify all subscriptions", "Find the forgotten ones", "Cancel the unused", "Remember free trials"],
      "FINANCIAL EMERGENCIES": ["Car repairs", "Medical bills", "Appliance failures", "Everything else, suddenly"],
    };
    (duties[heading] ?? []).forEach((d, k) => {
      const y = 300 + k * 120;
      box(g, 80, y - 34, 40, k < 1);
      typed(g, d, 150, y, 30);
      rule(g, 150, w - 70, y + 18, "#AAA597", 1);
    });
    label(g, "FREQUENCY:  CONTINUOUS", 80, 860, 18, PAL.burgundy);
    label(g, "OVERTIME:   NOT APPLICABLE", 80, 896, 18, PAL.burgundy);
    centered(g, "Fictional document · Illustrative only", w / 2, h - 40, w - 120, 15, SANS, "500", "#7A776F");
  });
export const scheduleCoverTex = () =>
  canvasTex("sched-cover", 768, 1024, (g, w, h) => {
    paperGrain(g, w, h, PAL.paper, 2);
    drawSeal(g, w / 2, 210, 120, PAL.ink);
    centered(g, "SCHEDULE A", w / 2, 410, w - 120, 70, SERIF, "700", PAL.ink, 6);
    centered(g, "DUTIES AND RESPONSIBILITIES", w / 2, 480, w - 120, 34, SANS, "800", PAL.ink, 3);
    centered(g, "OF THE HOUSEHOLD FINANCIAL ADMINISTRATOR", w / 2, 525, w - 120, 22, SANS, "600", "#5A5C63", 2);
    rule(g, 120, w - 120, 570, PAL.ink, 2);
    typed(g, "Pages: 6 (continued indefinitely)", 120, 650, 26);
    typed(g, "Review cycle: every month", 120, 700, 26);
    footer(g, w, h, "Fictional document · Illustrative only");
  });

/** DFACompensationStatement: ANNUAL COMPENSATION $0.00. */
export const compensationTex = () =>
  canvasTex("comp", 1024, 1325, (g, w, h) => {
    paperGrain(g, w, h, "#ECE8DE", 5);
    letterhead(g, w);
    centered(g, "STATEMENT OF ANNUAL COMPENSATION", w / 2, 370, w - 180, 46, SERIF, "700", PAL.ink, 3);
    const rows: [string, string][] = [
      ["BASE SALARY", "$0.00"],
      ["OVERTIME", "$0.00"],
      ["PERFORMANCE BONUS", "$0.00"],
      ["SUNDAY EVENING PREMIUM", "$0.00"],
    ];
    rows.forEach(([k, v], i) => {
      const y = 480 + i * 74;
      label(g, k, 120, y, 20);
      g.font = `400 32px ${TYPE}`;
      g.textAlign = "right";
      g.fillStyle = "#33343A";
      g.fillText(v, w - 120, y + 2);
      rule(g, 120, w - 120, y + 18, "#AAA597", 1);
    });
    g.fillStyle = "rgba(32,39,46,0.06)";
    g.fillRect(100, 830, w - 200, 190);
    g.strokeStyle = PAL.ink;
    g.lineWidth = 3;
    g.strokeRect(100, 830, w - 200, 190);
    centered(g, "ANNUAL COMPENSATION", w / 2, 880, w - 260, 30, SANS, "800", "#4A4C53", 5);
    centered(g, "$0.00", w / 2, 960, w - 260, 104, SERIF, "700", PAL.ink, 4);
    typed(g, "Payable: never. Frequency: monthly.", 120, 1100, 24);
    footer(g, w, h);
  });

/** DFABenefitsBrochure: cover + three inside panels in one texture (tri-fold, 3 × 512 × 900). */
export const brochureCoverTex = () =>
  canvasTex("broch-cover", 512, 900, (g, w, h) => {
    g.fillStyle = PAL.green;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,255,255,0.06)";
    for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2);
    drawSeal(g, w / 2, 240, 120, PAL.paper);
    centered(g, "YOUR", w / 2, 460, w - 80, 46, SERIF, "700", PAL.paper, 8);
    centered(g, "EMPLOYMENT", w / 2, 520, w - 60, 56, SERIF, "700", PAL.paper, 4);
    centered(g, "BENEFITS", w / 2, 585, w - 80, 56, SERIF, "700", PAL.paper, 6);
    rule(g, 140, w - 140, 640, PAL.paper, 2);
    centered(g, "A guide for the appointee", w / 2, 680, w - 80, 22, SANS, "500", "#DCD7C9");
    centered(g, "Fictional · Illustrative", w / 2, h - 40, w - 80, 15, SANS, "500", "#C9C4B6");
  });
export const brochureInsideTex = () =>
  canvasTex("broch-in", 1536, 900, (g, w, h) => {
    paperGrain(g, w, h, PAL.paper, 8, 0.6);
    const items: [string, string, string][] = [
      ["MORE", "RESPONSIBILITIES", "Added automatically, as life happens."],
      ["ADDITIONAL", "PAPERWORK", "Statements, renewals, forms, receipts."],
      ["THE OCCASIONAL", "SUNDAY EVENING", "Reserved for reviewing the month."],
    ];
    items.forEach(([a, b, c], i) => {
      const x = 256 + i * 512;
      g.fillStyle = PAL.green;
      g.beginPath();
      g.arc(x, 190, 70, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = PAL.paper;
      g.lineWidth = 8;
      // simple icons: plus / page / moon
      if (i === 0) {
        rule(g, x - 32, x + 32, 190, PAL.paper, 12);
        g.beginPath();
        g.moveTo(x, 158);
        g.lineTo(x, 222);
        g.lineWidth = 12;
        g.stroke();
      } else if (i === 1) {
        g.lineWidth = 6;
        g.strokeRect(x - 26, 156, 52, 68);
        for (let k = 0; k < 3; k++) rule(g, x - 16, x + 16, 176 + k * 14, PAL.paper, 4);
      } else {
        g.fillStyle = PAL.paper;
        g.beginPath();
        g.arc(x, 190, 34, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = PAL.green;
        g.beginPath();
        g.arc(x + 16, 178, 30, 0, Math.PI * 2);
        g.fill();
      }
      centered(g, a, x, 330, 440, 36, SERIF, "700", PAL.ink, 3);
      centered(g, b, x, 384, 460, 44, SERIF, "700", PAL.ink, 2);
      rule(g, x - 120, x + 120, 420, PAL.burgundy, 3);
      g.font = `400 24px ${TYPE}`;
      g.fillStyle = "#3A3B40";
      g.textAlign = "center";
      g.fillText(c, x, 480);
      if (i > 0) {
        g.strokeStyle = "rgba(90,80,60,0.25)";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(i * 512, 20);
        g.lineTo(i * 512, h - 20);
        g.stroke();
      }
    });
    centered(g, "Benefits are subject to change without notice. Fictional · Illustrative.", w / 2, h - 50, w - 200, 18, SANS, "500", "#7A776F");
  });

/** Generic card/sign: text centered on a background (signage, labels, folders). */
export const signTex = (text: string, opts: { bg?: string; fg?: string; w?: number; h?: number; size?: number; font?: "serif" | "sans" | "type"; sub?: string; border?: string; track?: number } = {}) => {
  const { bg = PAL.paper, fg = PAL.ink, w = 1024, h = 256, size = 120, font = "sans", sub, border, track = 4 } = opts;
  return canvasTex(`sign|${text}|${bg}|${fg}|${w}|${h}|${size}|${font}|${sub}|${border}|${track}`, w, h, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    if (border) {
      g.strokeStyle = border;
      g.lineWidth = Math.max(4, h * 0.04);
      g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12);
    }
    const fam = font === "serif" ? SERIF : font === "type" ? TYPE : SANS;
    centered(g, text, w / 2, sub ? h * 0.42 : h / 2, w * 0.88, size, fam, font === "type" ? "400" : "700", fg, track);
    if (sub) centered(g, sub, w / 2, h * 0.75, w * 0.86, size * 0.38, SANS, "600", fg, 2);
  });
};

/** Engraved frieze lettering on limestone (bump by drawing light + shadow offsets). */
export const friezeTex = () =>
  canvasTex("frieze", 2048, 256, (g, w, h) => {
    g.fillStyle = PAL.limestone;
    g.fillRect(0, 0, w, h);
    let s = 5;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 3000; i++) {
      g.fillStyle = `rgba(80,80,70,${0.03 + r() * 0.05})`;
      g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
    }
    // grime streaks running down from the top edge
    for (let i = 0; i < 40; i++) {
      const x = r() * w;
      const len = 40 + r() * 200;
      const gr = g.createLinearGradient(0, 0, 0, len);
      gr.addColorStop(0, `rgba(70,74,62,${0.15 + r() * 0.2})`);
      gr.addColorStop(1, "rgba(70,74,62,0)");
      g.fillStyle = gr;
      g.fillRect(x, 0, 6 + r() * 20, len);
    }
    const txt = "DEPARTMENT OF FINANCIAL ADMINISTRATION";
    (g as unknown as { letterSpacing: string }).letterSpacing = "14px";
    fit(g, txt, w * 0.9, 132, SERIF, "700");
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "rgba(255,255,250,0.55)";
    g.fillText(txt, w / 2 + 3, h / 2 + 4);
    g.fillStyle = "#5E5C55";
    g.fillText(txt, w / 2, h / 2);
    (g as unknown as { letterSpacing: string }).letterSpacing = "0px";
  });

/** Month calendar with Sunday circled (DFA office wall). */
export const calendarTex = () =>
  canvasTex("calendar", 768, 900, (g, w, h) => {
    g.fillStyle = "#F2EEE4";
    g.fillRect(0, 0, w, h);
    g.fillStyle = PAL.blueGray;
    g.fillRect(0, 0, w, 150);
    centered(g, "THIS MONTH", w / 2, 78, w - 80, 64, SERIF, "700", "#F2EEE4", 8);
    const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
    const cw = (w - 40) / 7;
    days.forEach((d, i) => centered(g, d, 20 + cw * (i + 0.5), 190, cw - 6, 22, SANS, "800", i === 6 ? PAL.burgundy : "#4A4C53", 1));
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 7; c++) {
        const n = r * 7 + c + 1;
        const x = 20 + c * cw;
        const y = 220 + r * 128;
        g.strokeStyle = "#BDB7A8";
        g.lineWidth = 2;
        g.strokeRect(x, y, cw, 128);
        if (n <= 31) {
          g.font = `600 30px ${SANS}`;
          g.fillStyle = c === 6 ? PAL.burgundy : "#3A3B40";
          g.textAlign = "left";
          g.fillText(String(n), x + 10, y + 38);
        }
      }
  });

/** A short labelled slip (paycheck parts, folders, invoices). */
export const slipTex = (title: string, amount: string, opts: { bg?: string; fg?: string; sub?: string } = {}) =>
  canvasTex(`slip|${title}|${amount}|${opts.bg}|${opts.sub}`, 768, 384, (g, w, h) => {
    paperGrain(g, w, h, opts.bg ?? PAL.paper, title.length, 0.5);
    label(g, title, 40, 70, 30, opts.fg ?? "#4A4C53");
    rule(g, 40, w - 40, 92, opts.fg ?? PAL.ink, 2);
    centered(g, amount, w / 2, 210, w - 80, 110, SERIF, "700", opts.fg ?? PAL.ink, 3);
    if (opts.sub) centered(g, opts.sub, w / 2, 320, w - 80, 24, SANS, "600", opts.fg ?? "#5A5C63", 2);
  });

/** Paycheck stub ($1,800.00, illustrative). */
export const paycheckTex = () =>
  canvasTex("paycheck", 1024, 440, (g, w, h) => {
    paperGrain(g, w, h, "#E3EADF", 4, 0.5);
    g.strokeStyle = PAL.green;
    g.lineWidth = 6;
    g.strokeRect(16, 16, w - 32, h - 32);
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = "rgba(101,115,106,0.12)";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(w * 0.75, h * 0.55, 30 + i * 12, 0, Math.PI * 2);
      g.stroke();
    }
    label(g, "PAY TO THE ORDER OF", 50, 90, 22);
    typed(g, "Alex", 360, 92, 34);
    rule(g, 350, w - 60, 104, "#7A8A80", 2);
    label(g, "NET PAY (ILLUSTRATIVE)", 50, 190, 22);
    g.font = `700 120px ${SERIF}`;
    g.fillStyle = PAL.ink;
    g.textAlign = "left";
    g.fillText("$1,800.00", 50, 320);
    label(g, "MONTHLY PAYCHECK · FICTIONAL", 50, 390, 18, "#6A6C63");
  });

/** Kitchen-table bills (generic, illustrative). */
export const billTex = (title: string, amount: string, seed: number) =>
  canvasTex(`bill|${title}`, 512, 680, (g, w, h) => {
    paperGrain(g, w, h, "#F1EEE7", seed, 0.4);
    g.fillStyle = seed % 2 ? PAL.blueGray : PAL.green;
    g.fillRect(0, 0, w, 90);
    centered(g, title, w / 2, 46, w - 60, 38, SANS, "800", "#F4F1EA", 3);
    for (let k = 0; k < 6; k++) rule(g, 40, w - 40, 160 + k * 48, "#C7C1B3", 2);
    label(g, "AMOUNT DUE", 40, 500, 20);
    centered(g, amount, w / 2, 570, w - 60, 72, SERIF, "700", PAL.ink, 2);
    centered(g, "Illustrative", w / 2, h - 30, w - 60, 16, SANS, "500", "#8A877F");
  });

// ------------------------------------------------------------------ 3D paper objects
const MATS = new Map<string, THREE.Material>();
export const texMat = (tex: THREE.Texture, key: string, opts: { transparent?: boolean; rough?: number; emissive?: number } = {}) => {
  const k = `${key}|${opts.transparent}|${opts.rough}|${opts.emissive}`;
  let m = MATS.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: opts.rough ?? 0.9,
      transparent: !!opts.transparent,
      depthWrite: !opts.transparent,
      polygonOffset: !!opts.transparent,
      polygonOffsetFactor: -2,
      emissive: opts.emissive ? "#ffffff" : "#000000",
      emissiveMap: opts.emissive ? tex : null,
      emissiveIntensity: opts.emissive ?? 0,
    });
    MATS.set(k, m);
  }
  return m;
};
const EDGE = new THREE.MeshStandardMaterial({ color: "#DCD6C8", roughness: 0.95 });
const PLANE = new THREE.PlaneGeometry(1, 1);

/** A sheet of paper lying in its local XZ plane (face up, +Y). Size in metres. */
export const Sheet: React.FC<{ tex: THREE.Texture; tkey: string; w: number; h: number; position?: V3; rotation?: V3; back?: string; thick?: number; emissive?: number }> = ({
  tex,
  tkey,
  w,
  h,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  back = "#DCD6C8",
  thick = 0.0016,
  emissive,
}) => {
  const backM = useMemo(() => (back === "#DCD6C8" ? EDGE : new THREE.MeshStandardMaterial({ color: back, roughness: 0.95 })), [back]);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={rbox(w, thick, h, thick * 0.4, 1)} material={backM} castShadow receiveShadow />
      <mesh geometry={PLANE} material={texMat(tex, tkey, { emissive })} position={[0, thick / 2 + 0.0004, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[w, h, 1]} receiveShadow />
    </group>
  );
};
/** A flat printed panel in its local XY plane (signs, frames, posters). */
export const Panel: React.FC<{ tex: THREE.Texture; tkey: string; w: number; h: number; position?: V3; rotation?: V3; transparent?: boolean; emissive?: number; rough?: number; opacity?: number }> = ({
  tex,
  tkey,
  w,
  h,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  transparent,
  emissive,
  rough,
  opacity = 1,
}) => {
  const m = texMat(tex, tkey, { transparent: transparent || opacity < 1, emissive, rough }) as THREE.MeshStandardMaterial;
  if (opacity < 1) m.opacity = opacity;
  return <mesh geometry={PLANE} material={m} position={position} rotation={rotation} scale={[w, h, 1]} receiveShadow />;
};

/** DFAInstitutionalSeal: a raised bronze/plaster medallion with the printed emblem. */
export const DFAInstitutionalSeal: React.FC<{ position?: V3; rotation?: V3; r?: number; metal?: boolean }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], r = 0.5, metal = false }) => {
  const rim = useMemo(() => new THREE.MeshStandardMaterial({ color: metal ? "#8C7448" : "#C9C3B3", roughness: metal ? 0.45 : 0.85, metalness: metal ? 0.6 : 0 }), [metal]);
  const tex = metal ? sealTex("#3E3220", "#A88B57") : sealTex("#57564F", "#CFC9BA");
  return (
    <group position={position} rotation={rotation}>
      <mesh material={rim} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[r * 1.05, r * 1.08, 0.06, 48]} />
      </mesh>
      <mesh position={[0, 0, 0.031]} material={texMat(tex, `seal|${metal}`, { rough: metal ? 0.5 : 0.9 })} scale={[r * 2, r * 2, 1]}>
        <circleGeometry args={[0.5, 64]} />
      </mesh>
    </group>
  );
};
