// Dumps per-frame phone/camera transforms for blender/phone.py
import { xform } from "../src/respond/motion.ts";
import { writeFileSync } from "fs";
writeFileSync(process.argv[2], JSON.stringify(Array.from({ length: 900 }, (_, f) => xform(f))));
