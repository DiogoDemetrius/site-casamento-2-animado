import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { easeInOutCubic, easeOutBack, easeOutCubic, segment } from '../../lib/capabilities.js';

/*
 * Bolo de casamento 3D feito só com geometria (sem arquivo de modelo):
 * andares, fita, pérolas, flores e um par de alianças no topo.
 * O progresso do scroll chega por `progressRef.current.target` (0..1) e é suavizado aqui.
 */

const PLATE_HEIGHT = 0.07;
const TIER_HEIGHTS = [0.85, 0.74, 0.64, 0.58];
const DROP_HEIGHT = 6;

// Geometrias compartilhadas (criadas uma vez)
const petalGeometry = new THREE.SphereGeometry(1, 16, 12);
const sphereGeometry = new THREE.SphereGeometry(1, 16, 12);
const pearlGeometry = new THREE.SphereGeometry(0.042, 12, 10);
const ringGeometry = new THREE.TorusGeometry(0.24, 0.038, 24, 96);

function buildTiers(count) {
  const base = 1.5;
  const step = count > 3 ? 0.3 : 0.38;
  let y = PLATE_HEIGHT;
  return Array.from({ length: count }, (_, i) => {
    const height = TIER_HEIGHTS[i] ?? 0.55;
    const tier = { radius: base - i * step, height, y };
    y += height;
    return tier;
  });
}

function useMaterials(colors) {
  return useMemo(
    () => ({
      frosting: new THREE.MeshPhysicalMaterial({
        color: colors.frosting,
        roughness: 0.62,
        sheen: 1,
        sheenRoughness: 0.55,
        sheenColor: new THREE.Color('#ffffff'),
        clearcoat: 0.08,
      }),
      ribbon: new THREE.MeshStandardMaterial({ color: colors.ribbon, roughness: 0.42, metalness: 0.15 }),
      pearl: new THREE.MeshPhysicalMaterial({ color: '#f4ecdf', roughness: 0.22, metalness: 0.25, clearcoat: 0.6 }),
      plate: new THREE.MeshStandardMaterial({ color: '#dcd9d2', roughness: 0.22, metalness: 0.85 }),
      gold: new THREE.MeshStandardMaterial({ color: '#d8b46f', roughness: 0.16, metalness: 1 }),
      petal: new THREE.MeshStandardMaterial({ color: colors.flowers, roughness: 0.65, side: THREE.DoubleSide }),
      leaf: new THREE.MeshStandardMaterial({ color: '#7f9a82', roughness: 0.7 }),
    }),
    [colors.frosting, colors.ribbon, colors.flowers],
  );
}

/** Anel de pérolas em volta de um andar (instanciado: um único draw call). */
function PearlRing({ radius, y, material }) {
  const ref = useRef(null);
  const count = Math.round((Math.PI * 2 * radius) / 0.088);
  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2;
      matrix.setPosition(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      ref.current.setMatrixAt(i, matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [count, radius, y]);
  return <instancedMesh ref={ref} args={[pearlGeometry, material, count]} castShadow />;
}

function Tier({ tier, materials, window, smooth }) {
  const group = useRef(null);
  const decor = useRef(null);

  useFrame(() => {
    const p = smooth.current.value;
    const drop = easeOutBack(segment(p, ...window.drop));
    group.current.visible = p > window.drop[0];
    group.current.position.y = tier.y + (1 - drop) * DROP_HEIGHT;
    group.current.rotation.y = (1 - drop) * 1.4;
    const d = easeOutCubic(segment(p, ...window.decor));
    decor.current.scale.set(1, 1, 1).multiplyScalar(0.0001 + d * 0.9999);
    decor.current.visible = d > 0;
  });

  const { radius, height } = tier;
  return (
    <group ref={group} visible={false}>
      <mesh material={materials.frosting} position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, height, 96, 1]} />
      </mesh>
      {/* borda de glacê no topo */}
      <mesh material={materials.frosting} position={[0, height - 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius - 0.035, 0.045, 16, 96]} />
      </mesh>
      <group ref={decor}>
        <mesh material={materials.ribbon} position={[0, height * 0.3, 0]}>
          <cylinderGeometry args={[radius + 0.006, radius + 0.006, 0.11, 96, 1, true]} />
        </mesh>
        <PearlRing radius={radius + 0.01} y={0.045} material={materials.pearl} />
        <PearlRing radius={radius + 0.008} y={height * 0.3 + 0.085} material={materials.pearl} />
      </group>
    </group>
  );
}

