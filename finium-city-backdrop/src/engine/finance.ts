/**
 * The quiet financial layer.
 *  - FinancialTransactionEvent: something ordinary happens (a tap at a café counter, payroll reaching an office).
 *  - TransactionSignal: a small lavender pulse that travels a thin connection laid along the architecture
 *    (down a façade, along the building plinth, across the plaza) and resolves into the network.
 *  - ProgrammableFinancialNetwork: the hub and purpose nodes in the plaza paving; invisible until used, then recedes.
 * Everything is illustrative: no balances, no brands, no live-service claims; only occasional amounts.
 */
import { C, clamp, el, f1, LOOP, mod, polyAt, polyD, polyLength, setA, smooth, type Pt } from "./util";
import { GROUND } from "./architecture";

export type Kind = "cafe" | "grocery" | "restaurant" | "transit" | "payroll" | "household" | "retail" | "allocation" | "delivery";
export type TxEvent = { id: string; kind: Kind; t: number; origin: Pt; amount?: string; inbound?: boolean; target?: Pt; via?: Pt[] };

const PLINTH = GROUND.base - 5; // connections run along the building plinth line
export const HUB: Pt = [965, GROUND.base + 14];
export const PURPOSE: Pt[] = [[905, 676], [965, 664], [1025, 676]];

/** Build an architectural route: vertical drop to the plinth, run along it, step onto the plaza hub. */
export const routeTo = (from: Pt, to: Pt = HUB): Pt[] => {
  const pts: Pt[] = [from];
  if (Math.abs(from[1] - PLINTH) > 2) pts.push([from[0], PLINTH]);
  pts.push([to[0] + (from[0] < to[0] ? -26 : 26), PLINTH]);
  pts.push(to);
  return pts;
};

const buildRoute = (ev: TxEvent): Pt[] => {
  if (ev.kind === "allocation") return [HUB, [ev.target![0], HUB[1] - 14], ev.target!];
  const from = ev.inbound ? ev.target! : ev.origin;
  const out = ev.via ? [from, ...ev.via, ...routeTo(ev.via[ev.via.length - 1], HUB).slice(1)] : routeTo(from, HUB);
  return ev.inbound ? out.reverse() : out;
};

const LEAD = 0.9, TRAVEL_SPEED = 330; // seconds of origin pulse before travel, px/s along the connection

