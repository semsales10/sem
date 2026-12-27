import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { Bloom, DepthOfField, EffectComposer, N8AO, ToneMapping, Vignette, BrightnessContrast, HueSaturation } from "@react-three/postprocessing";
import { ToneMappingMode, type DepthOfFieldEffect } from "postprocessing";
import { useVideoConfig } from "remotion";
import type { V3 } from "./math";

// ---------------------------------------------------------------------------
// Look: one object describes the whole grade of a shot, so shots stay consistent.
// ---------------------------------------------------------------------------
export type Look = {
  skyTop: string;
  skyMid: string;
  horizon: string;
  ground: string;
  fog: string;
  fogDensity: number;
  sunColor: string;
  sunIntensity: number;
  /** Sun direction (from scene toward sun). */
  sunDir: V3;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  envIntensity: number;
  exposure: number;
  bloom: { intensity: number; threshold: number; smoothing: number; radius: number };
  ao: { radius: number; intensity: number; falloff: number };
  saturation: number;
  contrast: number;
};

/** Default: violet dusk with a warm low sun — the reference look for Finium 3D. */
export const DUSK: Look = {
  skyTop: "#1A1C3D",
  skyMid: "#5D4F92",
  horizon: "#F2A985",
  ground: "#2A2C45",
  fog: "#9C86B8",
  fogDensity: 0.0062,
  sunColor: "#FFC59A",
  sunIntensity: 3.2,
  sunDir: [-0.55, 0.32, -0.62],
  hemiSky: "#9DA8FF",
  hemiGround: "#3B2F4A",
  hemiIntensity: 0.55,
  envIntensity: 0.45,
  exposure: 1.0,
  bloom: { intensity: 0.9, threshold: 0.82, smoothing: 0.25, radius: 0.72 },
  ao: { radius: 2.2, intensity: 2.4, falloff: 1.2 },
  saturation: 0.1,
  contrast: 0.14,
};

export type Quality = "draft" | "preview" | "final";
const Q = {
  draft: { shadow: 1024, ao: "performance" as const, aoHalf: true, msaa: 0, dof: false, dpr: 0.5 },
  preview: { shadow: 2048, ao: "low" as const, aoHalf: true, msaa: 2, dof: true, dpr: 1 },
  final: { shadow: 4096, ao: "medium" as const, aoHalf: false, msaa: 4, dof: true, dpr: 1 },
};

// ---------------------------------------------------------------------------
// Sky dome: analytic gradient + sun glow. Deterministic, no textures.
// ---------------------------------------------------------------------------
const skyMaterial = (look: Look) =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE.Color(look.skyTop) },
      mid: { value: new THREE.Color(look.skyMid) },
      hor: { value: new THREE.Color(look.horizon) },
      gnd: { value: new THREE.Color(look.fog) },
      sun: { value: new THREE.Vector3(...look.sunDir).normalize() },
      sunCol: { value: new THREE.Color(look.sunColor) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz);
        vec4 p = projectionMatrix * viewMatrix * vec4((modelMatrix * vec4(position, 1.0)).xyz, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 gnd; uniform vec3 sun; uniform vec3 sunCol;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, h));
        c = mix(c, top, smoothstep(0.18, 0.75, h));
        c = mix(c, gnd, smoothstep(0.0, -0.08, h));
        float s = max(dot(d, sun), 0.0);
        c += sunCol * (pow(s, 900.0) * 6.0 + pow(s, 24.0) * 0.45 + pow(s, 4.0) * 0.12);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });

/** Image-based light built once from the same gradient: gives glass and metal something to reflect. */
const EnvFromSky: React.FC<{ look: Look }> = ({ look }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const envScene = new THREE.Scene();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), skyMaterial(look));
    envScene.add(sky);
    // a few soft "city glow" panels near the horizon so reflections are not empty
    const panel = new THREE.MeshBasicMaterial({ color: new THREE.Color(look.horizon).multiplyScalar(1.4), side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.6), panel);
      const a = (i / 6) * Math.PI * 2;
      m.position.set(Math.cos(a) * 8, 0.6, Math.sin(a) * 8);
      m.lookAt(0, 0.6, 0);
      envScene.add(m);
    }
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(envScene, 0.02);
    scene.environment = rt.texture;
    scene.environmentIntensity = look.envIntensity;
    return () => {
      scene.environment = null;
      rt.dispose();
      pm.dispose();
    };
  }, [gl, scene, look]);
  return null;
};

