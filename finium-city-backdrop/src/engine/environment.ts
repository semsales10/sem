/**
 * EnvironmentalMotion: street trees that sway, streetlights, the transit shelter, terrace umbrellas,
 * steam, birds crossing the edges of the sky, pigeons in the plaza and slow cloud shadows.
 * All periods divide the 60 s loop.
 */
import { GROUND } from "./architecture";
import { C, el, f1, mod, rng, setA, shade, smooth, wave, W } from "./util";

type Anim = (t: number) => void;

export const tree = (parent: SVGGElement, x: number, y: number, s: number, seed: number, anim: Anim[]) => {
  const r = rng(seed);
  const g = el("g", { transform: `translate(${x},${y}) scale(${s})` }, parent);
  el("ellipse", { cx: 26, cy: 2, rx: 62, ry: 9, fill: C.charcoal, opacity: 0.08 }, g);
  el("rect", { x: -16, y: -6, width: 32, height: 8, rx: 2, fill: "#BFB4A6" }, g); // tree grate
  el("path", { d: "M-5 0 L-4 -120 L-14 -150 M-4 -120 L4 -100 L5 0 Z M-2 -110 L16 -150", stroke: "#7A6656", "stroke-width": 7, fill: "#7A6656", "stroke-linecap": "round" }, g);
  const canopy = el("g", {}, g);
  const greens = [C.sage, C.sageDeep, "#B9C8AE", "#94AD8A"];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, rr = 34 + r() * 18;
    el("circle", { cx: Math.cos(a) * 46 + (r() - 0.5) * 10, cy: -190 + Math.sin(a) * 40, r: rr, fill: greens[Math.floor(r() * 4)] }, canopy);
  }
  el("circle", { cx: -10, cy: -200, r: 50, fill: "#B9C8AE" }, canopy);
  el("circle", { cx: 20, cy: -176, r: 44, fill: C.sageDeep, opacity: 0.6 }, canopy);
  el("circle", { cx: -24, cy: -222, r: 26, fill: "#CDD8C2" }, canopy); // sunlit top-left
  const ph = r();
  anim.push((t) => setA(canopy, "transform", `rotate(${f1(1.3 * wave(t, 6, ph) + 0.5 * wave(t, 2.5, ph * 3))} 0 -110)`));
};

const streetlight = (p: SVGGElement, x: number, y: number, s: number, face: 1 | -1) => {
  const g = el("g", { transform: `translate(${x},${y}) scale(${s * face},${s})` }, p);
  el("rect", { x: -4, y: -300, width: 8, height: 300, fill: "#5A5866" }, g);
  el("path", { d: "M0 -296 Q0 -320 40 -320 L64 -320", stroke: "#5A5866", "stroke-width": 7, fill: "none" }, g);
  el("path", { d: "M50 -324 L80 -324 L76 -306 L54 -306 Z", fill: "#46445A" }, g);
  el("rect", { x: -9, y: -8, width: 18, height: 8, fill: "#46445A" }, g);
};

const umbrella = (p: SVGGElement, x: number, y: number, s: number, col: string, anim: Anim[], seed: number) => {
  const g = el("g", { transform: `translate(${x},${y}) scale(${s})` }, p);
  el("rect", { x: -3, y: -210, width: 6, height: 210, fill: "#8C7A63" }, g);
  const top = el("g", {}, g);
  el("path", { d: "M-120 -196 Q0 -262 120 -196 Z", fill: col }, top);
  el("path", { d: "M-40 -196 Q0 -262 40 -196 Z", fill: shade(col, 1.12) }, top);
  const val = el("path", { d: "", fill: shade(col, 0.88) }, top);
  anim.push((t) => {
    let d = "M-120 -196";
    for (let i = 0; i < 6; i++) d += ` Q${-100 + i * 40} ${f1(-180 + 2 * wave(t, 3, seed + i * 0.11))} ${-80 + i * 40} -196`;
    setA(val, "d", d + "Z");
    setA(top, "transform", `rotate(${f1(0.6 * wave(t, 5, seed))} 0 -210)`);
  });
};

const table = (p: SVGGElement, x: number, y: number, s: number, cups: number) => {
  const g = el("g", { transform: `translate(${x},${y}) scale(${s})` }, p);
  el("ellipse", { cx: 0, cy: 2, rx: 70, ry: 10, fill: C.charcoal, opacity: 0.08 }, g);
  el("rect", { x: -4, y: -96, width: 8, height: 96, fill: "#5A5866" }, g);
  el("rect", { x: -30, y: -4, width: 60, height: 5, rx: 2, fill: "#5A5866" }, g);
  el("rect", { x: -62, y: -104, width: 124, height: 10, rx: 4, fill: C.stone }, g);
  for (let i = 0; i < cups; i++) { el("rect", { x: -36 + i * 50, y: -124, width: 18, height: 20, rx: 3, fill: C.white }, g); el("rect", { x: -42 + i * 50, y: -106, width: 30, height: 4, rx: 2, fill: C.white }, g); }
  return g;
};