export const buildFinance = (parent: SVGGElement, events: TxEvent[], opts: { labels: boolean }) => {
  const g = el("g", {}, parent);
  const defs = el("defs", {}, g);
  const rg = el("radialGradient", { id: "sigGlow" }, defs);
  el("stop", { offset: 0, "stop-color": C.lav, "stop-opacity": 0.55 }, rg);
  el("stop", { offset: 1, "stop-color": C.lav, "stop-opacity": 0 }, rg);

  // network: hub + purpose nodes inlaid in the plaza paving (rest state: barely there)
  const net = el("g", {}, g);
  const purpose = PURPOSE.map((p) => { const n = el("circle", { cx: p[0], cy: p[1], r: 4, fill: C.lav, opacity: 0.12 }, net); return n; });
  const hubRing = el("ellipse", { cx: HUB[0], cy: HUB[1], rx: 18, ry: 7, fill: "none", stroke: C.lav, "stroke-width": 1.8, opacity: 0.2 }, net);
  const hubCore = el("ellipse", { cx: HUB[0], cy: HUB[1], rx: 5, ry: 2.2, fill: C.lav, opacity: 0.35 }, net);
  const hubPulse = el("ellipse", { cx: HUB[0], cy: HUB[1], rx: 16, ry: 6, fill: "none", stroke: C.lav, "stroke-width": 1.2, opacity: 0 }, net);

  type Sig = { ev: TxEvent; pts: Pt[]; len: number; dur: number; line: SVGPathElement; glow: SVGCircleElement; dot: SVGCircleElement; ring: SVGEllipseElement; label?: SVGGElement };
  const sigs: Sig[] = events.map((ev) => {
    const pts = buildRoute(ev);
    const len = polyLength(pts);
    const line = el("path", { d: polyD(pts), fill: "none", stroke: C.lav, "stroke-width": 2.2, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0, "stroke-dasharray": `${f1(len)} ${f1(len)}` }, g);
    const ring = el("ellipse", { cx: pts[0][0], cy: pts[0][1], rx: 0, ry: 0, fill: "none", stroke: C.lav, "stroke-width": 2, opacity: 0 }, g);
    const glow = el("circle", { r: 18, fill: "url(#sigGlow)", opacity: 0 }, g);
    const dot = el("circle", { r: 4.6, fill: C.lav, stroke: C.white, "stroke-width": 1.5, opacity: 0 }, g);
    let label: SVGGElement | undefined;
    if (ev.amount && opts.labels) {
      label = el("g", { opacity: 0 }, g);
      const w = 12 + ev.amount.length * 8.4;
      el("rect", { x: -w / 2, y: -15, width: w, height: 24, rx: 12, fill: C.porcelain, stroke: C.lavSoft, "stroke-width": 1.2 }, label);
      const tx = el("text", { x: 0, y: 2, "text-anchor": "middle", "font-size": 13.5, "font-weight": 600, fill: C.lavDeep, "font-family": "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif", "letter-spacing": 0.2 }, label);
      tx.textContent = ev.amount;
    }
    return { ev, pts, len, dur: Math.max(1.4, len / TRAVEL_SPEED), line, glow, dot, ring, label };
  });

  const update = (t: number) => {
    let hubHit = 0; const pHit = [0, 0, 0];
    for (const s of sigs) {
      const d = mod(t - s.ev.t + 1.5, LOOP) - 1.5; // seconds since the event (negative = not yet)
      const total = LEAD + s.dur + 2.2;
      if (d < -0.1 || d > total) {
        setA(s.line, "opacity", "0"); setA(s.dot, "opacity", "0"); setA(s.glow, "opacity", "0"); setA(s.ring, "opacity", "0");
        if (s.label) setA(s.label, "opacity", "0");
        continue;
      }
      // 1) origin pulse
      const pr = clamp(d / 1.2);
      setA(s.ring, "rx", f1(4 + 20 * pr)); setA(s.ring, "ry", f1(2 + 9 * pr)); setA(s.ring, "opacity", (0.7 * (1 - pr) * smooth(d / 0.15)).toFixed(3));
      // 2) travel
      const u = clamp((d - LEAD) / s.dur), uu = smooth(u) * 0.35 + u * 0.65;
      const p = polyAt(s.pts, uu);
      const travelling = d >= LEAD - 0.25 && u < 1;
      const vis = travelling ? smooth((d - LEAD + 0.25) / 0.3) : 0;
      setA(s.dot, "cx", f1(p[0])); setA(s.dot, "cy", f1(p[1])); setA(s.dot, "opacity", vis.toFixed(3));
      setA(s.glow, "cx", f1(p[0])); setA(s.glow, "cy", f1(p[1])); setA(s.glow, "opacity", (vis * 0.9).toFixed(3));
      // the connection draws in behind the signal, then recedes
      const fade = 1 - smooth((d - LEAD - s.dur) / 1.8);
      setA(s.line, "stroke-dashoffset", f1(s.len * (1 - uu)));
      setA(s.line, "opacity", (0.8 * fade * smooth((d - LEAD + 0.2) / 0.4)).toFixed(3));
      // 3) resolve into the network
      const arr = d - LEAD - s.dur;
      if (arr > -0.05 && arr < 1.4) {
        const k = 1 - clamp(arr / 1.4);
        if (s.ev.kind === "allocation") { const i = PURPOSE.indexOf(s.ev.target!); if (i >= 0) pHit[i] = Math.max(pHit[i], k); }
        else if (!s.ev.inbound) hubHit = Math.max(hubHit, k);
      }
      if (s.label) {
        const la = Math.min(smooth((d - 0.35) / 0.4), 1 - smooth((d - 2.6) / 0.6));
        setA(s.label, "opacity", la.toFixed(3));
        setA(s.label, "transform", `translate(${f1(s.pts[0][0])},${f1(s.pts[0][1] - 30 - 8 * smooth(d / 3))})`);
      }
    }
    setA(hubCore, "opacity", (0.35 + 0.5 * hubHit).toFixed(3));
    setA(hubRing, "opacity", (0.2 + 0.5 * hubHit).toFixed(3));
    const hp = 1 - hubHit;
    setA(hubPulse, "rx", f1(16 + 26 * hp)); setA(hubPulse, "ry", f1(6 + 10 * hp)); setA(hubPulse, "opacity", (hubHit > 0 ? 0.6 * hubHit : 0).toFixed(3));
    purpose.forEach((n, i) => { setA(n, "opacity", (0.12 + 0.75 * pHit[i]).toFixed(3)); setA(n, "r", f1(4 + 2.5 * pHit[i])); });
  };
  return { update, events };
};