function Flower({ position, rotation, scale, materials }) {
  const petals = 6;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {Array.from({ length: petals }, (_, i) => {
        const angle = (i / petals) * Math.PI * 2;
        return (
          <mesh
            key={i}
            geometry={petalGeometry}
            material={materials.petal}
            position={[Math.cos(angle) * 0.1, 0.02, Math.sin(angle) * 0.1]}
            rotation={[0.35, -angle, 0]}
            scale={[0.12, 0.035, 0.075]}
            castShadow
          />
        );
      })}
      <mesh geometry={sphereGeometry} material={materials.gold} position={[0, 0.045, 0]} scale={0.045} />
      <mesh geometry={petalGeometry} material={materials.leaf} position={[0.17, -0.01, 0.05]} rotation={[0.2, 0.4, 0]} scale={[0.11, 0.02, 0.05]} />
    </group>
  );
}

function Flowers({ tiers, materials, window, smooth }) {
  const refs = useRef([]);
  const placements = useMemo(() => {
    const list = [];
    tiers.forEach((tier, i) => {
      const top = tier.y + tier.height;
      const base = 0.55 + i * 0.42;
      for (const offset of [0, 0.32]) {
        const angle = base + offset;
        list.push({
          position: [Math.cos(angle) * (tier.radius + 0.02), top - 0.03, Math.sin(angle) * (tier.radius + 0.02)],
          rotation: [0.6, -angle, 0],
          scale: 1 + (offset ? -0.15 : 0.1),
        });
      }
    });
    const last = tiers[tiers.length - 1];
    const top = last.y + last.height + 0.02;
    [0, 2.1, 4.2].forEach((angle) =>
      list.push({
        position: [Math.cos(angle) * last.radius * 0.45, top, Math.sin(angle) * last.radius * 0.45],
        rotation: [0, angle, 0],
        scale: 0.95,
      }),
    );
    return list;
  }, [tiers]);

  useFrame(() => {
    const p = smooth.current.value;
    refs.current.forEach((flower, i) => {
      if (!flower) return;
      const [a, b] = window;
      const stagger = (i / placements.length) * (b - a) * 0.6;
      const t = easeOutBack(segment(p, a + stagger, a + stagger + (b - a) * 0.4));
      flower.scale.setScalar(Math.max(0.0001, t) * placements[i].scale);
      flower.visible = t > 0;
    });
  });

  return placements.map((placement, i) => (
    <group key={i} ref={(node) => (refs.current[i] = node)} position={placement.position} rotation={placement.rotation}>
      <Flower position={[0, 0, 0]} rotation={[0, 0, 0]} scale={1} materials={materials} />
    </group>
  ));
}

function Rings({ topY, materials, window, smooth }) {
  const group = useRef(null);
  useFrame((state) => {
    const p = smooth.current.value;
    const t = easeOutCubic(segment(p, ...window));
    group.current.visible = t > 0;
    group.current.position.y = topY + 0.42 + (1 - t) * 3;
    group.current.rotation.y = state.clock.elapsedTime * 0.5 + (1 - t) * 3;
  });
  return (
    <group ref={group} visible={false}>
      <mesh geometry={ringGeometry} material={materials.gold} position={[-0.13, 0, 0]} rotation={[0, 0.35, 0.15]} castShadow />
      <mesh geometry={ringGeometry} material={materials.gold} position={[0.13, 0.02, 0]} rotation={[0, -0.35, -0.15]} castShadow />
    </group>
  );
}

