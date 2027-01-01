import React from "react";
import { font, tnum } from "../film/tokens";
import { Icon, IconName } from "../film/components/Icon";
import { FinMark } from "../film/components/brand";
import { clamp01, ease, mix, p } from "../film/motion";
import { AREAS, fmt, INCOME_AFTER, INCOME_BEFORE, RAISE } from "./plan";

/** The live Finium interface on the phone (400 × 866 css px). Everything is driven by `f` (frame at 60 fps). */
export const C = { blue: "#2F5BFF", blueMist: "#EAF0FF", ink: "#0E1220", muted: "#6B7184", faint: "#A4A9B8", line: "rgba(14,18,32,0.07)", bg: "#F5F6FA", green: "#1F9D74" };
export const TRIGGER = 300; // the moment "Your income increases." reaches the screen

const Check: React.FC<{ t: number; size?: number; color?: string }> = ({ t, size = 18, color = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill={color} opacity={clamp01(t * 2)} />
    <path d="M6.8 12.4l3.4 3.4 7-7.2" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="20" strokeDashoffset={20 * (1 - t)} /></svg>
);

export const Screen: React.FC<{ f: number }> = ({ f }) => {
  const hit = p(f, TRIGGER, 24); const ripple = p(f, TRIGGER, 50, ease.out);
  const income = Math.round(mix(INCOME_BEFORE, INCOME_AFTER, p(f, TRIGGER + 10, 50, ease.inOut)));
  const banner = p(f, TRIGGER + 4, 30) * (1 - p(f, 430, 24));
  const planIn = p(f, 40, 40); const live = p(f, 352, 30);
  const approveAt = 610; const approved = f >= approveAt;
  const scroll = mix(0, -120, p(f, 380, 80, ease.inOut));
  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg, fontFamily: font.ui, color: C.ink, overflow: "hidden" }}>
      {/* status bar */}
      <div style={{ position: "absolute", top: 18, left: 34, right: 30, display: "flex", justifyContent: "space-between", fontWeight: 600, fontSize: 15, zIndex: 5 }}>
        <span style={tnum}>9:41</span>
        <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <svg width="18" height="11" viewBox="0 0 18 11">{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 4.6} y={8 - i * 2.6} width="3.2" height={3 + i * 2.6} rx="1" fill={C.ink} />)}</svg>
          <svg width="26" height="12" viewBox="0 0 26 12"><rect x="0.5" y="0.5" width="22" height="11" rx="3.5" fill="none" stroke={C.ink} opacity="0.4" /><rect x="2.5" y="2.5" width="16" height="7" rx="2" fill={C.ink} /><rect x="23.5" y="4" width="2" height="4" rx="1" fill={C.ink} opacity="0.4" /></svg>
        </span>
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${scroll}px)` }}>
        {/* header */}
        <div style={{ position: "absolute", top: 66, left: 22, right: 22, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}><FinMark size={30} bg={C.blue} /><span style={{ fontFamily: font.display, fontWeight: 600, fontSize: 22, letterSpacing: "-0.04em" }}>finium</span></div>
          <div style={{ width: 34, height: 34, borderRadius: 17, background: "linear-gradient(140deg,#DDE4FF,#C7D2FF)", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 14, color: C.blue }}>AM</div>
        </div>
        <div style={{ position: "absolute", top: 118, left: 22, fontSize: 15, color: C.muted }}>Your financial plan</div>
        {/* income card */}
        <div style={{ position: "absolute", top: 146, left: 16, right: 16, height: 152, borderRadius: 24, background: "#fff", boxShadow: `0 ${10 + 10 * hit}px 30px -16px rgba(47,91,255,${0.2 + 0.25 * hit}), 0 0 0 ${1 + 1.5 * hit * (1 - ripple)}px rgba(47,91,255,${0.08 + 0.5 * hit * (1 - ripple)})`, padding: "18px 20px", boxSizing: "border-box", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 600 * ripple, height: 600 * ripple, marginLeft: -300 * ripple, marginTop: -300 * ripple, borderRadius: "50%", background: "rgba(47,91,255,0.10)", opacity: 1 - ripple }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 15, fontWeight: 600, color: C.muted }}>Monthly income</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: hit > 0.5 ? C.blue : C.muted, background: hit > 0.5 ? C.blueMist : "rgba(14,18,32,0.05)", padding: "5px 10px", borderRadius: 12 }}>{hit > 0.5 ? "Updated just now" : "Salary"}</span>
          </div>
          <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 48, letterSpacing: "-0.04em", marginTop: 8, ...tnum }}>{fmt(income)}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, color: C.muted, marginTop: 2 }}>
            <span style={{ color: C.blue, fontWeight: 700, opacity: p(f, TRIGGER + 30, 16), ...tnum }}>+{fmt(RAISE)} / month</span>
            <span style={{ opacity: p(f, TRIGGER + 30, 16) }}>· new salary from May</span>
          </div>
        </div>
        {/* plan responds */}
        <div style={{ position: "absolute", top: 318, left: 22, right: 22, display: "flex", justifyContent: "space-between", alignItems: "baseline", opacity: planIn }}>
          <span style={{ fontFamily: font.display, fontWeight: 600, fontSize: 21, letterSpacing: "-0.03em" }}>{live > 0.5 ? "Your plan responds" : "Your plan"}</span>
          <span style={{ fontSize: 14, color: live > 0.5 ? C.blue : C.muted, fontWeight: live > 0.5 ? 700 : 400, ...tnum }}>{live > 0.5 ? `4 areas · +${fmt(RAISE)}` : "On track"}</span>
        </div>
        {/* connector spine from income to each area */}
        <svg width={400} height={866} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {AREAS.map((a, i) => {
            const y = 380 + i * 112 + 40; const d = p(f, 368 + i * 10, 26);
            const tok = p(f, 372 + i * 10, 30, ease.inOut);
            return <g key={a.key} opacity={live}>
              <path d={`M 30 298 L 30 ${mix(298, y, d)}`} stroke={C.blue} strokeOpacity={0.22} strokeWidth={2} fill="none" />
              <path d={`M 30 ${y} L 44 ${y}`} stroke={C.blue} strokeOpacity={0.22 * d} strokeWidth={2} />
              {tok > 0 && tok < 1 && <circle cx={30} cy={mix(298, y, tok)} r={4} fill={C.blue} />}
            </g>;
          })}
        </svg>
        {AREAS.map((a, i) => {
          const t = p(f, 50 + i * 8, 30); const c = p(f, 392 + i * 12, 50, ease.inOut); const glow = p(f, 380 + i * 12, 14) * (1 - p(f, 440 + i * 12, 30));
          const val = Math.round(mix(a.before, a.after, c)); const w0 = a.before / a.target, w1 = val / a.target;
          return (
            <div key={a.key} style={{ position: "absolute", top: 380 + i * 112, left: 46, right: 16, height: 100, borderRadius: 20, background: "#fff", boxShadow: `0 8px 22px -16px rgba(14,18,32,0.35), 0 0 0 ${1 + 1.5 * glow}px rgba(47,91,255,${0.04 + 0.5 * glow})`, padding: "14px 16px", boxSizing: "border-box", opacity: t, transform: `translateX(${(1 - t) * 24}px)` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: C.blueMist, display: "grid", placeItems: "center" }}><Icon name={a.icon as IconName} size={18} color={C.blue} stroke={2} /></div>
                <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 16 }}>{a.label}</div><div style={{ fontSize: 13, color: C.muted }}>{a.sub}</div></div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontFamily: font.display, fontWeight: 600, fontSize: 18, letterSpacing: "-0.02em", ...tnum }}>{fmt(val)}{a.unit === "month" ? <span style={{ fontSize: 13, color: C.muted, fontWeight: 500 }}>/mo</span> : null}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: C.blue, opacity: p(f, 400 + i * 12, 14), ...tnum }}>+{fmt(a.add)}/mo</div>
                </div>
              </div>
              <div style={{ position: "relative", height: 7, borderRadius: 4, background: "rgba(14,18,32,0.06)", marginTop: 12, overflow: "hidden" }}>
                <div style={{ position: "absolute", height: 7, width: `${w0 * 100}%`, background: "rgba(47,91,255,0.35)" }} />
                <div style={{ position: "absolute", left: `${w0 * 100}%`, height: 7, width: `${(w1 - w0) * 100}%`, background: C.blue }} />
              </div>
            </div>
          );
        })}
        {/* approval: the person stays in control */}
        <div style={{ position: "absolute", top: 838, left: 16, right: 16, height: 64, borderRadius: 20, background: approved ? "#fff" : C.blue, color: approved ? C.ink : "#fff", boxShadow: approved ? "0 0 0 1px rgba(14,18,32,0.06)" : "0 14px 26px -14px rgba(47,91,255,0.7)", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontWeight: 600, fontSize: 17, opacity: p(f, 470, 20), transform: `scale(${1 - 0.04 * p(f, approveAt - 8, 6) * (1 - p(f, approveAt, 8))})` }}>
          {approved ? <><Check t={p(f, approveAt, 14)} size={22} />Approved by you · within your rules</> : "Review & approve changes"}
        </div>
        <div style={{ position: "absolute", top: 916, left: 0, right: 0, textAlign: "center", fontSize: 13, color: C.faint, opacity: p(f, 470, 20) }}>Illustrative preview · figures are examples</div>
      </div>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 52, background: `linear-gradient(180deg, ${C.bg} 78%, rgba(245,246,250,0))`, zIndex: 4 }} />
      {/* income notification banner */}
      <div style={{ position: "absolute", top: 50, left: 12, right: 12, height: 74, borderRadius: 22, background: "rgba(14,18,32,0.92)", color: "#fff", display: "flex", alignItems: "center", gap: 12, padding: "0 16px", boxSizing: "border-box", transform: `translateY(${(1 - banner) * -110}px) scale(${0.96 + 0.04 * banner})`, opacity: banner, zIndex: 6 }}>
        <FinMark size={36} bg={C.blue} />
        <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 15 }}>Income change detected</div><div style={{ fontSize: 13, opacity: 0.72, ...tnum }}>Salary now {fmt(INCOME_AFTER)}/mo · plan updating</div></div>
        <span style={{ fontSize: 12, opacity: 0.55 }}>now</span>
      </div>
    </div>
  );
};
