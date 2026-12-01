"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { PRESETS, sceneState, THREAD_COLORS } from "./store";
import { fabricFragment, fabricVertex, threadFragment, threadVertex } from "./shaders";

/** Amortissement indépendant de la cadence d'images. */
const damp = (a: number, b: number, lambda: number, dt: number) => THREE.MathUtils.damp(a, b, lambda, dt);

function Threads({ segments }: { segments: number }) {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1, segments, 1), [segments]);
  const materials = useMemo(
    () =>
      THREAD_COLORS.map(
        (c, i) =>
          new THREE.ShaderMaterial({
            vertexShader: threadVertex,
            fragmentShader: threadFragment,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            uniforms: {
              uTime: { value: 0 },
              uMorph: { value: 0 },
              uWidth: { value: 0.07 },
              uPhase: { value: i * 1.7 + 0.4 },
              uIndex: { value: i },
              uHighlight: { value: 0 },
              uSpread: { value: 1 },
              uMotion: { value: 1 },
              uReveal: { value: 0 },
              uDim: { value: 0 },
              uAlpha: { value: 1 },
              uWidthMul: { value: 1 },
              uHalo: { value: 0 },
              uColor: { value: new THREE.Color(c) },
            },
          }),
      ),
    [],
  );

  // Halo : même fil, trois fois plus large, en mélange additif. Les uniformes animés sont partagés.
  const halos = useMemo(
    () =>
      materials.map((m) => {
        const h = m.clone();
        h.uniforms = { ...m.uniforms, uWidthMul: { value: 3.2 }, uHalo: { value: 1 } };
        h.blending = THREE.AdditiveBlending;
        return h;
      }),
    [materials],
  );

  useEffect(() => () => { geometry.dispose(); materials.forEach((m) => m.dispose()); halos.forEach((m) => m.dispose()); }, [geometry, materials, halos]);

  const start = useRef<number | null>(null);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const p = PRESETS[sceneState.key];
    const t = state.clock.elapsedTime;
    if (start.current === null) start.current = t;
    // Les fils se dessinent à l'arrivée (2,4 s), avec un léger décalage entre eux.
    const intro = sceneState.reducedMotion ? 1 : Math.min(1, (t - start.current) / 2.4);

    materials.forEach((m, i) => {
      const u = m.uniforms;
      u.uTime.value = t;
      u.uMotion.value = sceneState.reducedMotion ? 0 : 1;
      u.uMorph.value = damp(u.uMorph.value, p.morph, 1.6, d);
      u.uSpread.value = damp(u.uSpread.value, p.spread, 1.6, d);
      u.uHighlight.value = damp(u.uHighlight.value, p.highlight === i ? 1 : 0, 3, d);
      u.uAlpha.value = damp(u.uAlpha.value, p.alpha, 2.2, d);
      u.uDim.value = damp(u.uDim.value, p.highlight >= 0 ? 1 : 0, 3, d);
      const ri = THREE.MathUtils.clamp(intro * 1.25 - i * 0.08, 0, 1);
      u.uReveal.value = 1 - Math.pow(1 - ri, 3);
    });

    if (group.current) {
      const g = group.current;
      g.position.x = damp(g.position.x, p.x + sceneState.pointerX * 0.25, 1.8, d);
      g.position.y = damp(g.position.y, p.y + sceneState.pointerY * 0.15, 1.8, d);
      g.rotation.y = damp(g.rotation.y, sceneState.pointerX * 0.12, 2, d);
    }
  });

  return (
    <group ref={group}>
      {halos.map((m, i) => (
        <mesh key={`h${i}`} geometry={geometry} material={m} renderOrder={2} frustumCulled={false} />
      ))}
      {materials.map((m, i) => (
        <mesh key={i} geometry={geometry} material={m} renderOrder={3 + i} frustumCulled={false} />
      ))}
    </group>
  );
}

function Fabric() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: fabricVertex,
        fragmentShader: fabricFragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uFill: { value: 0 },
          uOpacity: { value: 0.1 },
          uC0: { value: new THREE.Color(THREAD_COLORS[0]) },
          uC1: { value: new THREE.Color(THREAD_COLORS[1]) },
          uC2: { value: new THREE.Color(THREAD_COLORS[2]) },
          uC3: { value: new THREE.Color(THREAD_COLORS[3]) },
        },
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  useFrame((_, dt) => {
    material.uniforms.uFill.value = damp(material.uniforms.uFill.value, PRESETS[sceneState.key].fabric, 1.2, Math.min(dt, 0.05));
  });
  return (
    <mesh position={[0, -0.5, -5]} renderOrder={1} material={material}>
      <planeGeometry args={[24, 14]} />
    </mesh>
  );
}

function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 22;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((state) => {
    if (!ref.current || sceneState.reducedMotion) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.012;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.2;
  });
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial size={0.035} color="#e7b98d" transparent opacity={0.4} depthWrite={false} sizeAttenuation />
    </points>
  );
}

function CameraRig() {
  const { camera } = useThree();
  useFrame((_, dt) => {
    camera.position.z = damp(camera.position.z, PRESETS[sceneState.key].camZ, 1.2, Math.min(dt, 0.05));
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function WeaveScene({ lite }: { lite: boolean }) {
  return (
    <Canvas
      dpr={[1, lite ? 1.5 : 2]}
      gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 9], fov: 40, near: 0.1, far: 60 }}
      aria-hidden="true"
    >
      <CameraRig />
      <Fabric />
      <Dust count={lite ? 220 : 520} />
      <Threads segments={lite ? 180 : 360} />
    </Canvas>
  );
}
