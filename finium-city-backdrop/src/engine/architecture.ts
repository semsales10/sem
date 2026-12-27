/**
 * CityArchitecture + BuildingFacade. A fixed, slightly elevated three-quarter street: façades face the camera,
 * side faces and roof planes recede toward a vanishing point, so the city reads as volumes, not a flat skyline.
 * Everything here is built once; the only per-frame work is the window/door/reflection updaters it returns.
 */
import { C, el, f1, hash, mix, mod, rng, setA, shade, smooth, wave, W } from "./util";

export const GROUND = { base: 712, kerbBack: 748, roadTop: 748, roadBot: 884, kerbFront: 884 };
export const VP: [number, number] = [960, 330];
const DEPTH = 0.07; // how far side faces recede toward VP

export type Slot = { id: string; x: number; y: number; w: number; h: number; g: SVGGElement }; // interior stage behind glass
export type Door = { id: string; x: number; y: number; w: number; h: number; panel: SVGElement };
export type Building = { id: string; x: number; w: number; top: number; slots: Slot[]; doors: Door[] };
export type Arch = { buildings: Record<string, Building>; update: (t: number) => void; doorOpen: (id: string, t: number) => void; anchors: Record<string, [number, number]> };

const recede = (p: [number, number], k = DEPTH): [number, number] => [p[0] + (VP[0] - p[0]) * k, p[1] + (VP[1] - p[1]) * k];
const poly = (pts: [number, number][]) => pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join(" ");

// ---------------------------------------------------------------- shared façade pieces
type Ctx = { root: SVGGElement; interiors: SVGGElement; glass: SVGGElement; anim: ((t: number) => void)[]; doors: Door[]; slots: Slot[]; lit: { e: SVGElement; ph: number }[] };

const volume = (c: Ctx, x: number, w: number, top: number, base: number, wall: string, roof = shade(wall, 0.9)) => {
  const side = x + w / 2 < VP[0] ? "right" : "left";
  const ex = side === "right" ? x + w : x;
  const a: [number, number] = [ex, top], b: [number, number] = [ex, base];
  el("polygon", { points: poly([a, b, recede(b), recede(a)]), fill: shade(wall, 0.8) }, c.root);
  if (top > VP[1] - 10) {
    const l: [number, number] = [x, top], r: [number, number] = [x + w, top];
    el("polygon", { points: poly([l, r, recede(r), recede(l)]), fill: roof }, c.root);
  }
  el("rect", { x, y: top, width: w, height: base - top, fill: wall }, c.root);
  // soft vertical light falloff (sun from upper left)
  el("rect", { x, y: top, width: w, height: base - top, fill: "url(#facadeLight)" }, c.root);
};

const cornice = (c: Ctx, x: number, w: number, y: number, col: string, h = 10) => {
  el("rect", { x: x - 6, y, width: w + 12, height: h, fill: col }, c.root);
  el("rect", { x: x - 6, y: y + h, width: w + 12, height: 4, fill: shade(col, 0.78), opacity: 0.7 }, c.root);
};

