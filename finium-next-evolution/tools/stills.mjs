import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [,, outDir, framesArg, compsArg] = process.argv;
const frames = framesArg.split(",").map(Number);
const comps = (compsArg || "FiniumNextEvolutionStill,FiniumNextEvolutionStillLandscape").split(",");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), rspack: true });
for (const id of comps) for (const at of frames) {
  const inputProps = { at, captions: false };
  const composition = await selectComposition({ browserExecutable: "/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell", serveUrl, id, inputProps });
  const out = `${outDir}/${id.includes("Landscape") ? "h" : "v"}_${String(at).padStart(4, "0")}.jpg`;
  await renderStill({ browserExecutable: "/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell", chromiumOptions: { gl: "swangle" }, composition, serveUrl, output: out, inputProps, imageFormat: "jpeg", jpegQuality: Number(process.env.Q || 80), scale: Number(process.env.SCALE || 0.5) });
  console.log(out);
}
