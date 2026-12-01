import { ContactShadows, Environment, Lightformer, PerformanceMonitor, Sparkles } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { easeInOutCubic, easeOutBack, easeOutCubic, segment } from '../../lib/capabilities.js';

/*
 * Bolo de casamento 3D feito só com geometria (sem arquivo de modelo para baixar):
 * andares com glacê texturizado, fita, pérolas peroladas, guirlandas de pérolas, rosas de açúcar
 * com folhas, alianças (uma com diamante) e brilho dourado no final.
 * O progresso do scroll chega por `progressRef.current.target` (0..1) e é suavizado aqui.
 */

const PLATE_HEIGHT = 0.07;
const TIER_HEIGHTS = [0.85, 0.74, 0.64, 0.58];
const DROP_HEIGHT = 6;

// ---------- Geometrias compartilhadas (criadas uma vez) ----------
// Pétala: um pedaço de esfera em forma de concha
const petalGeometry = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 0.7, 0, Math.PI * 0.55);
const budGeometry = new THREE.SphereGeometry(1, 16, 12);
const pearlGeometry = new THREE.SphereGeometry(0.042, 14, 10);
const smallPearlGeometry = new THREE.SphereGeometry(0.026, 10, 8);
const ringGeometry = new THREE.TorusGeometry(0.24, 0.036, 32, 128);
const diamondGeometry = new THREE.OctahedronGeometry(0.04, 0);
const leafGeometry = (() => {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.05, 0.04, 0.12, 0.05, 0.2, 0);
  shape.bezierCurveTo(0.12, -0.05, 0.05, -0.04, 0, 0);
  return new THREE.ShapeGeometry(shape, 8);
})();

/** Textura procedural de "buttercream": ruído fino + marcas horizontais de espátula. */
function createFrostingBump() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    const stroke = Math.sin(y * 0.35) * 10 + Math.sin(y * 0.09) * 14;
    for (let x = 0; x < size; x += 1) {
      const noise = Math.random() * 38;
      const value = 128 + stroke + noise - 19;
      const i = (y * size + x) * 4;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = value;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 1.5);
  return texture;
}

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
  return useMemo(() => {
    const bump = createFrostingBump();
    const flower = new THREE.Color(colors.flowers);
    return {
      frosting: new THREE.MeshPhysicalMaterial({
        color: colors.frosting,
        roughness: 0.68,
        bumpMap: bump,
        bumpScale: 0.6,
        sheen: 1,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color('#ffffff'),
        clearcoat: 0.05,
      }),
      ribbon: new THREE.MeshPhysicalMaterial({
        color: colors.ribbon,
        roughness: 0.38,
        metalness: 0.2,
        sheen: 0.8,
        sheenColor: new THREE.Color(colors.ribbon).offsetHSL(0, 0, 0.2),
      }),
      pearl: new THREE.MeshPhysicalMaterial({
        color: '#f6efe3',
        roughness: 0.18,
        metalness: 0.15,
        clearcoat: 1,
        iridescence: 0.9,
        iridescenceIOR: 1.35,
        iridescenceThicknessRange: [200, 600],
      }),
      plate: new THREE.MeshStandardMaterial({ color: '#e3dccf', roughness: 0.2, metalness: 0.9 }),
      gold: new THREE.MeshStandardMaterial({ color: '#dcb66f', roughness: 0.14, metalness: 1 }),
      diamond: new THREE.MeshPhysicalMaterial({ color: '#ffffff', emissive: '#dfe9ff', emissiveIntensity: 0.35, roughness: 0.02, metalness: 0.2, envMapIntensity: 4, clearcoat: 1, iridescence: 0.6 }),
      // três tons para as camadas da rosa: miolo mais escuro, pétalas de fora mais claras
      petals: [
        new THREE.MeshStandardMaterial({ color: flower.clone().offsetHSL(0, 0.05, -0.12), roughness: 0.55, side: THREE.DoubleSide }),
        new THREE.MeshStandardMaterial({ color: flower.clone().offsetHSL(0, 0, -0.04), roughness: 0.58, side: THREE.DoubleSide }),
        new THREE.MeshStandardMaterial({ color: flower.clone().offsetHSL(0, -0.05, 0.06), roughness: 0.6, side: THREE.DoubleSide }),
      ],
      leaf: new THREE.MeshStandardMaterial({ color: '#7d9a7f', roughness: 0.6, side: THREE.DoubleSide }),
    };
  }, [colors.frosting, colors.ribbon, colors.flowers]);
}

/** Pérolas instanciadas (um único draw call por grupo). `points` = lista de [x, y, z]. */
function Pearls({ points, geometry = pearlGeometry, material }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4();
    points.forEach(([x, y, z], i) => {
      matrix.setPosition(x, y, z);
      ref.current.setMatrixAt(i, matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [points]);
  return <instancedMesh ref={ref} args={[geometry, material, points.length]} castShadow />;
}

function ringPoints(radius, y, spacing = 0.088) {
  const count = Math.round((Math.PI * 2 * radius) / spacing);
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
  });
}

