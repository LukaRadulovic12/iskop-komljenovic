import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  useGLTF,
  Environment,
  Lightformer,
  View,
  PerspectiveCamera,
} from "@react-three/drei";
import * as THREE from "three";
import "./PricesAndOffersOffersSection.css";

const EXCAVATOR_URL = "/models/excavator.glb";
const TRUCK_URL = "/models/truck.glb";
const TRUCK_CARDS = 3; // koliko poslednjih kartica prikazuje kamion
const DAY_WITH_OPERATOR = 42000; // za računanje uštede kod višednevnih ponuda

// Ovde menjaš pakete
const PACKAGES = [
  {
    tag: "Kratak posao",
    title: "Dolazak + 3 sata rada",
    price: 18000,
    features: ["Dolazak mašine", "3 sata rada"],
  },
  {
    tag: "Pola dana",
    title: "Dolazak + 5 sati rada",
    price: 28000,
    features: ["Dolazak mašine", "5 sati rada"],
  },
  {
    tag: "Ceo dan",
    title: "Ceo dan – samo mašina",
    price: 32000,
    features: ["Mašina ceo dan"],
  },
  {
    tag: "Ceo dan",
    title: "Ceo dan sa rukovaocem",
    price: 40000,
    features: ["Mašina ceo dan", "Rukovalac uključen"],
    badge: "Najtraženije",
  },
  {
    tag: "Ponuda",
    title: "2 cela dana sa rukovaocem",
    price: 76000,
    days: 2,
    features: ["Mašina 2 cela dana", "Rukovalac uključen"],
  },
  {
    tag: "Ponuda",
    title: "3 cela dana sa rukovaocem",
    price: 108000,
    days: 3,
    features: ["Mašina 3 cela dana", "Rukovalac uključen"],
    badge: "Najbolja vrednost",
  },
];

// isti paketi dva puta → 12 kartica
const CARDS = [...PACKAGES, ...PACKAGES];

const fmt = (n) => n.toLocaleString("sr-RS");

const reduceMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ */
/* Meka senka ispod bagera (jeftinija od pravih senki)                */
/* ------------------------------------------------------------------ */
let shadowTexture = null;
function getShadowTexture() {
  if (!shadowTexture) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(11, 11, 12, 0.6)");
    grd.addColorStop(1, "rgba(11, 11, 12, 0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    shadowTexture = new THREE.CanvasTexture(c);
  }
  return shadowTexture;
}

/* ------------------------------------------------------------------ */
/* Jedna mašina (bager ili kamion) koja se okreće                     */
/* ------------------------------------------------------------------ */
function SpinningModel({ url, startAngle = 0 }) {
  const { scene } = useGLTF(url);
  const group = useRef(null);

  // kopija modela, smanjena na istu veličinu i postavljena na "pod"
  const { model, scale, offset } = useMemo(() => {
    const m = scene.clone(true);
    const box = new THREE.Box3().setFromObject(m);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const center = box.getCenter(new THREE.Vector3());
    return {
      model: m,
      scale: 1 / sphere.radius,
      offset: [-center.x, -box.min.y, -center.z],
    };
  }, [scene]);

  useFrame((_, dt) => {
    if (!group.current || reduceMotion) return;
    group.current.rotation.y += Math.min(dt, 0.1) * 0.5; // pun krug za ~12 sekundi
  });

  return (
    <>
      <group ref={group} rotation={[0, startAngle, 0]} scale={scale}>
        <group position={offset}>
          <primitive object={model} />
        </group>
      </group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 0]}>
        <planeGeometry args={[2.4, 2.4]} />
        <meshBasicMaterial
          map={getShadowTexture()}
          transparent
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

function CameraLookAt({ y = 0.45 }) {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.lookAt(0, y, 0);
  }, [camera, y]);
  return null;
}

