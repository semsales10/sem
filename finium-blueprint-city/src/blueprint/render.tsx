/** Shared SVG renderers for Pen layers. */
import React from "react";
import { PAPER } from "./core";
import type { Layer } from "./pen";

export const Layers: React.FC<{ layers: Layer[]; fillOpacity?: number }> = ({ layers, fillOpacity = 1 }) => (
  <>
    {layers.map((l, i) => (
      <g key={i}>
        {l.fill ? <path d={l.fill} fill={PAPER} fillRule="evenodd" fillOpacity={fillOpacity} /> : null}
        {l.lines.map((s, j) => <path key={j} d={s.d} fill="none" stroke={s.c} strokeWidth={s.w} strokeOpacity={s.o} strokeLinecap="round" strokeLinejoin="round" />)}
      </g>
    ))}
  </>
);