/** A residential/office window with optional interior life (lights warming, curtains, a figure crossing). */
const windowUnit = (c: Ctx, x: number, y: number, w: number, h: number, seed: number, opts: { frame?: string; balcony?: boolean; plant?: boolean; office?: boolean } = {}) => {
  const r = rng(seed);
  const frame = opts.frame ?? C.white;
  el("rect", { x: x - 3, y: y - 3, width: w + 6, height: h + 6, fill: frame }, c.root);
  const interior = r() < 0.5 ? C.interior : mix(C.interior, C.paleBlue, 0.5);
  el("rect", { x, y, width: w, height: h, fill: shade(interior, 0.92) }, c.root);
  // interior details: back wall shelf / lamp / picture
  if (!opts.office) {
    if (r() < 0.6) el("rect", { x: x + w * 0.15, y: y + h * 0.25, width: w * 0.22, height: h * 0.18, fill: [C.sage, C.terracotta, C.lavSoft, C.tan][Math.floor(r() * 4)], opacity: 0.7 }, c.root);
    if (r() < 0.5) el("rect", { x: x + w * 0.55, y: y + h * 0.62, width: w * 0.35, height: h * 0.38, fill: shade(C.tan, 0.9), opacity: 0.6 }, c.root);
  } else {
    el("rect", { x, y: y + h * 0.66, width: w, height: h * 0.06, fill: shade(C.stone, 0.85) }, c.root); // desk line
    el("rect", { x: x + w * 0.3, y: y + h * 0.46, width: w * 0.22, height: h * 0.2, fill: C.charcoal, opacity: 0.55 }, c.root); // monitor
  }
  // warm light that breathes very slowly (someone switching a lamp)
  if (r() < 0.35) { const e = el("rect", { x, y, width: w, height: h, fill: "#FFE7B8", opacity: 0 }, c.root); c.lit.push({ e, ph: r() }); }
  // a figure crossing behind the glass
  if (r() < (opts.office ? 0.5 : 0.28)) {
    const fig = el("g", {}, c.root);
    const clipId = `wc${seed}`;
    const cp = el("clipPath", { id: clipId }, c.root); el("rect", { x, y, width: w, height: h }, cp);
    fig.setAttribute("clip-path", `url(#${clipId})`);
    const body = el("g", {}, fig);
    const col = [C.navy, C.terracotta, C.sageDeep, C.slate, C.lavDeep][Math.floor(r() * 5)];
    const sc = h / 60;
    el("rect", { x: -9 * sc, y: h * 0.42, width: 18 * sc, height: h * 0.7, rx: 6 * sc, fill: col, opacity: 0.85 }, body);
    el("circle", { cx: 0, cy: h * 0.33, r: 7 * sc, fill: shade("#C98F67", 0.9 + r() * 0.3), opacity: 0.9 }, body);
    const per = [20, 30, 60][Math.floor(r() * 3)], ph = r(), sit = opts.office && r() < 0.6;
    c.anim.push((t) => {
      const u = mod(t / per + ph, 1);
      // walk across once per period, otherwise linger off-glass; office workers mostly sit and shift
      const px = sit ? x + w * (0.45 + 0.06 * wave(t, 7, ph)) : x - 20 + (w + 40) * smooth((u - 0.3) / 0.4);
      setA(body, "transform", `translate(${f1(px)},${f1(y + (sit ? 4 : 0))})`);
    });
  }
  // curtain
  if (!opts.office && r() < 0.5) {
    const cur = el("path", { d: "", fill: [C.cream, C.lavSoft, "#EBD9C6", C.paleBlue][Math.floor(r() * 4)], opacity: 0.92 }, c.root);
    const ph = r();
    c.anim.push((t) => {
      const s = 0.5 + 0.5 * wave(t, 12, ph), cw = w * (0.22 + 0.06 * s);
      setA(cur, "d", `M${x} ${y} L${f1(x + cw)} ${y} Q${f1(x + cw * (0.8 + 0.2 * s))} ${y + h / 2} ${f1(x + cw + 2 * s)} ${y + h} L${x} ${y + h} Z`);
    });
  }
  // glass + slow sliding reflection
  el("rect", { x, y, width: w, height: h, fill: C.glass, opacity: 0.22 }, c.glass);
  el("path", { d: `M${x} ${y + h * 0.75} L${x + w * 0.45} ${y} L${x + w * 0.62} ${y} L${x} ${y + h}Z`, fill: C.white, opacity: 0.18 }, c.glass);
  el("rect", { x: x + w / 2 - 1.5, y, width: 3, height: h, fill: frame }, c.glass);
  if (opts.balcony) {
    el("rect", { x: x - 10, y: y + h - 2, width: w + 20, height: 7, fill: shade(C.stone, 0.95) }, c.glass);
    el("rect", { x: x - 10, y: y + h + 5, width: w + 20, height: 3, fill: shade(C.stone, 0.75) }, c.glass);
    for (let i = 0; i <= 6; i++) el("rect", { x: x - 8 + ((w + 16) * i) / 6, y: y + h - 24, width: 2.5, height: 24, fill: C.charcoal, opacity: 0.55 }, c.glass);
    el("rect", { x: x - 10, y: y + h - 26, width: w + 20, height: 3, fill: C.charcoal, opacity: 0.6 }, c.glass);
  }
  if (opts.plant) {
    el("rect", { x: x - 4, y: y + h - 8, width: w + 8, height: 10, fill: C.terracotta }, c.glass);
    const leaves = el("g", {}, c.glass);
    for (let i = 0; i < 5; i++) el("circle", { cx: x + (w * i) / 4, cy: y + h - 12, r: 7 + r() * 4, fill: i % 2 ? C.sage : C.sageDeep }, leaves);
    const ph = r();
    c.anim.push((t) => setA(leaves, "transform", `translate(${f1(1.2 * wave(t, 5, ph))},0)`));
  }
};