/** Sun + sky fill + fog + sky dome. `focus` keeps the shadow frustum tight around the action. */
export const Atmosphere: React.FC<{ look?: Look; focus: V3; shadowSize?: number; shadowExtent?: number; fog?: boolean; sunScale?: number }> = ({
  look = DUSK,
  focus,
  shadowSize = 2048,
  shadowExtent = 34,
  fog = true,
  sunScale = 1,
}) => {
  const { scene } = useThree();
  const sky = useMemo(() => skyMaterial(look), [look]);
  useLayoutEffect(() => () => sky.dispose(), [sky]);
  // One sun for the life of the stage: colour, intensity and shadow frustum are updated in place
  // (re-creating it would allocate a new shadow map every time the extent animates).
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight(look.sunColor, look.sunIntensity);
    l.castShadow = true;
    l.shadow.mapSize.set(shadowSize, shadowSize);
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.14;
    l.shadow.radius = 3;
    l.shadow.camera.near = 1;
    l.shadow.camera.far = 400;
    return l;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shadowSize]);
  useLayoutEffect(() => () => sun.shadow.map?.dispose(), [sun]);
  sun.color.set(look.sunColor);
  {
    const c = sun.shadow.camera;
    if (c.right !== shadowExtent) {
      c.left = -shadowExtent;
      c.right = shadowExtent;
      c.top = shadowExtent;
      c.bottom = -shadowExtent;
      c.updateProjectionMatrix();
    }
  }
  useLayoutEffect(() => {
    scene.fog = fog ? new THREE.FogExp2(look.fog, look.fogDensity) : null;
    scene.add(sun.target);
    return () => {
      scene.fog = null;
      scene.remove(sun.target);
    };
  }, [scene, look, sun, fog]);
  // Follow the focus point, snapped to shadow texels so shadows never shimmer between frames.
  const texel = (shadowExtent * 2) / shadowSize;
  const fx = Math.round(focus[0] / texel) * texel;
  const fz = Math.round(focus[2] / texel) * texel;
  const d = new THREE.Vector3(...look.sunDir).normalize().multiplyScalar(160);
  sun.position.set(fx + d.x, focus[1] + d.y, fz + d.z);
  sun.target.position.set(fx, focus[1], fz);
  sun.target.updateMatrixWorld();
  sun.intensity = look.sunIntensity * sunScale;
  return (
    <>
      <primitive object={sun} />
      <EnvFromSky look={look} />
      <hemisphereLight args={[look.hemiSky, look.hemiGround, look.hemiIntensity]} />
      <mesh material={sky} scale={900} frustumCulled={false} renderOrder={-1}>
        <sphereGeometry args={[1, 32, 16]} />
      </mesh>
    </>
  );
};

/** Depth of field whose range and bokeh animate in place (the stock component rebuilds the effect, and its render targets, whenever the range changes). */
const DOF: React.FC<{ focus: V3; focusRange: number; bokeh: number }> = ({ focus, focusRange, bokeh }) => {
  const initial = useMemo(() => ({ range: focusRange }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const ref = React.useRef<DepthOfFieldEffect>(null);
  useLayoutEffect(() => {
    const e = ref.current;
    if (!e) return;
    (e.cocMaterial as unknown as { worldFocusRange: number }).worldFocusRange = focusRange;
    e.bokehScale = bokeh;
    e.target?.set(...focus);
  });
  return <DepthOfField ref={ref} target={focus} worldFocusRange={initial.range} bokehScale={bokeh} />;
};

/** Post chain: AO → DOF → bloom → grade → filmic tone map → vignette. */
export const PostFX: React.FC<{ look?: Look; quality: Quality; focus?: V3; bokeh?: number; focusRange?: number; noAO?: boolean }> = ({
  look = DUSK,
  quality,
  focus,
  bokeh = 2.2,
  focusRange = 6,
  noAO = false,
}) => {
  const q = Q[quality];
  return (
    <EffectComposer multisampling={q.msaa} enableNormalPass={false}>
      {noAO ? <></> : <N8AO aoRadius={look.ao.radius} intensity={look.ao.intensity} distanceFalloff={look.ao.falloff} quality={q.ao} halfRes={q.aoHalf} depthAwareUpsampling />}
      {q.dof && focus ? <DOF focus={focus} focusRange={focusRange} bokeh={bokeh} /> : <></>}
      <Bloom mipmapBlur intensity={look.bloom.intensity} luminanceThreshold={look.bloom.threshold} luminanceSmoothing={look.bloom.smoothing} radius={look.bloom.radius} />
      <HueSaturation saturation={look.saturation} />
      <BrightnessContrast contrast={look.contrast} />
      <ToneMapping mode={ToneMappingMode.AGX} />
      <Vignette offset={0.28} darkness={0.55} />
    </EffectComposer>
  );
};

/** Camera driven purely by the frame: pass position/target/fov computed from useCurrentFrame(). */
export const CameraRig: React.FC<{ position: V3; target: V3; fov?: number; roll?: number }> = ({ position, target, fov = 35, roll = 0 }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(...position);
    cam.up.set(Math.sin(roll), Math.cos(roll), 0);
    cam.lookAt(...target);
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    cam.updateMatrixWorld();
  });
  return null;
};

/**
 * The 3D stage: a ThreeCanvas configured for film (shadows, linear workflow, no renderer tone mapping
 * because the post chain does it). Put world, characters, <Atmosphere/>, <CameraRig/> and <PostFX/> inside.
 */
export const Stage: React.FC<{ quality?: Quality; children: React.ReactNode; near?: number; far?: number }> = ({ quality = "preview", children, near = 0.1, far = 1200 }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={Q[quality].dpr}
      gl={{ antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true, stencil: false }}
      flat
      camera={{ fov: 35, near, far, position: [0, 2, 10] }}
      style={{ background: "#000" }}
    >
      {children}
    </ThreeCanvas>
  );
};

export const shadowSizeFor = (q: Quality) => Q[q].shadow;