/** Steam wisps rising from a point; returns nothing, registers its animation. */
export const steam = (p: SVGGElement, x: number, y: number, s: number, anim: Anim[], seed: number) => {
  const wisps = [0, 1, 2].map(() => el("path", { d: "", fill: "none", stroke: C.white, "stroke-width": 3 * s, "stroke-linecap": "round", opacity: 0 }, p));
  anim.push((t) => wisps.forEach((w, i) => {
    const u = mod(t / 2.4 + i / 3 + seed, 1), h = 34 * s * u;
    setA(w, "d", `M${f1(x + i * 5 * s)} ${f1(y - h)} q${f1(5 * s * wave(t, 1.2, i * 0.3))} ${f1(-8 * s)} 0 ${f1(-16 * s)}`);
    setA(w, "opacity", (0.75 * Math.sin(u * Math.PI)).toFixed(3));
  }));
};

export const buildEnvironment = (L: { envBack: SVGGElement; terrace: SVGGElement; envFront: SVGGElement; sky: SVGGElement; overlay: SVGGElement; pigeons: SVGGElement; frontBack: SVGGElement }, detail: "full" | "lite") => {
  const anim: Anim[] = [];
  // ---- back kerb: trees, lights, transit shelter
  [150, 466, 1430, 1890].forEach((x, i) => tree(L.envBack, x, GROUND.kerbBack - 2, 0.82, 10 + i, anim));
  [842, 1096].forEach((x, i) => tree(L.envBack, x, 694, 0.72, 30 + i, anim)); // plaza trees
  [380, 1030, 1700].forEach((x, i) => streetlight(L.envBack, x, GROUND.kerbBack - 1, 0.62, i % 2 ? -1 : 1));
  { // transit shelter (no signage text)
    const g = el("g", {}, L.envBack), x = 1486, y = GROUND.kerbBack - 4;
    el("rect", { x, y: y - 112, width: 150, height: 6, fill: "#5A5866" }, g);
    el("rect", { x: x - 4, y: y - 118, width: 158, height: 8, rx: 3, fill: "#6B6E7C" }, g);
    [x, x + 146].forEach((px) => el("rect", { x: px, y: y - 112, width: 4, height: 112, fill: "#5A5866" }, g));
    el("rect", { x: x + 4, y: y - 104, width: 142, height: 80, fill: C.glass, opacity: 0.35 }, g);
    el("rect", { x: x + 20, y: y - 36, width: 90, height: 6, rx: 2, fill: "#8C7A63" }, g); // bench
    el("rect", { x: x + 112, y: y - 96, width: 28, height: 52, rx: 3, fill: C.lavSoft, opacity: 0.9 }, g); // map panel, no text
    el("rect", { x: x + 116, y: y - 90, width: 20, height: 3, fill: C.lav, opacity: 0.5 }, g);
    // validator post
    el("rect", { x: 1470, y: y - 60, width: 8, height: 60, fill: "#5A5866" }, g);
    el("rect", { x: 1464, y: y - 74, width: 20, height: 18, rx: 4, fill: C.charcoal }, g);
    el("rect", { x: 1468, y: y - 70, width: 12, height: 6, rx: 2, fill: C.lavSoft }, g);
  }
  // ---- terraces: café (left of plaza) and restaurant (right of plaza)
  umbrella(L.terrace, 830, 706, 0.5, "#F3E3CF", anim, 0.2);
  table(L.terrace, 830, 708, 0.46, 2);
  umbrella(L.terrace, 1104, 706, 0.5, "#E8E2D6", anim, 0.6);
  table(L.terrace, 1104, 708, 0.46, 1);
  steam(L.terrace, 816, 650, 0.7, anim, 0.1);
  // ---- front sidewalk: framing trees, planters, bench, bike rack, lights
  tree(L.envFront, 40, 1092, 1.5, 51, anim);
  tree(L.envFront, 1880, 1092, 1.45, 52, anim);
  [700, 1360].forEach((x) => {
    const g = el("g", { transform: `translate(${x},1040)` }, L.envFront);
    el("rect", { x: -60, y: -40, width: 120, height: 40, rx: 4, fill: "#D8CDBA" }, g);
    el("rect", { x: -60, y: -44, width: 120, height: 8, rx: 3, fill: "#E8DCC6" }, g);
    const sh = el("g", {}, g);
    [-40, -14, 14, 40].forEach((cx, i) => el("circle", { cx, cy: -52, r: 22 - (i % 2) * 4, fill: i % 2 ? C.sage : C.sageDeep }, sh));
    anim.push((t) => setA(sh, "transform", `translate(${f1(1.2 * wave(t, 5, x / 1000))},0)`));
  });
  { const g = el("g", { transform: "translate(980,972)" }, L.frontBack); // bench (drawn behind the people layer on the front walk)
    el("rect", { x: -80, y: -44, width: 160, height: 8, rx: 3, fill: "#B8976E" }, g);
    el("rect", { x: -80, y: -76, width: 160, height: 8, rx: 3, fill: "#B8976E" }, g);
    [-70, 62].forEach((x) => el("rect", { x, y: -44, width: 8, height: 44, fill: "#5A5866" }, g)); }
  [1690, 1730, 1770].forEach((x) => el("path", { d: `M${x} 940 L${x} 910 Q${x + 18} 890 ${x + 36} 910 L${x + 36} 940`, stroke: "#6B6E7C", "stroke-width": 5, fill: "none" }, L.frontBack));
  [300, 1610].forEach((x, i) => streetlight(L.envFront, x, GROUND.kerbFront + 6, 0.8, i ? -1 : 1));

  // ---- birds along the upper edges (never through the headline zone)
  const birds = [0, 1, 2, 3].map(() => el("path", { d: "", fill: "none", stroke: C.slate, "stroke-width": 2.2, "stroke-linecap": "round", opacity: 0.6 }, L.sky));
  anim.push((t) => birds.forEach((b, i) => {
    const per = 30, u = mod(t / per + i * 0.07, 1), group = i < 2 ? 0 : 1;
    const x = group === 0 ? -60 + 520 * u + i * 26 : 1980 - 560 * mod(u + 0.5, 1) - i * 22;
    const y = (group === 0 ? 120 : 150) + i * 9 + 6 * wave(t, 5, i * 0.2);
    const f = 5 * wave(t, 0.45, i * 0.17);
    setA(b, "d", `M${f1(x - 8)} ${f1(y - f)} Q${f1(x - 3)} ${f1(y - 3)} ${f1(x)} ${f1(y)} Q${f1(x + 3)} ${f1(y - 3)} ${f1(x + 8)} ${f1(y - f)}`);
    setA(b, "opacity", (0.55 * Math.min(smooth(u / 0.05), 1)).toFixed(3));
  }));

  // ---- pigeons pecking in the plaza
  const pg = [0, 1, 2].map((i) => {
    const g = el("g", {}, L.pigeons);
    el("ellipse", { cx: 0, cy: -7, rx: 9, ry: 6, fill: "#9C98A6" }, g);
    const head = el("g", {}, g);
    el("circle", { cx: 8, cy: -14, r: 4, fill: "#7F7A8C" }, head);
    el("path", { d: "M11 -14 L15 -13 L11 -12 Z", fill: C.tan }, head);
    el("rect", { x: -2, y: -2, width: 1.6, height: 4, fill: C.terracotta }, g);
    return { g, head, i };
  });
  anim.push((t) => pg.forEach(({ g, head, i }) => {
    const x = 900 + i * 48 + 10 * wave(t, 20, i * 0.3), face = Math.cos(((t / 20) + i * 0.3) * Math.PI * 2) > 0 ? 1 : -1;
    setA(g, "transform", `translate(${f1(x)},${700 + i * 6}) scale(${face},1)`);
    const peck = Math.max(0, wave(t, 1.5, i * 0.37)) ** 4;
    setA(head, "transform", `rotate(${f1(peck * 55)} 6 -10)`);
  }));

  // ---- moving cloud shadows (very soft, very slow)
  if (detail === "full") {
    const defs = el("defs", {}, L.overlay);
    const rg = el("radialGradient", { id: "cloudShadow" }, defs);
    el("stop", { offset: 0, "stop-color": C.navy, "stop-opacity": 0.07 }, rg);
    el("stop", { offset: 1, "stop-color": C.navy, "stop-opacity": 0 }, rg);
    const clouds = [0, 1].map(() => el("ellipse", { rx: 520, ry: 220, fill: "url(#cloudShadow)" }, L.overlay));
    anim.push((t) => clouds.forEach((c, i) => { const u = mod(t / 60 + i * 0.5, 1); setA(c, "cx", f1(-600 + (W + 1200) * u)); setA(c, "cy", f1(760 + i * 140)); }));
  }
  return (t: number) => { for (const a of anim) a(t); };
};
