/**
 * <CityBackdrop/> — the Finium Personal hero backdrop: a living, fixed-camera 2D city.
 * React renders one empty container exactly once; the engine owns its SVG and animates it imperatively
 * with requestAnimationFrame (no React re-renders). Pauses off-screen / in background tabs, honours
 * prefers-reduced-motion (renders one composed still), uses a lighter scene and a composed crop on mobile.
 * Decorative only: aria-hidden, pointer-events: none, no text other than transient illustrative amounts.
 */
import { useEffect, useRef, type CSSProperties, type FC } from "react";
import { createCity, type Detail } from "./engine/city";
import { SVGNS } from "./engine/util";

export type Crop = { minWidth: number; minAspect?: number; viewBox: [number, number, number, number]; fit: "slice" | "bottom" };
/** Desktop shows the whole street; tablet trims the edges; mobile is a deliberately composed crop (café · plaza · terrace). */
export const DEFAULT_CROPS: Crop[] = [
  { minWidth: 1024, minAspect: 1.2, viewBox: [0, 0, 1920, 1080], fit: "slice" }, // desktop / landscape: the whole street
  { minWidth: 600, minAspect: 1.0, viewBox: [150, 120, 1620, 960], fit: "slice" }, // tablet landscape: edges trimmed
  { minWidth: 600, viewBox: [300, 150, 1220, 930], fit: "bottom" }, // tablet portrait: café → crossing, anchored low
  { minWidth: 0, viewBox: [430, 420, 620, 660], fit: "bottom" }, // phone: café · plaza · terrace, composed not shrunk
];
export const STILL_TIME = 21.5; // the composed frame used for reduced motion and the static fallback

export type CityBackdropProps = {
  className?: string;
  style?: CSSProperties;
  /** Show the occasional illustrative amounts ($4.50 …). Default true. */
  labels?: boolean;
  /** Frame cap. 30 keeps it light; 60 for very smooth displays. */
  fps?: 30 | 60;
  crops?: Crop[];
  /** URL of a pre-rendered still (static/city-backdrop.svg) shown before the engine mounts or without JS. */
  staticSrc?: string;
  /** Force reduced motion (otherwise follows the user's OS setting). */
  reducedMotion?: boolean;
};

export const CityBackdrop: FC<CityBackdropProps> = ({ className, style, labels = true, fps = 30, crops = DEFAULT_CROPS, staticSrc, reducedMotion }) => {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = host.current!;
    const mqMobile = window.matchMedia("(max-width: 599px)");
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const detail: Detail = mqMobile.matches ? "lite" : "full";
    const svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.style.cssText = "position:absolute;left:0;bottom:0;width:100%;height:100%;display:block;";
    root.appendChild(svg);
    const city = createCity(svg, { detail, labels });
    (window as any).__finiumCity = city; // handy for snapshots / QA; harmless in production

    const applyCrop = () => {
      const w = root.clientWidth;
      const asp = w / Math.max(1, root.clientHeight);
      const c = crops.find((k) => w >= k.minWidth && asp >= (k.minAspect ?? 0)) ?? crops[crops.length - 1];
      svg.setAttribute("viewBox", c.viewBox.join(" "));
      if (c.fit === "slice") { svg.setAttribute("preserveAspectRatio", "xMidYMax slice"); svg.style.height = "100%"; }
      else { svg.setAttribute("preserveAspectRatio", "xMidYMax meet"); svg.style.height = `${Math.round((w * c.viewBox[3]) / c.viewBox[2])}px`; }
    };
    applyCrop();
    const ro = new ResizeObserver(applyCrop); ro.observe(root);

    let raf = 0, last = 0, clock = STILL_TIME - 6, visible = true, docVisible = !document.hidden;
    const still = () => reducedMotion ?? mqReduce.matches;
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      if (dt && dt < 1 / fps - 0.004) return; // frame cap
      last = now; clock += dt;
      city.update(clock);
    };
    const sync = () => {
      cancelAnimationFrame(raf); raf = 0; last = 0;
      if (still()) { city.update(STILL_TIME); return; }
      if (visible && docVisible) raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: 0 });
    io.observe(root);
    const onVis = () => { docVisible = !document.hidden; sync(); };
    document.addEventListener("visibilitychange", onVis);
    mqReduce.addEventListener?.("change", sync);
    city.update(clock);
    root.style.backgroundImage = "none";
    sync();
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", onVis); mqReduce.removeEventListener?.("change", sync); svg.remove(); };
    // mount once: crops/labels/fps are treated as static configuration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div
      ref={host}
      aria-hidden="true"
      className={className}
      style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", userSelect: "none", contain: "strict",
        background: staticSrc ? `#F8F7FB url(${staticSrc}) center bottom / cover no-repeat` : "#F8F7FB", ...style }}
    />
  );
};
export default CityBackdrop;
