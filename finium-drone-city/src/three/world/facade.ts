import * as THREE from "three";
import { P } from "./palette";

/**
 * Procedural facade material: windows, mullions and lit rooms are computed in the shader from world
 * position, so a whole skyline is one draw call with no textures. Patterns fade to their average with
 * distance (derivative-based LOD) so distant towers never shimmer or alias between frames.
 *
 * Per-instance attributes:
 *   aFacade  = (seed, window width m, floor height m, lit ratio 0–1)
 *   aFacade2 = (base y, top y, style 0 glass bands | 1 punched | 2 vertical fins | 3 shopfront, glow multiplier)
 */
export const facadeMaterial = (opts: { warm?: string; cool?: string; accent?: string; emissive?: number } = {}) => {
  const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.82, metalness: 0.05 });
  const uniforms = {
    uWarm: { value: new THREE.Color(opts.warm ?? P.warm) },
    uCool: { value: new THREE.Color(opts.cool ?? P.cool) },
    uAccent: { value: new THREE.Color(opts.accent ?? P.lavender) },
    uEmissive: { value: opts.emissive ?? 2.2 },
  };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        attribute vec4 aFacade; attribute vec4 aFacade2;
        varying vec3 vWPos; varying vec3 vWNrm; varying vec4 vFacade; varying vec4 vFacade2;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        mat4 fm = modelMatrix;
        #ifdef USE_INSTANCING
          fm = modelMatrix * instanceMatrix;
        #endif
        vWPos = (fm * vec4(transformed, 1.0)).xyz;
        vWNrm = normalize(mat3(fm) * objectNormal);
        vFacade = aFacade; vFacade2 = aFacade2;`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform vec3 uWarm; uniform vec3 uCool; uniform vec3 uAccent; uniform float uEmissive;
        varying vec3 vWPos; varying vec3 vWNrm; varying vec4 vFacade; varying vec4 vFacade2;
        float fh12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
        float aab(float e0, float e1, float x, float w) { return smoothstep(e0 - w, e0 + w, x) * (1.0 - smoothstep(e1 - w, e1 + w, x)); }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float fWin = 0.0; float fLit = 0.0; vec3 fLitCol = vec3(0.0); float fSpec = 0.0;
        // Derivatives must be taken in uniform control flow (outside any branch), or some GPUs return garbage.
        vec3 fn = normalize(vWNrm);
        float fSeed = vFacade.x; float fWw = max(0.5, vFacade.y); float fFlh = max(0.5, vFacade.z); float fLitR = vFacade.w;
        float fBase = vFacade2.x; float fTop = vFacade2.y; float fStyle = vFacade2.z;
        float fU = abs(fn.x) > 0.5 ? vWPos.z : vWPos.x;
        vec2 fCell = vec2(fU / fWw, (vWPos.y - fBase) / fFlh);
        vec2 fFw = fwidth(fCell);
        float fShopY = (vWPos.y - fBase) / max(0.01, fTop - fBase);
        float fShopW = fwidth(fShopY);
        if (abs(fn.y) < 0.5) {
          vec2 cell = fCell; vec2 fw = fFw;
          float band = step(fBase + fFlh, vWPos.y) * step(vWPos.y, fTop - fFlh * 0.55);
          if (fStyle > 2.5) { cell.y = fShopY; fw.y = fShopW; band = 1.0; }
          vec2 id = floor(cell); vec2 f = fract(cell);
          if (fStyle > 2.5) id.y = 0.0;
          float lod = clamp(max(fw.x, fw.y) * 10.0 - 0.6, 0.0, 1.0);
          float wx; float wy; float cov;
          if (fStyle > 2.5)      { wx = aab(0.025, 0.975, f.x, fw.x); wy = aab(0.07, 0.8, f.y, fw.y);  cov = 0.95 * 0.73; }
          else if (fStyle < 0.5) { wx = aab(0.035, 0.965, f.x, fw.x); wy = aab(0.18, 0.86, f.y, fw.y); cov = 0.93 * 0.68; }
          else if (fStyle < 1.5) { wx = aab(0.2, 0.8, f.x, fw.x);     wy = aab(0.24, 0.8, f.y, fw.y);  cov = 0.6 * 0.56; }
          else                   { wx = aab(0.1, 0.6, f.x, fw.x);     wy = aab(0.07, 0.95, f.y, fw.y); cov = 0.5 * 0.88; }
          float face = abs(fn.x) > 0.5 ? (fn.x > 0.0 ? 1.0 : 2.0) : (fn.z > 0.0 ? 3.0 : 4.0);
          float h = fh12(id + vec2(fSeed * 1.7 + face * 41.0, fSeed * 0.3));
          float lit1 = step(1.0 - fLitR, h);
          // whole floors switch on together sometimes (offices), which reads as real buildings
          float floorLit = step(0.82, fh12(vec2(id.y, fSeed * 0.9 + face)));
          lit1 = max(lit1, floorLit * step(0.25, h));
          fWin = mix(wx * wy, cov, lod) * band;
          fLit = mix(lit1 * wx * wy, cov * (fLitR + 0.18 * (1.0 - fLitR)), lod) * band;
          float tone = fh12(id.yx + fSeed);
          fLitCol = mix(uWarm, uCool, step(0.7, tone));
          fLitCol = mix(fLitCol, uAccent, step(0.95, tone));
          fLitCol *= (0.45 + 0.75 * fh12(id * 1.7 + fSeed)) * vFacade2.w;
          // Interior mapping: trace the view ray into a box room behind each pane (back wall, sides, floor, ceiling).
          vec3 V = normalize(vWPos - cameraPosition);
          float vu = abs(fn.x) > 0.5 ? V.z : V.x;
          float vd = max(dot(V, -fn), 1e-3);
          float u0 = id.x * fWw; float u1 = u0 + fWw;
          float y0 = fStyle > 2.5 ? fBase : fBase + id.y * fFlh; float y1 = fStyle > 2.5 ? fTop : y0 + fFlh;
          float depth = fStyle > 2.5 ? 5.0 : fWw * 0.9;
          float tB = depth / vd;
          float tS = vu > 0.0 ? (u1 - fU) / max(vu, 1e-4) : (u0 - fU) / min(vu, -1e-4);
          float tV = V.y > 0.0 ? (y1 - vWPos.y) / max(V.y, 1e-4) : (y0 - vWPos.y) / min(V.y, -1e-4);
          float tH = min(tB, min(tS, tV));
          float shade = tH == tB ? 1.0 : (tH == tS ? 0.62 : (V.y > 0.0 ? 1.45 : 0.32));
          vec3 hit = vWPos + V * tH;
          // back wall detail: a soft horizontal band (shelving / desks) and a darker lower half
          if (tH == tB) shade *= 0.75 + 0.35 * smoothstep(y0 + (y1 - y0) * 0.25, y0 + (y1 - y0) * 0.75, hit.y);
          shade = mix(shade, 0.85, lod);
          fLitCol *= shade;
          if (fStyle > 2.5) fLitCol *= 0.55 + 0.45 * smoothstep(0.1, 0.8, f.y);
          // unlit rooms are dark but still show depth
          float unlitDepth = mix(0.05 * shade, 0.04, lod);
          fLitCol = mix(vec3(unlitDepth) * uCool, fLitCol, step(0.001, fLit));
          fSpec = fWin;
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.22 + vec3(0.015, 0.02, 0.045), fWin);`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.12, fSpec);`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `#include <metalnessmap_fragment>
        metalnessFactor = mix(metalnessFactor, 0.6, fSpec);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += fLitCol * max(fLit, fWin * 0.6) * uEmissive;`,
      );
  };
  m.customProgramCacheKey = () => "finium-facade-v2";
  return m;
};