/** Guirlandas de pérolas penduradas em arcos ao redor do andar. */
function swagPoints(radius, topY, arcs = 8, perArc = 13, sag = 0.16) {
  const points = [];
  for (let a = 0; a < arcs; a += 1) {
    for (let j = 0; j <= perArc; j += 1) {
      const t = j / perArc;
      const angle = ((a + t) / arcs) * Math.PI * 2;
      points.push([Math.cos(angle) * radius, topY - 0.06 - Math.sin(Math.PI * t) * sag, Math.sin(angle) * radius]);
    }
  }
  return points;
}

function Tier({ tier, index, materials, window, smooth }) {
  const group = useRef(null);
  const decor = useRef(null);
  const { radius, height } = tier;

  const decorations = useMemo(
    () => ({
      base: ringPoints(radius + 0.01, 0.045),
      band: ringPoints(radius + 0.008, height * 0.3 + 0.085),
      swags: index % 2 === 1 ? swagPoints(radius + 0.012, height, Math.round(radius * 6), 12, height * 0.24) : null,
    }),
    [radius, height, index],
  );

  useFrame(() => {
    const p = smooth.current.value;
    const drop = easeOutBack(segment(p, ...window.drop));
    group.current.visible = p > window.drop[0];
    group.current.position.y = tier.y + (1 - drop) * DROP_HEIGHT;
    group.current.rotation.y = (1 - drop) * 1.4;
    const d = easeOutCubic(segment(p, ...window.decor));
    decor.current.scale.setScalar(0.0001 + d * 0.9999);
    decor.current.visible = d > 0;
  });

  return (
    <group ref={group} visible={false}>
      <mesh material={materials.frosting} position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, height, 128, 1]} />
      </mesh>
      {/* borda arredondada de glacê no topo */}
      <mesh material={materials.frosting} position={[0, height - 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[radius - 0.035, 0.05, 20, 128]} />
      </mesh>
      <group ref={decor}>
        <mesh material={materials.ribbon} position={[0, height * 0.3, 0]}>
          <cylinderGeometry args={[radius + 0.006, radius + 0.006, 0.11, 128, 1, true]} />
        </mesh>
        <Pearls points={decorations.base} material={materials.pearl} />
        <Pearls points={decorations.band} material={materials.pearl} />
        {decorations.swags && <Pearls points={decorations.swags} geometry={smallPearlGeometry} material={materials.pearl} />}
      </group>
    </group>
  );
}

/** Rosa de açúcar: miolo + três camadas de pétalas abrindo para fora + folhas. */
function Rose({ materials }) {
  const layers = [
    { count: 3, radius: 0.018, tilt: 0.25, size: 0.06, material: materials.petals[0] },
    { count: 5, radius: 0.045, tilt: 0.6, size: 0.085, material: materials.petals[1] },
    { count: 7, radius: 0.075, tilt: 1.0, size: 0.1, material: materials.petals[2] },
  ];
  return (
    <group>
      <mesh geometry={budGeometry} material={materials.petals[0]} position={[0, 0.045, 0]} scale={[0.035, 0.05, 0.035]} />
      {layers.map((layer, l) =>
        Array.from({ length: layer.count }, (_, i) => {
          const angle = (i / layer.count) * Math.PI * 2 + l * 0.6;
          return (
            <group key={`${l}-${i}`} rotation={[0, -angle, 0]}>
              <mesh
                geometry={petalGeometry}
                material={layer.material}
                position={[layer.radius, 0.03, 0]}
                rotation={[0, Math.PI / 2 + 0.35, Math.PI / 2 - layer.tilt]}
                scale={[layer.size, layer.size * 1.15, layer.size * 0.55]}
                castShadow
              />
            </group>
          );
        }),
      )}
      {[0.4, 2.6, 4.6].map((angle) => (
        <mesh
          key={angle}
          geometry={leafGeometry}
          material={materials.leaf}
          position={[Math.cos(angle) * 0.09, 0.005, Math.sin(angle) * 0.09]}
          rotation={[-Math.PI / 2 + 0.25, 0, -angle]}
          scale={1.1}
        />
      ))}
    </group>
  );
}

function Flowers({ tiers, materials, window, smooth }) {
  const refs = useRef([]);
  const placements = useMemo(() => {
    const list = [];
    // cascata de rosas descendo pela frente do bolo
    tiers.forEach((tier, i) => {
      const top = tier.y + tier.height;
      const base = 0.5 + i * 0.4;
      [0, 0.3].forEach((offset, k) => {
        const angle = base + offset;
        list.push({
          position: [Math.cos(angle) * (tier.radius + 0.02), top - 0.02, Math.sin(angle) * (tier.radius + 0.02)],
          rotation: [0.55, -angle + Math.PI / 2, 0],
          scale: k === 0 ? 1.15 : 0.9,
        });
      });
    });
    // buquê no topo
    const last = tiers[tiers.length - 1];
    const top = last.y + last.height + 0.03;
    [0.3, 2.4, 4.4].forEach((angle) =>
      list.push({
        position: [Math.cos(angle) * last.radius * 0.5, top, Math.sin(angle) * last.radius * 0.5],
        rotation: [0, angle, 0],
        scale: 1.25,
      }),
    );
    return list;
  }, [tiers]);

  useFrame(() => {
    const p = smooth.current.value;
    const [a, b] = window;
    refs.current.forEach((flower, i) => {
      if (!flower) return;
      const stagger = (i / placements.length) * (b - a) * 0.6;
      const t = easeOutBack(segment(p, a + stagger, a + stagger + (b - a) * 0.4));
      flower.scale.setScalar(Math.max(0.0001, t) * placements[i].scale);
      flower.visible = t > 0;
    });
  });

  return placements.map((placement, i) => (
    <group key={i} ref={(node) => (refs.current[i] = node)} position={placement.position} rotation={placement.rotation}>
      <Rose materials={materials} />
    </group>
  ));
}

