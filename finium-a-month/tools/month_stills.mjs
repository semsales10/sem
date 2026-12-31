import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const BE = "/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const jobs = [["thumbnail", 668], ["promo_1_money_arrives", 212], ["promo_2_responsibilities", 380], ["promo_3_everyday_intelligence", 525], ["promo_4_month_end", 840]];
for (const [id, suffix] of [["FiniumAMonthStill", "vertical"], ["FiniumAMonthStillLandscape", "landscape"]]) {
  for (const [name, frame] of jobs) {
    const inputProps = { frame };
    const composition = await selectComposition({ browserExecutable: BE, serveUrl, id, inputProps });
    await renderStill({ browserExecutable: BE, composition, serveUrl, output: `renders/stills/${name}_${suffix}.png`, frame: 0, inputProps, imageFormat: "png" });
  }
}
console.log("stills ok");
