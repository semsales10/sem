import React, { createContext, useContext } from "react";
import { useVideoConfig } from "remotion";

export type Orient = "land" | "sq" | "vert";

export type Stage = {
  W: number;
  H: number;
  orient: Orient;
  /** Scale unit: 1 at 1080 on the short side. */
  u: number;
  head: { x: number; y: number; w: number; size: number; centerY: boolean };
  vis: { x: number; y: number; w: number; h: number };
  label: { x: number; y: number; size: number; align: "left" | "center" | "right" };
};

export const useStage = (): Stage => {
  const { width: W, height: H } = useVideoConfig();
  const orient: Orient = W > H * 1.2 ? "land" : H > W * 1.2 ? "vert" : "sq";
  const u = Math.min(W, H) / 1080;
  if (orient === "land") {
    return {
      W, H, orient, u,
      head: { x: 130 * u, y: 0, w: 620 * u, size: 68 * u, centerY: true },
      vis: { x: 790 * u, y: 40 * u, w: 1090 * u, h: 1000 * u },
      label: { x: W - 60 * u, y: H - 52 * u, size: 17 * u, align: "right" },
    };
  }
  if (orient === "sq") {
    return {
      W, H, orient, u,
      head: { x: 80 * u, y: 78 * u, w: 920 * u, size: 60 * u, centerY: false },
      vis: { x: 40 * u, y: 250 * u, w: 1000 * u, h: 770 * u },
      label: { x: W / 2, y: H - 46 * u, size: 18 * u, align: "center" },
    };
  }
  return {
    W, H, orient, u,
    head: { x: 80 * u, y: 190 * u, w: 920 * u, size: 82 * u, centerY: false },
    vis: { x: 40 * u, y: 540 * u, w: 1000 * u, h: 1200 * u },
    label: { x: W / 2, y: H - 70 * u, size: 22 * u, align: "center" },
  };
};

/** Design-canvas size a scene lays out on. Vertical gets a taller canvas. */
export const canvasSize = (orient: Orient) =>
  orient === "vert" ? { w: 1000, h: 1200 } : { w: 1000, h: 920 };

export type CanvasCtx = { w: number; h: number; vert: boolean; orient: Orient };
const Ctx = createContext<CanvasCtx>({ w: 1000, h: 920, vert: false, orient: "land" });
export const useCanvas = () => useContext(Ctx);

/**
 * Places a fixed design canvas into a zone, scaled to fit and centered.
 * Children position themselves in canvas units.
 */
export const Canvas: React.FC<{
  zone: { x: number; y: number; w: number; h: number };
  size: { w: number; h: number };
  orient: Orient;
  style?: React.CSSProperties;
  children: React.ReactNode | ((cv: CanvasCtx) => React.ReactNode);
}> = ({ zone, size, orient, style, children }) => {
  const s = Math.min(zone.w / size.w, zone.h / size.h);
  const x = zone.x + (zone.w - size.w * s) / 2;
  const y = zone.y + (zone.h - size.h * s) / 2;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size.w,
        height: size.h,
        transform: `scale(${s})`,
        transformOrigin: "0 0",
        ...style,
      }}
    >
      <Ctx.Provider value={{ w: size.w, h: size.h, vert: orient === "vert", orient }}>
        {typeof children === "function" ? children({ w: size.w, h: size.h, vert: orient === "vert", orient }) : children}
      </Ctx.Provider>
    </div>
  );
};

/** Absolute box in canvas units. */
export const Box: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>{children}</div>
);
