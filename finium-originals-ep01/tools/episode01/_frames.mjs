import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [,, outDir, id, framesArg, scale = "0.5", props = "{}"] = process.argv;
const BE = "/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const inputProps = JSON.parse(props);
const composition = await selectComposition({ browserExecutable: BE, serveUrl, id, inputProps });
for (const f of framesArg.split(",").map(Number)) {
  const out = `${outDir}/${id}_${String(f).padStart(4, "0")}.jpg`;
  await renderStill({ browserExecutable: BE, composition, serveUrl, output: out, frame: f, inputProps, imageFormat: "jpeg", jpegQuality: 85, scale: Number(scale) });
  console.log(out);
}