function Rings({ topY, materials, window, smooth }) {
  const group = useRef(null);
  const sparkle = useRef(null);
  useFrame((state) => {
    const p = smooth.current.value;
    const t = easeOutCubic(segment(p, ...window));
    group.current.visible = t > 0;
    group.current.position.y = topY + 0.46 + (1 - t) * 3 + Math.sin(state.clock.elapsedTime * 1.2) * 0.02 * t;
    group.current.rotation.y = state.clock.elapsedTime * 0.45 + (1 - t) * 3;
    sparkle.current.visible = t > 0.6;
  });
  return (
    <>
      <group ref={group} visible={false}>
        <mesh geometry={ringGeometry} material={materials.gold} position={[-0.13, 0, 0]} rotation={[0, 0.35, 0.15]} castShadow />
        <group position={[0.13, 0.02, 0]} rotation={[0, -0.35, -0.15]}>
          <mesh geometry={ringGeometry} material={materials.gold} castShadow />
          <mesh geometry={diamondGeometry} material={materials.diamond} position={[0, 0.262, 0]} scale={[1, 1.2, 1]} />
        </group>
      </group>
      {/* poeira dourada no final */}
      <group ref={sparkle} visible={false}>
        <Sparkles count={70} scale={[3.6, 3.4, 3.6]} position={[0, topY * 0.7, 0]} size={2.6} speed={0.35} opacity={0.85} color="#e9cd92" />
      </group>
    </>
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
  const plateRadius = tiers[0].radius + 0.42;

  return (
    <>
      <Rig progressRef={progressRef} smooth={smooth} cakeHeight={cakeHeight} plateRadius={plateRadius} />
      {/* prato com borda dourada */}
      <mesh material={materials.plate} position={[0, PLATE_HEIGHT / 2, 0]} receiveShadow>
        <cylinderGeometry args={[plateRadius - 0.04, plateRadius, PLATE_HEIGHT, 128]} />
      </mesh>
      <mesh material={materials.gold} position={[0, PLATE_HEIGHT, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[plateRadius - 0.04, 0.018, 12, 128]} />
      </mesh>
      {tiers.map((tier, i) => (
        <Tier key={i} index={i} tier={tier} materials={materials} window={timeline.tiers[i]} smooth={smooth} />
      ))}
      <Flowers tiers={tiers} materials={materials} window={timeline.flowers} smooth={smooth} />
      <Rings topY={cakeHeight} materials={materials} window={timeline.topper} smooth={smooth} />
    </>
  );
}

export default function CakeScene({ tierCount, colors, timeline, progressRef, active }) {
  // Qualidade adaptativa: se o aparelho não sustenta a taxa de quadros, reduz a resolução.
  const [dpr, setDpr] = useState(1.5);

  return (
    <Canvas
      shadows
      dpr={dpr}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 32, near: 0.1, far: 60, position: [0, 4, 9] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <PerformanceMonitor onIncline={() => setDpr(Math.min(2, window.devicePixelRatio))} onDecline={() => setDpr(1)} flipflops={3} onFallback={() => setDpr(1)} />

      <ambientLight intensity={0.3} />
      <hemisphereLight args={['#fff8ee', '#d8cdbd', 0.55]} />
      <directionalLight
        position={[3.5, 7, 4]}
        intensity={1.9}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-radius={4}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={5}
        shadow-camera-bottom={-2}
      />
      <directionalLight position={[-4, 3, -3]} intensity={0.6} color="#ffe3cc" />
      <pointLight position={[0, 5, 3]} intensity={6} distance={9} color="#fff2dc" />

      {/* Ambiente de estúdio gerado localmente (reflexos no ouro, pérolas e diamante, sem baixar HDR) */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -6]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={2} position={[-6, 2, 1]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[6, 2, 1]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#ffe9d6" />
        <Lightformer form="circle" intensity={5} position={[0, 8, 2]} rotation-x={Math.PI / 2} scale={3} />
        <Lightformer form="ring" intensity={2} position={[2, 3, 6]} scale={2} color="#fff4e0" />
      </Environment>

      <Cake tierCount={tierCount} colors={colors} timeline={timeline} progressRef={progressRef} />
      <ContactShadows position={[0, 0.001, 0]} opacity={0.45} scale={9} blur={2.8} far={4} resolution={512} color="#3b2f28" />
    </Canvas>
  );
}
