import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";

export type InstanceWriter = (i: number, set: { matrix: (m: THREE.Matrix4) => void; color: (c: THREE.Color | string) => void; attr: (name: string, ...v: number[]) => void }) => void;

/**
 * One draw call for many copies of a mesh. `write` is called for every instance whenever `deps`
 * change — pass the frame in deps for animated instances (vehicles, crowds), or nothing for static ones.
 */
export const Instanced: React.FC<{
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  count: number;
  write: InstanceWriter;
  deps?: unknown[];
  attributes?: Record<string, number>; // per-instance float attributes: name → item size
  colors?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
}> = ({ geometry, material, count, write, deps = [], attributes, colors = false, castShadow = true, receiveShadow = true }) => {
  const mesh = useMemo(() => {
    const g = attributes ? geometry.clone() : geometry;
    if (attributes) for (const [name, size] of Object.entries(attributes)) g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(count * size), size));
    const m = new THREE.InstancedMesh(g, material, Math.max(1, count));
    m.count = count;
    if (colors) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, count) * 3), 3);
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    m.frustumCulled = false;
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geometry, material, count, colors, castShadow, receiveShadow]);
  const tmp = useMemo(() => new THREE.Color(), []);
  useLayoutEffect(() => {
    let idx = 0;
    const set = {
      matrix: (mm: THREE.Matrix4) => mesh.setMatrixAt(idx, mm),
      color: (c: THREE.Color | string) => mesh.setColorAt(idx, typeof c === "string" ? tmp.set(c) : c),
      attr: (name: string, ...v: number[]) => {
        const a = mesh.geometry.getAttribute(name) as THREE.InstancedBufferAttribute;
        for (let k = 0; k < v.length; k++) (a.array as Float32Array)[idx * a.itemSize + k] = v[k];
        a.needsUpdate = true;
      },
    };
    for (idx = 0; idx < count; idx++) write(idx, set);
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mesh, count, ...deps]);
  return <primitive object={mesh} />;
};