const door = (c: Ctx, id: string, x: number, y: number, w: number, h: number, col: string, glassDoor = false) => {
  el("rect", { x: x - 4, y: y - 4, width: w + 8, height: h + 4, fill: shade(col, 0.75) }, c.root);
  el("rect", { x, y, width: w, height: h, fill: shade(C.interior, 0.7) }, c.root); // dark interior seen when open
  const panel = el("g", {}, c.glass);
  el("rect", { x: 0, y: 0, width: w, height: h, fill: col }, panel);
  if (glassDoor) el("rect", { x: w * 0.15, y: h * 0.1, width: w * 0.7, height: h * 0.7, fill: C.glass, opacity: 0.8 }, panel);
  else { el("rect", { x: w * 0.18, y: h * 0.12, width: w * 0.64, height: h * 0.3, fill: shade(col, 0.88) }, panel); el("rect", { x: w * 0.18, y: h * 0.5, width: w * 0.64, height: h * 0.36, fill: shade(col, 0.88) }, panel); }
  el("circle", { cx: w * 0.82, cy: h * 0.55, r: 2.5, fill: C.tan }, panel);
  setA(panel, "transform", `translate(${x},${y})`);
  c.doors.push({ id, x, y, w, h, panel });
};

const awning = (c: Ctx, x: number, y: number, w: number, a: string, b: string, depth = 26, scallop = true) => {
  const n = Math.max(4, Math.round(w / 26)), sw = w / n;
  const g = el("g", {}, c.glass);
  el("polygon", { points: poly([[x, y], [x + w, y], [x + w + 8, y + depth], [x - 8, y + depth]]), fill: a }, g);
  for (let i = 0; i < n; i += 2) el("polygon", { points: poly([[x + i * sw, y], [x + (i + 1) * sw, y], [x - 8 + (i + 1) * (sw + 16 / n), y + depth], [x - 8 + i * (sw + 16 / n), y + depth]]), fill: b }, g);
  const val = el("path", { d: "", fill: a }, g);
  c.anim.push((t) => {
    let d = `M${x - 8} ${y + depth}`;
    for (let i = 0; i < n; i++) { const xx = x - 8 + (i + 0.5) * ((w + 16) / n), dy = 9 + (scallop ? 1.2 * wave(t, 4, i * 0.13) : 0); d += ` Q${f1(xx)} ${f1(y + depth + dy * 2)} ${f1(x - 8 + (i + 1) * ((w + 16) / n))} ${y + depth}`; }
    setA(val, "d", d + "Z");
  });
  // the awning's shadow on the façade
  el("polygon", { points: poly([[x, y + depth], [x + w, y + depth], [x + w, y + depth + 22], [x, y + depth + 22]]), fill: C.charcoal, opacity: 0.08 }, c.root);
};

