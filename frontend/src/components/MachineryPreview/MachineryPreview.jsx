import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  useGLTF,
  Environment,
  Lightformer,
  ContactShadows,
} from "@react-three/drei";
import * as THREE from "three";
import {
  EXCAVATOR_URL,
  TRUCK_URL,
  TRUCK_SCALE,
  TRUCK_POS,
  BED,
  DIRT,
  CYCLE,
  samplePose,
  makeMound,
  buildRig,
  applyPose,
} from "./MachineryRig";

/**
 * MasinePrikaz3D — 3D prikaz preporuke iz upitnika.
 *   bager:  true/false     kamion: true/false
 *   teret:  boja tereta u sanduku (null = prazan)
 *
 * bager + kamion → bager kopa i tovari kamion, kamion se puni
 * samo bager     → bager kopa i istresa zemlju na stranu
 * samo kamion    → kamion (sa materijalom ako se dovozi)
 */

const reduceMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// gomila iz koje bager kopa (ispred bagera)
const DIG_PILE = { pos: [0.135, 0, 15], r: [5, 1.8, 4.5] };
// gde bager istresa kad nema kamiona (desno od bagera)
const SPOIL = { pos: [9.2, 0, -0.2], r: [2.4, 1.3, 2.2] };
const LOADS_TO_FULL = 3;

function Excavator({ mode }) {
  const { scene } = useGLTF(EXCAVATOR_URL);
  const rig = useMemo(() => buildRig(scene), [scene]);
  const pose = useMemo(() => [0, 0, 0, 0], []);
  const t = useRef(1.5);

  useFrame((_, dt) => {
    if (!reduceMotion) t.current += Math.min(dt, 0.05);
    const tc = reduceMotion ? 4.6 : t.current % CYCLE;
    samplePose(tc, pose);
    if (mode === "dig") pose[0] = -pose[0]; // istresa desno umesto u kamion
    applyPose(rig, pose);
    rig.dirt.visible = tc > 2.2 && tc < 7.45;
    rig.dirt.scale.setScalar(1);
  });

  return <primitive object={rig.root} />;
}

function Truck({ position, teret, grows }) {
  const { scene } = useGLTF(TRUCK_URL);
  const model = useMemo(() => scene.clone(true), [scene]);
  const heap = useRef(null);
  const geo = useMemo(() => makeMound(2.4, 0.9, 1.05), []);
  const t = useRef(1.5);

  useFrame((_, dt) => {
    if (!heap.current) return;
    if (!grows) {
      heap.current.visible = !!teret;
      heap.current.scale.y = 1;
      return;
    }
    if (!reduceMotion) t.current += Math.min(dt, 0.05);
    // posle svake istresene kašike (~7,6 s u ciklusu) teret poraste
    const cycles = Math.floor((t.current - 7.6) / CYCLE) + 1;
    const n =
      ((cycles % (LOADS_TO_FULL + 1)) + LOADS_TO_FULL + 1) %
      (LOADS_TO_FULL + 1);
    const target = n / LOADS_TO_FULL;
    const cur = heap.current.userData.f ?? 0;
    const f =
      target < cur ? target : cur + (target - cur) * Math.min(1, dt * 4);
    heap.current.userData.f = f;
    heap.current.visible = f > 0.02;
    heap.current.scale.set(0.6 + 0.4 * f, Math.max(f, 0.02), 0.85 + 0.15 * f);
  });

  return (
    <group
      position={position}
      rotation={[0, -Math.PI / 2, 0]}
      scale={TRUCK_SCALE}
    >
      <primitive object={model} />
      <mesh
        ref={heap}
        geometry={geo}
        position={[BED.cx, BED.floor + 0.25, 0]}
        visible={false}
      >
        <meshStandardMaterial color={teret || DIRT} roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function Mound({ pos, r }) {
  const geo = useMemo(() => makeMound(...r, 48), [r]);
  return (
    <mesh geometry={geo} position={pos}>
      <meshStandardMaterial color={DIRT} roughness={1} flatShading />
    </mesh>
  );
}

// kamera polako kruži; udaljava se na uskim ekranima
function CameraRig({ target, dist, az, el = 0.32 }) {
  const { camera, size } = useThree();
  const tgt = useMemo(() => new THREE.Vector3(...target), [target]);
  useFrame(({ clock }) => {
    const aspect = size.width / Math.max(1, size.height);
    const fit = aspect < 1.6 ? Math.min(2.2, 1.6 / aspect) : 1;
    const d = dist * fit;
    const a =
      az + (reduceMotion ? 0 : Math.sin(clock.elapsedTime * 0.15) * 0.22);
    camera.position.set(
      tgt.x + Math.sin(a) * Math.cos(el) * d,
      tgt.y + Math.sin(el) * d,
      tgt.z + Math.cos(a) * Math.cos(el) * d,
    );
    camera.lookAt(tgt);
  });
  return null;
}

// kadrovi provereni za sve faze animacije (i na krajevima kruženja kamere)
const KADRAR = {
  load: { target: [-4, 5.2, 1], dist: 41, az: 0.6 },
  dig: { target: [3.5, 4.8, 4], dist: 33, az: 0.55 },
  truck: { target: [0, 2.4, -2.6], dist: 26, az: 1.05 },
};

export default function MasinePrikaz3D({ bager, kamion, teret = null }) {
  const mode = bager && kamion ? "load" : bager ? "dig" : "truck";
  const cam = KADRAR[mode];

  return (
    <Canvas
      className="up-canvas"
      dpr={[1, 1.5]}
      camera={{ fov: 30, near: 0.5, far: 300, position: [20, 16, 40] }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
      }}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[12, 22, 14]} intensity={2.2} />
      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={3}
          position={[0, 12, 0]}
          rotation-x={Math.PI / 2}
          scale={[30, 30, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[-16, 5, 8]}
          rotation-y={Math.PI / 2}
          scale={[14, 6, 1]}
        />
        <Lightformer
          form="ring"
          color="#ffcc00"
          intensity={1.5}
          position={[0, 3, 24]}
          scale={8}
        />
      </Environment>

      <Suspense fallback={null}>
        {bager && <Excavator mode={mode} />}
        {bager && <Mound {...DIG_PILE} />}
        {mode === "dig" && <Mound {...SPOIL} />}
        {kamion && (
          <Truck
            position={mode === "truck" ? [0, 0, -4.4] : TRUCK_POS.toArray()}
            teret={mode === "load" ? DIRT : teret}
            grows={mode === "load"}
          />
        )}
      </Suspense>

      <ContactShadows
        position={[0, 0.01, 0]}
        scale={70}
        blur={2.4}
        far={14}
        opacity={0.65}
        resolution={512}
      />
      <CameraRig {...cam} />
    </Canvas>
  );
}

useGLTF.preload(EXCAVATOR_URL);
useGLTF.preload(TRUCK_URL);