/** 3D prozorčić u kartici — crta ga zajednički Canvas */
function PackageModel({ index, truck = false }) {
  return (
    <View className="package-model">
      <PerspectiveCamera
        makeDefault
        fov={30}
        position={[2.6, 1.3, 3.0]}
        near={0.1}
        far={50}
      />
      {/* kamion je niži i duži od bagera, pa kamera gleda malo niže */}
      <CameraLookAt y={truck ? 0.3 : 0.45} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 5, 2]} intensity={2} />
      <Environment resolution={64}>
        <Lightformer
          form="rect"
          intensity={3}
          position={[0, 5, 0]}
          rotation-x={Math.PI / 2}
          scale={[10, 10, 1]}
        />
        <Lightformer
          form="ring"
          color="#ffcc00"
          intensity={1.5}
          position={[0, 1, 6]}
          scale={3}
        />
      </Environment>
      <Suspense fallback={null}>
        <SpinningModel
          url={truck ? TRUCK_URL : EXCAVATOR_URL}
          startAngle={index * (Math.PI / 3)}
        />
      </Suspense>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Sekcija                                                            */
/* ------------------------------------------------------------------ */
function PricesPackages() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // kartice ulaze kad sekcija dođe na ekran (jednom)
    const reveal = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          reveal.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    reveal.observe(el);

    // 3D se crta samo dok je sekcija na ekranu
    const watch = new IntersectionObserver(([e]) => {
      setOnScreen(e.isIntersecting);
      if (e.isIntersecting) setMounted(true);
    });
    watch.observe(el);

    return () => {
      reveal.disconnect();
      watch.disconnect();
    };
  }, []);

  return (
    <section
      id="prices-packages"
      ref={ref}
      className={visible ? "is-visible" : ""}
    >
      <div className="packages-header">
        <span className="packages-kicker">Paketi</span>
        <h2>IZABERITE PAKET</h2>
        <h3>Što duže radimo, to je povoljnije</h3>
      </div>

      <div className="packages-grid">
        {CARDS.map((p, i) => {
          const regular = p.days ? p.days * DAY_WITH_OPERATOR : null;
          const saving = regular ? regular - p.price : 0;
          const number = (i % PACKAGES.length) + 1; // 01–06, pa opet 01–06
          return (
            <article
              key={`${p.title}-${i}`}
              className={p.badge ? "package-card featured" : "package-card"}
              style={{ "--i": i }}
            >
              <div className="package-top">
                <span className="package-index">
                  {String(number).padStart(2, "0")}
                </span>
                {p.badge && <span className="package-badge">{p.badge}</span>}
              </div>

              <span className="package-tag">{p.tag}</span>
              <h4 className="package-title">{p.title}</h4>

              <div className="package-price">
                {regular && (
                  <span className="package-old">{fmt(regular)} RSD</span>
                )}
                <span className="package-amount">{fmt(p.price)}</span>
                <span className="package-currency">RSD</span>
              </div>
              {saving > 0 && (
                <span className="package-saving">Ušteda {fmt(saving)} RSD</span>
              )}

              <ul className="package-features">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>

              <a href="/kontakt/" className="package-cta">
                Rezerviši <span aria-hidden="true">→</span>
              </a>

              <PackageModel index={i} truck={i >= CARDS.length - TRUCK_CARDS} />
            </article>
          );
        })}
      </div>

      {/* JEDAN Canvas za svih 6 bagera — crta ih u njihove prozorčiće */}
      {mounted && (
        <Canvas
          className="packages-canvas"
          style={{
            position: "fixed",
            inset: 0,
            pointerEvents: "none",
            zIndex: 5,
            visibility: onScreen ? "visible" : "hidden",
          }}
          frameloop={onScreen ? "always" : "never"}
          dpr={[1, 1.25]}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
          }}
        >
          <View.Port />
        </Canvas>
      )}
    </section>
  );
}

// učitaj kamion unapred, da se ne čeka kad se dođe do kartica
useGLTF.preload(TRUCK_URL);

export default PricesPackages;