/** A shop window whose interior is a stage (Slot) that StorefrontActivity fills with people and objects. */
const shopWindow = (c: Ctx, id: string, x: number, y: number, w: number, h: number, frame: string, interior: string) => {
  el("rect", { x: x - 5, y: y - 5, width: w + 10, height: h + 10, fill: frame }, c.root);
  const g = el("g", {}, c.interiors);
  const clip = el("clipPath", { id: `slot-${id}` }, c.root); el("rect", { x, y, width: w, height: h }, clip);
  g.setAttribute("clip-path", `url(#slot-${id})`);
  el("rect", { x, y, width: w, height: h, fill: interior }, g);
  el("rect", { x, y: y + h * 0.78, width: w, height: h * 0.22, fill: shade(interior, 0.9) }, g); // floor
  const stage = el("g", {}, g);
  // glass sheen
  el("rect", { x, y, width: w, height: h, fill: C.glass, opacity: 0.16 }, c.glass);
  const sheen = el("path", { d: `M0 ${h} L${w * 0.25} 0 L${w * 0.34} 0 L${w * 0.09} ${h}Z`, fill: C.white, opacity: 0.16 }, c.glass);
  const clip2 = el("clipPath", { id: `sheen-${id}` }, c.root); el("rect", { x, y, width: w, height: h }, clip2);
  const sg = el("g", { "clip-path": `url(#sheen-${id})` }, c.glass); sg.appendChild(sheen);
  c.anim.push((t) => setA(sheen, "transform", `translate(${f1(x - w * 0.4 + w * 1.6 * mod(t / 30 + x / 2000, 1))},${y})`));
  el("rect", { x: x - 5, y: y + h - 2, width: w + 10, height: 8, fill: shade(frame, 0.85) }, c.glass);
  c.slots.push({ id, x, y, w, h, g: stage });
};