/** Suaviza o scroll e conduz a câmera numa órbita lenta enquanto o bolo cresce. */
function Rig({ progressRef, smooth, cakeHeight, plateRadius }) {
  useFrame((state, delta) => {
    const s = smooth.current;
    s.value = THREE.MathUtils.damp(s.value, progressRef.current.target, 4.5, Math.min(delta, 0.1));
    const p = easeInOutCubic(s.value);

    const { width, height } = state.size;
    const aspect = width / height;
    const portrait = aspect < 0.85;
    const tanV = Math.tan(THREE.MathUtils.degToRad(state.camera.fov / 2));

    // Distância mínima para o prato caber na largura da tela (essencial no celular, em pé).
    const fit = (plateRadius * 1.12) / (tanV * aspect);
    const base = THREE.MathUtils.lerp(10.4, 10, p);
    const distance = Math.max(base, fit);

    // No celular, o cartão da história fica embaixo: sobe o bolo um pouco na tela.
    const visibleHeight = 2 * distance * tanV;
    const shift = portrait ? visibleHeight * 0.07 : 0;
    const targetY = THREE.MathUtils.lerp(0.6, cakeHeight * 0.62, p) - shift;
    const cameraY = THREE.MathUtils.lerp(4.2, 3.0, p) + (distance - base) * 0.22;
    const angle = -0.55 + p * Math.PI * 0.85;

    state.camera.position.set(Math.sin(angle) * distance, cameraY, Math.cos(angle) * distance);
    state.camera.lookAt(0, targetY, 0);

    // No computador, o cartão fica à esquerda: desloca o desenho para a direita.
    const offsetX = aspect > 1.2 ? -width * 0.14 : 0;
    if (state.camera.view?.offsetX !== offsetX || state.camera.view?.fullWidth !== width) {
      if (offsetX) state.camera.setViewOffset(width, height, offsetX, 0, width, height);
      else state.camera.clearViewOffset();
    }
  });
  return null;
}

function Cake({ tierCount, colors, timeline, progressRef }) {
  const materials = useMaterials(colors);
  const tiers = useMemo(() => buildTiers(tierCount), [tierCount]);
  const smooth = useRef({ value: 0 });
  const last = tiers[tiers.length - 1];
  const cakeHeight = last.y + last.height;

  return (
    <>
      <Rig progressRef={progressRef} smooth={smooth} cakeHeight={cakeHeight} plateRadius={tiers[0].radius + 0.42} />
      {/* base (prato de bolo) */}
      <mesh material={materials.plate} position={[0, PLATE_HEIGHT / 2, 0]} receiveShadow>
        <cylinderGeometry args={[tiers[0].radius + 0.38, tiers[0].radius + 0.42, PLATE_HEIGHT, 96]} />
      </mesh>
      {tiers.map((tier, i) => (
        <Tier key={i} tier={tier} materials={materials} window={timeline.tiers[i]} smooth={smooth} />
      ))}
      <Flowers tiers={tiers} materials={materials} window={timeline.flowers} smooth={smooth} />
      <Rings topY={cakeHeight} materials={materials} window={timeline.topper} smooth={smooth} />
    </>
  );
}

export default function CakeScene({ tierCount, colors, timeline, progressRef, active }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 32, near: 0.1, far: 60, position: [0, 4, 9] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.35} />
      <hemisphereLight args={['#fff8ee', '#d8cdbd', 0.6]} />
      <directionalLight
        position={[3.5, 7, 4]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={5}
        shadow-camera-bottom={-2}
      />
      <directionalLight position={[-4, 3, -3]} intensity={0.5} color="#ffe3cc" />

      {/* Ambiente de estúdio gerado localmente (reflexos no ouro e nas pérolas, sem baixar HDR) */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -6]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={2} position={[-6, 2, 1]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[6, 2, 1]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#ffe9d6" />
        <Lightformer form="circle" intensity={4} position={[0, 8, 2]} rotation-x={Math.PI / 2} scale={3} />
      </Environment>

      <Cake tierCount={tierCount} colors={colors} timeline={timeline} progressRef={progressRef} />
      <ContactShadows position={[0, 0.001, 0]} opacity={0.42} scale={9} blur={2.6} far={4} resolution={512} color="#3b2f28" />
    </Canvas>
  );
}