// ---------------------------------------------------------------- the street
export const buildCity = (svg: SVGSVGElement, layers: { far: SVGGElement; build: SVGGElement; interiors: SVGGElement; glass: SVGGElement; ground: SVGGElement; shadows: SVGGElement }, detail: "full" | "lite"): Arch => {
  const anim: ((t: number) => void)[] = [];
  const buildings: Record<string, Building> = {};
  const lit: { e: SVGElement; ph: number }[] = [];
  const defs = el("defs", {}, svg);
  const lg = el("linearGradient", { id: "facadeLight", x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
  el("stop", { offset: 0, "stop-color": C.white, "stop-opacity": 0.16 }, lg);
  el("stop", { offset: 0.6, "stop-color": C.white, "stop-opacity": 0 }, lg);
  el("stop", { offset: 1, "stop-color": C.charcoal, "stop-opacity": 0.06 }, lg);
  const sky = el("linearGradient", { id: "sky", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el("stop", { offset: 0, "stop-color": "#F4F1FA" }, sky); el("stop", { offset: 0.55, "stop-color": C.porcelain }, sky); el("stop", { offset: 1, "stop-color": "#F3EFF6" }, sky);
  const haze = el("linearGradient", { id: "haze", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el("stop", { offset: 0, "stop-color": C.porcelain, "stop-opacity": 0.85 }, haze); el("stop", { offset: 1, "stop-color": C.porcelain, "stop-opacity": 0.2 }, haze);

  // sky + atmospheric far city (low contrast, quiet behind the headline)
  el("rect", { x: 0, y: 0, width: W, height: 760, fill: "url(#sky)" }, layers.far);
  const far = rng(77);
  for (let i = 0; i < 26; i++) {
    const x = i * 78 - 30 + far() * 30, w = 60 + far() * 70;
    const centre = Math.abs(x + w / 2 - 960) < 520;
    const top = centre ? 470 + far() * 70 : 280 + far() * 200;
    const col = mix(C.paleBlue, C.lavSoft, far());
    el("rect", { x, y: top, width: w, height: GROUND.base - top, fill: col, opacity: centre ? 0.55 : 0.75 }, layers.far);
    for (let yy = top + 14; yy < GROUND.base - 30; yy += 24) el("rect", { x: x + 8, y: yy, width: w - 16, height: 3, fill: C.white, opacity: 0.35 }, layers.far);
  }
  el("rect", { x: 0, y: 260, width: W, height: 460, fill: "url(#haze)" }, layers.far);

  // ground: back sidewalk, road, front sidewalk (with joints), plaza paving
  const gr = layers.ground;
  el("rect", { x: 0, y: GROUND.base, width: W, height: GROUND.kerbBack - GROUND.base, fill: "#E7E1D9" }, gr);
  for (let x = 0; x < W; x += 64) el("rect", { x, y: GROUND.base, width: 1.5, height: GROUND.kerbBack - GROUND.base, fill: "#D8D0C6" }, gr);
  el("rect", { x: 0, y: GROUND.kerbBack - 5, width: W, height: 6, fill: "#D3CBC1" }, gr);
  el("rect", { x: 0, y: GROUND.roadTop, width: W, height: GROUND.roadBot - GROUND.roadTop, fill: C.road }, gr);
  el("rect", { x: 0, y: GROUND.roadTop, width: W, height: 26, fill: C.roadDark, opacity: 0.55 }, gr); // bike lane band
  el("rect", { x: 0, y: GROUND.roadBot - 22, width: W, height: 22, fill: C.roadDark, opacity: 0.45 }, gr);
  for (let x = -20; x < W; x += 90) el("rect", { x, y: 827, width: 46, height: 4, rx: 2, fill: C.white, opacity: 0.75 }, gr); // centre dashes
  [788, 868].forEach((y) => el("rect", { x: 0, y, width: W, height: 2, fill: C.white, opacity: 0.55 }, gr));
  // tram rails in the westbound lane
  [800, 812].forEach((y) => el("rect", { x: 0, y, width: W, height: 2.5, fill: "#A9A4AE" }, gr));
  // crossing (zebra)
  for (let y = GROUND.roadTop + 4; y < GROUND.roadBot - 4; y += 15) el("rect", { x: 1192, y, width: 84, height: 9, fill: C.white, opacity: 0.85 }, gr);
  el("rect", { x: 0, y: GROUND.kerbFront, width: W, height: 8, fill: "#D3CBC1" }, gr);
  el("rect", { x: 0, y: GROUND.kerbFront + 8, width: W, height: 1080 - GROUND.kerbFront, fill: "#ECE6DE" }, gr);
  for (let y = 920; y < 1080; y += 46) el("rect", { x: 0, y, width: W, height: 1.5, fill: "#DCD4C9" }, gr);
  for (let x = 0; x < W; x += 92) el("rect", { x, y: GROUND.kerbFront + 8, width: 1.5, height: 200, fill: "#DCD4C9", transform: `skewX(${f1((x - 960) / 40)})` }, gr);
  // plaza: paving inlay receding back between café and restaurant
  el("polygon", { points: poly([[790, GROUND.base], [1140, GROUND.base], [1120, 640], [810, 640]]), fill: "#E9E2D8" }, gr);
  for (let k = 0; k < 6; k++) { const y = 640 + k * 12; el("rect", { x: 810 - k * 3.3, y, width: 310 + k * 6.6, height: 1.2, fill: "#D9D0C4" }, gr); }

  const ctx = (): Ctx => ({ root: el("g", {}, layers.build), interiors: layers.interiors, glass: layers.glass, anim, doors: [], slots: [], lit });
  const add = (id: string, x: number, w: number, top: number, c: Ctx) => { buildings[id] = { id, x, w, top, slots: c.slots, doors: c.doors }; };

  // ---- Apartments with a retail boutique (x 0–300)
  { const c = ctx(), x = -20, w = 320, top = 150;
    volume(c, x, w, top, GROUND.base, "#EFE6D6");
    for (let fl = 0; fl < 6; fl++) for (let k = 0; k < 4; k++) windowUnit(c, x + 34 + k * 72, top + 40 + fl * 72, 42, 46, 100 + fl * 10 + k, { balcony: fl % 2 === 1 && k % 2 === 0, plant: fl % 2 === 0 && k === 3 });
    cornice(c, x, w, top - 10, "#E2D6C2", 12);
    for (let fl = 1; fl < 7; fl++) el("rect", { x, y: top + fl * 72 + 22, width: w, height: 3, fill: shade("#EFE6D6", 0.92) }, c.root);
    // rooftop: water tank, terrace plants
    el("rect", { x: x + 210, y: top - 46, width: 46, height: 34, fill: "#BBA98F" }, c.root);
    el("rect", { x: x + 205, y: top - 52, width: 56, height: 8, fill: "#9E8C74" }, c.root);
    shopWindow(c, "boutique", x + 40, 612, 150, 84, "#46506B", "#F3EDE6");
    awning(c, x + 34, 588, 162, C.navy, "#5E6A80", 22, false);
    door(c, "aptDoor", x + 236, 632, 44, 80, "#7E9877");
    el("rect", { x: x + 226, y: 622, width: 64, height: 6, fill: "#D8CDBA" }, c.root);
    add("apartments", x, w, top, c); }

  // ---- Grocery (x 300–540)
  { const c = ctx(), x = 300, w = 240, top = 452;
    volume(c, x, w, top, GROUND.base, "#C99A7E");
    for (let r = 0; r < 9; r++) el("rect", { x, y: top + 10 + r * 16, width: w, height: 1.5, fill: shade("#C99A7E", 0.9) }, c.root); // brick courses
    for (let k = 0; k < 3; k++) windowUnit(c, x + 30 + k * 72, top + 26, 44, 50, 200 + k, { frame: "#F3EBDD", plant: k === 1 });
    cornice(c, x, w, top - 8, "#E8DCC6", 10);
    shopWindow(c, "grocery", x + 18, 596, 150, 104, "#E8DCC6", "#F6F1E7");
    awning(c, x + 10, 566, 220, C.sage, "#E8E2CF", 28);
    door(c, "groceryDoor", x + 184, 616, 44, 96, "#E8DCC6", true);
    // produce crates on the pavement
    const cr = [[x + 20, C.terracotta], [x + 64, "#E3B04A"], [x + 108, C.sageDeep]] as const;
    cr.forEach(([cx, col]) => { el("rect", { x: cx, y: 690, width: 40, height: 24, fill: "#B8976E" }, c.glass); for (let i = 0; i < 4; i++) el("circle", { cx: cx + 6 + i * 9.5, cy: 688, r: 6, fill: col }, c.glass); });
    add("grocery", x, w, top, c); }

  // ---- Café (x 540–790): two storeys, terrace spilling into the plaza
  { const c = ctx(), x = 540, w = 250, top = 470;
    volume(c, x, w, top, GROUND.base, "#F1E4CC");
    for (let k = 0; k < 3; k++) windowUnit(c, x + 34 + k * 74, top + 24, 42, 48, 300 + k, { frame: "#8C6E4E", balcony: k === 1 });
    cornice(c, x, w, top - 8, "#E2CFB0", 10);
    el("rect", { x, y: 576, width: w, height: GROUND.base - 576, fill: "#8C6E4E" }, c.root);
    shopWindow(c, "cafe", x + 16, 600, 160, 98, "#6E5640", "#F6E9D6");
    awning(c, x + 8, 566, 234, C.terracotta, "#F3E3CF", 30);
    door(c, "cafeDoor", x + 190, 612, 44, 100, "#6E5640", true);
    add("cafe", x, w, top, c); }

  // ---- Restaurant (x 1140–1360)
  { const c = ctx(), x = 1140, w = 220, top = 456;
    volume(c, x, w, top, GROUND.base, "#5E6A80");
    for (let k = 0; k < 3; k++) { const wx = x + 26 + k * 64; el("path", { d: `M${wx - 3} ${top + 96} L${wx - 3} ${top + 46} Q${wx + 20} ${top + 20} ${wx + 43} ${top + 46} L${wx + 43} ${top + 96} Z`, fill: "#E8E2D6" }, c.root); windowUnit(c, wx, top + 46, 40, 48, 400 + k, { frame: "#E8E2D6", plant: k !== 1 }); }
    cornice(c, x, w, top - 8, "#46506B", 10);
    shopWindow(c, "restaurant", x + 20, 610, 120, 90, "#E8E2D6", "#F2E6D8");
    awning(c, x + 12, 580, 196, "#E8E2D6", "#B96F58", 24);
    door(c, "restDoor", x + 154, 620, 42, 92, "#E8E2D6", true);
    add("restaurant", x, w, top, c); }

  // ---- Office tower (x 1360–1650): curtain wall, payroll arrives here
  { const c = ctx(), x = 1370, w = 280, top = 90;
    volume(c, x, w, top, GROUND.base, "#DCE4EC", "#C9D3DD");
    const floors = 13;
    for (let fl = 0; fl < floors; fl++) for (let k = 0; k < 5; k++) windowUnit(c, x + 14 + k * 53, top + 22 + fl * 40, 46, 30, 500 + fl * 10 + k, { frame: "#B5C2CF", office: true });
    cornice(c, x, w, top - 12, "#B5C2CF", 12);
    el("rect", { x: x + 120, y: top - 60, width: 60, height: 48, fill: "#C2CCD6" }, c.root);
    el("rect", { x, y: 618, width: w, height: GROUND.base - 618, fill: "#C9D3DD" }, c.root);
    shopWindow(c, "lobby", x + 20, 630, 150, 80, "#8FA0B2", "#EEF2F6");
    door(c, "officeDoor", x + 186, 630, 64, 82, "#8FA0B2", true);
    add("office", x, w, top, c); }

  // ---- Townhouses (x 1650–1940)
  { const cols = ["#A9BBA0", "#D9A58A", "#EDE3D0"]; const x0 = 1650;
    cols.forEach((col, i) => {
      const c = ctx(), x = x0 + i * 96, w = 96, top = 360 + (i % 2) * 24;
      volume(c, x, w, top, GROUND.base, col);
      el("polygon", { points: poly([[x - 6, top], [x + w / 2, top - 46], [x + w + 6, top]]), fill: shade(col, 0.7) }, c.root);
      for (let fl = 0; fl < 3; fl++) windowUnit(c, x + 26, top + 26 + fl * 86, 44, 52, 600 + i * 10 + fl, { frame: C.white, plant: fl === 0 });
      door(c, `town${i}`, x + 28, 622, 40, 82, [C.navy, "#7E9877", "#B96F58"][i]);
      el("rect", { x: x + 20, y: 704, width: 56, height: 8, fill: "#D8CDBA" }, c.root);
      add(`town${i}`, x, w, top, c);
    }); }

  // building cast shadows on the sidewalk (sun upper-left → shadows fall right, slightly forward)
  Object.values(buildings).forEach((b) => {
    if (b.id === "apartments" || b.id === "office") el("polygon", { points: poly([[b.x + b.w, GROUND.base - 2], [b.x + b.w + 46, GROUND.base - 2], [b.x + b.w + 30, GROUND.kerbBack], [b.x + b.w, GROUND.kerbBack]]), fill: C.charcoal, opacity: 0.06 }, layers.shadows);
  });

  const doorState: Record<string, number[]> = {};
  const doorOpen = (id: string, t: number) => { (doorState[id] ??= []).push(t); };
  const allDoors = Object.values(buildings).flatMap((b) => b.doors);
  const update = (t: number) => {
    for (const a of anim) a(t);
    for (const l of lit) setA(l.e, "opacity", (0.18 * smooth((wave(t, 60, l.ph) + 0.2) * 1.5)).toFixed(3));
    for (const d of allDoors) {
      let o = 0;
      for (const tt of doorState[d.id] ?? []) { const dt = mod(t - tt + 1.0, 60); if (dt < 2.6) o = Math.max(o, Math.min(smooth(dt / 0.5), smooth((2.6 - dt) / 0.6))); }
      setA(d.panel, "transform", `translate(${d.x},${d.y}) scale(${(1 - 0.82 * o).toFixed(3)},1)`);
    }
  };
  // anchors used by the financial network (points on the architecture)
  const anchors: Record<string, [number, number]> = {
    hub: [965, GROUND.base - 4], cafe: [556 + 80, 640], grocery: [318 + 75, 640], boutique: [20 + 75, 650], restaurant: [1160 + 60, 650], office: [1370 + 140, 600],
    officeTop: [1370 + 140, 300], town: [1650 + 144, 650], tram: [1560, 740], apt: [-20 + 160, 330],
  };
  void hash;
  return { buildings, update, doorOpen, anchors };
};

/** BuildingFacade: the reusable façade vocabulary used by CityArchitecture. */
export const BuildingFacade = { volume, cornice, windowUnit, door, awning, shopWindow, recede };
