"use client";

/**
 * ExcavatorExplode — scroll sekcija (500vh) u kojoj se 3D bager rastavlja i ponovo sastavlja.
 *
 * Zavisnosti:
 *   npm i three @react-three/fiber @react-three/drei
 *
 * Model:
 *   public/models/excavator.glb  (svaki deo ima userData: explode, order, rot, label)
 *
 * Upotreba:
 *   <ExcavatorExplode />                       // 800vh
 *   <ExcavatorExplode height="700vh" />         // duže skrolovanje = sporija animacija
 *
 * Napomena (CLS):
 *   Ekran sa bagerom se "lepi" preko CSS position: sticky, a ne JS prebacivanjem
 *   absolute ↔ fixed. Prebacivanje je pravilo ogroman Cumulative Layout Shift.
 *   Ako sticky ne radi, neki roditelj sekcije ima overflow: hidden/auto —
 *   zameni ga sa overflow-x: clip (ili overflow: clip).
 */

import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  useGLTF,
  Environment,
  Lightformer,
  ContactShadows,
  useProgress,
} from "@react-three/drei";
import * as THREE from "three";

const DEFAULT_MODEL = "/models/excavator.glb";

// Koliko "tesno" kamera kadrira model (manje = bliže i veće, veće = dalje i manje).
// Ako na telefonu delovi i dalje malo izlaze iz kadra, povećaj na 0.9; ako je bager previše mali, smanji na 0.7.
const FIT_TIGHTNESS = 0.8;

/* ------------------------------------------------------------------ */
/* Tajmlajn (0 → 1 kroz celu sekciju)                                 */
/* ------------------------------------------------------------------ */
const TIMELINE = {
  outStart: 0.06, // počinje rastavljanje
  outEnd: 0.42, //   svi delovi razdvojeni
  inStart: 0.58, //  počinje sastavljanje
  inEnd: 0.94, //    bager ponovo ceo
  window: 0.42, //   koliki deo faze zauzima kretanje jednog dela (ostatak je stagger)
};

const STEPS = [
  {
    from: 0.0,
    kicker: "01 — Ceo sklop",
    title: "Bager u jednom komadu",
    text: "Skroluj da vidiš od čega je napravljen.",
  },
  {
    from: 0.08,
    kicker: "02 — Rastavljanje",
    title: "Prvo radni alat",
    text: "Kašika, strela i hidraulika odvajaju se od granika.",
  },
  {
    from: 0.3,
    kicker: "03 — Gornji stroj",
    title: "Kabina i kućište",
    text: "Kabina, sedište i kontrateg podižu se sa okretnice.",
  },
  {
    from: 0.44,
    kicker: "04 — Svaki deo",
    title: "Sve na jednom mestu",
    text: "Gusenice, pogonski točkovi i šasija — ceo sklop rasklopljen.",
  },
  {
    from: 0.58,
    kicker: "05 — Sastavljanje",
    title: "Nazad na svoje mesto",
    text: "Delovi se vraćaju obrnutim redosledom.",
  },
  {
    from: 0.92,
    kicker: "06 — Spreman",
    title: "Spreman za rad",
    text: "Ponovo ceo, spreman za teren.",
  },
];

// delovi koji dobijaju natpis kad su razdvojeni
const LABELS = {
  bucket: "Kašika",
  stick: "Strela (stick)",
  boom: "Granik (boom)",
  boom_hoses: "Hidraulična creva",
  cabin: "Kabina",
  upper_body: "Gornji stroj",
  track_right: "Gusenica",
  counterweight_rail: "Kontrateg",
};
const LABELED = Object.keys(LABELS);

/* ------------------------------------------------------------------ */
/* Pomoćne funkcije                                                   */
/* ------------------------------------------------------------------ */
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Koliko je deo (0 = na mestu, 1 = potpuno razdvojen) za dati progres skrola. */
function partAmount(p, order) {
  const { outStart, outEnd, inStart, inEnd, window: W } = TIMELINE;
  const outP = clamp01((p - outStart) / (outEnd - outStart));
  const inP = clamp01((p - inStart) / (inEnd - inStart));
  const out = easeInOutCubic(clamp01((outP - order * (1 - W)) / W));
  // pri sastavljanju: poslednji skinut se prvi vraća
  const back = easeInOutCubic(clamp01((inP - (1 - order) * (1 - W)) / W));
  return out * (1 - back);
}

/** Koliko se kamera odmakla — odmiče se rano, vraća se kasno, da delovi ne izlete iz kadra. */
function cameraAmount(p) {
  const out = easeInOutCubic(clamp01((p - 0.03) / 0.22));
  const back = easeInOutCubic(clamp01((p - 0.74) / 0.2));
  return out * (1 - back);
}

/**
 * Progres skrola kroz sekciju (0 → 1).
 * Meri se svaki frejm, pa radi i sa Lenis/GSAP skrolom.
 * Samo čita poziciju — ništa ne pomera u layout-u (zato nema CLS-a).
 */
function useSectionProgress(sectionRef) {
  const progress = useRef(0);
  const [step, setStep] = useState(0);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = rect.height - vh;
      const p = total > 0 ? clamp01(-rect.top / total) : 0;
      progress.current = p;

      let s = 0;
      for (let i = 0; i < STEPS.length; i++) if (p >= STEPS[i].from) s = i;
      setStep((prev) => (prev === s ? prev : s));
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [sectionRef]);

  return { progress, step };
}

/* ------------------------------------------------------------------ */
/* 3D model                                                           */
/* ------------------------------------------------------------------ */
function Excavator({ url, smooth, labelDomRefs, bounds }) {
  const { scene } = useGLTF(url);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  // pripremi delove: početna pozicija/rotacija + podaci iz modela
  const parts = useMemo(() => {
    const list = [];
    const root = scene.getObjectByName("Excavator") || scene;
    root.children.forEach((obj) => {
      const ud = obj.userData || {};
      if (!ud.explode) return;
      list.push({
        obj,
        name: obj.name,
        label: ud.label,
        order: Math.min(1, (ud.order ?? 0) / 0.8),
        basePos: obj.position.clone(),
        baseQuat: obj.quaternion.clone(),
        offset: new THREE.Vector3().fromArray(ud.explode),
        rot: new THREE.Euler().fromArray(ud.rot || [0, 0, 0]),
        amount: 0,
      });
    });
    scene.traverse((o) => {
      if (o.isMesh && o.material) o.material.envMapIntensity = 1.1;
    });
    return list;
  }, [scene]);

  const labeled = useMemo(
    () => parts.filter((p) => LABELED.includes(p.name)),
    [parts],
  );

  // Izmeri koliko prostora zauzima bager kad je ceo, i kad je potpuno rastavljen.
  // Kamera to koristi da na svakom ekranu (i telefonu 360px) ceo model stane u kadar.
  useEffect(() => {
    const b = new THREE.Box3();
    scene.updateMatrixWorld(true);
    const assembled = b
      .setFromObject(scene)
      .getBoundingSphere(new THREE.Sphere());
    parts.forEach((p) => p.obj.position.copy(p.basePos).add(p.offset));
    scene.updateMatrixWorld(true);
    const exploded = b
      .setFromObject(scene)
      .getBoundingSphere(new THREE.Sphere());
    parts.forEach((p) => p.obj.position.copy(p.basePos));
    scene.updateMatrixWorld(true);
    bounds.current = { assembled, exploded };
  }, [scene, parts, bounds]);

  const tmpQ = useMemo(() => new THREE.Quaternion(), []);
  const tmpE = useMemo(() => new THREE.Euler(), []);
  const tmpV = useMemo(() => new THREE.Vector3(), []);
  const box = useMemo(() => new THREE.Box3(), []);

  useFrame(() => {
    const p = smooth.current;
    for (const part of parts) {
      const a = partAmount(p, part.order);
      part.amount = a;
      // pozicija: pravolinijski pomak + mali luk naviše da kretanje deluje "podignuto"
      part.obj.position
        .copy(part.basePos)
        .addScaledVector(part.offset, a)
        .add(tmpV.set(0, Math.sin(a * Math.PI) * 0.9, 0));
      // blagi nagib dok je deo u vazduhu
      tmpQ.setFromEuler(
        tmpE.set(part.rot.x * a, part.rot.y * a, part.rot.z * a),
      );
      part.obj.quaternion.copy(part.baseQuat).multiply(tmpQ);
    }
    // natpisi (obični DOM elementi iznad canvasa) prate delove — preko transform-a, bez CLS-a
    for (const part of labeled) {
      const dom = labelDomRefs.current[part.name];
      if (!dom) continue;
      box.setFromObject(part.obj);
      box.getCenter(tmpV);
      tmpV.y = box.max.y + 0.4;
      tmpV.project(camera);
      const x = (tmpV.x * 0.5 + 0.5) * size.width;
      const y = (-tmpV.y * 0.5 + 0.5) * size.height;
      const vis = tmpV.z < 1 ? clamp01((part.amount - 0.75) / 0.25) : 0;
      dom.style.opacity = String(vis);
      dom.style.transform = `translate(-50%, -50%) translate(${x}px, ${y + (1 - vis) * 8}px)`;
    }
  });

  return <primitive object={scene} />;
}

/* ------------------------------------------------------------------ */
/* Kamera — orbitira i odmiče se dok se bager rastavlja               */
/* ------------------------------------------------------------------ */
function CameraRig({ progress, smooth, bounds }) {
  const { camera, size, scene } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);
  const center = useMemo(() => new THREE.Vector3(), []);
  const view = useRef({ w: 0, h: 0, shift: -1 });

  useFrame((_, dt) => {
    // prigušen progres (glatko i na točkiću miša)
    smooth.current = THREE.MathUtils.damp(
      smooth.current,
      progress.current,
      5,
      Math.min(dt, 0.1),
    );
    const p = smooth.current;
    const g = cameraAmount(p);

    const aspect = size.width / Math.max(1, size.height);

    // Na uspravnom ekranu (telefon) tekst je dole, pa sliku pomeramo malo naviše.
    const shift = aspect < 1 ? 0.1 : 0;
    const v = view.current;
    if (v.w !== size.width || v.h !== size.height || v.shift !== shift) {
      if (shift)
        camera.setViewOffset(
          size.width,
          size.height,
          0,
          size.height * shift,
          size.width,
          size.height,
        );
      else camera.clearViewOffset();
      view.current = { w: size.width, h: size.height, shift };
    }

    const az = 0.55 + p * 1.6; //     kamera kruži: prednja 3/4 → bok → zadnja 3/4
    const el = 0.2 + g * 0.18; //     blago odozgo

    target.set(0, 3.4 + g * 2.2, 1.6 + g * 0.2);

    // Udaljenost: na desktopu kao ranije, a na uskim ekranima tačno koliko treba
    // da ceo (i rastavljen) bager stane i po širini i po visini.
    let dist = 30 + g * 22;
    const b = bounds.current;
    if (b) {
      center.copy(b.assembled.center).lerp(b.exploded.center, g);
      const r =
        THREE.MathUtils.lerp(b.assembled.radius, b.exploded.radius, g) +
        center.distanceTo(target);
      const vHalf = THREE.MathUtils.degToRad(camera.fov / 2) * (1 - shift);
      const hHalf = Math.atan(
        Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * aspect,
      );
      const fitDist = (r / Math.sin(Math.min(vHalf, hHalf))) * FIT_TIGHTNESS;
      dist = Math.max(dist, fitDist);
    } else if (aspect < 1.4) {
      dist *= 1.4 / aspect;
    }

    // Magla i "daljina vida" prate kameru — ranije je magla na telefonu sakrivala ceo bager.
    if (scene.fog) {
      scene.fog.near = dist + 28;
      scene.fog.far = dist + 110;
    }
    if (camera.far < dist + 150) {
      camera.far = dist + 250;
      camera.updateProjectionMatrix();
    }
    camera.position.set(
      target.x + Math.sin(az) * Math.cos(el) * dist,
      target.y + Math.sin(el) * dist,
      target.z + Math.cos(az) * Math.cos(el) * dist,
    );
    camera.lookAt(target);
  });
  return null;
}

/** Ako model ne može da se učita, prikaži grešku u sekciji umesto praznog ekrana. */
class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error) {
    console.error("[ExcavatorExplode] model nije učitan:", error);
    this.props.onError?.(error);
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}

function Loader() {
  const { progress, active } = useProgress();
  if (!active && progress >= 100) return null;
  return (
    <div className="xc-loader">
      <div className="xc-loader-bar">
        <span style={{ width: `${progress}%` }} />
      </div>
      <small>{Math.round(progress)}%</small>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sekcija                                                            */
/* ------------------------------------------------------------------ */
export default function ExcavatorExplode({
  modelUrl = DEFAULT_MODEL,
  height = "800vh",
  className = "",
}) {
  const sectionRef = useRef(null);
  const barRef = useRef(null);
  const { progress, step } = useSectionProgress(sectionRef);
  const smooth = useRef(0);
  const labelDomRefs = useRef({});
  const bounds = useRef(null);
  const [modelError, setModelError] = useState(null);
  const [glLost, setGlLost] = useState(false);
  const [near, setNear] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);

  // position: sticky ne radi ako neki roditelj ima overflow: hidden.
  // Ovde se takvi roditelji automatski prebace na overflow: clip — izgleda isto, a sticky radi.
  useEffect(() => {
    const changed = [];
    let el = sectionRef.current?.parentElement;
    while (el) {
      const s = getComputedStyle(el);
      for (const prop of ["overflowX", "overflowY"]) {
        if (s[prop] === "hidden") {
          changed.push([el, prop, el.style[prop]]);
          el.style[prop] = "clip";
        }
      }
      el = el.parentElement;
    }
    return () =>
      changed.forEach(([node, prop, old]) => (node.style[prop] = old));
  }, []);

  // Canvas se pravi jednom (kad se sekcija prvi put približi) i posle OSTAJE.
  // Kad je sekcija daleko, samo se pauzira crtanje (frameloop="never").
  // Ranije se Canvas gasio i pravio iznova, a svaki put je to bio novi WebGL kontekst
  // — pregledač ih posle nekoliko počne da ubija ("WebGL kontekst izgubljen").
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setNear(e.isIntersecting);
        if (e.isIntersecting) setMounted(true);
      },
      { rootMargin: "100% 0px 100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // progress bar bez re-rendera
  useEffect(() => {
    let raf;
    const loop = () => {
      if (barRef.current)
        barRef.current.style.transform = `scaleX(${progress.current})`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  const current = STEPS[step];

  return (
    <section
      ref={sectionRef}
      className={`xc-section ${className}`}
      style={{ height }}
    >
      <style>{CSS}</style>
      <div className="xc-sticky">
        {mounted && (
          <Canvas
            key={canvasKey}
            className="xc-canvas"
            frameloop={near ? "always" : "never"}
            dpr={[1, 1.25]}
            camera={{ fov: 32, near: 0.5, far: 400, position: [16, 9, 26] }}
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              powerPreference: "high-performance",
            }}
            onCreated={({ gl }) => {
              setGlLost(false);
              gl.domElement.addEventListener("webglcontextlost", (e) => {
                e.preventDefault();
                console.warn(
                  "[ExcavatorExplode] WebGL kontekst izgubljen — pravim scenu ponovo",
                );
                setGlLost(true);
                // automatski oporavak: napravi novi Canvas posle kratke pauze
                setTimeout(() => setCanvasKey((k) => k + 1), 800);
              });
            }}
          >
            <color attach="background" args={["#171717"]} />
            <fog attach="fog" args={["#171717", 60, 160]} />

            <ambientLight intensity={0.35} />
            {/* bez pravih senki — ContactShadows ispod su dovoljne i mnogo su lakše za grafičku */}
            <directionalLight position={[12, 22, 10]} intensity={2.2} />

            {/* studijsko osvetljenje bez spoljnog HDR fajla */}
            <Environment resolution={256}>
              <Lightformer
                form="rect"
                intensity={3}
                position={[0, 10, 0]}
                rotation-x={Math.PI / 2}
                scale={[20, 20, 1]}
              />
              <Lightformer
                form="rect"
                intensity={1.6}
                position={[-12, 4, 6]}
                rotation-y={Math.PI / 2}
                scale={[12, 6, 1]}
              />
              <Lightformer
                form="rect"
                intensity={1.2}
                position={[12, 3, -6]}
                rotation-y={-Math.PI / 2}
                scale={[12, 6, 1]}
              />
              <Lightformer
                form="ring"
                color="#ffcc00"
                intensity={1.5}
                position={[0, 2, 14]}
                scale={6}
              />
            </Environment>

            <ModelErrorBoundary onError={setModelError}>
              <Suspense fallback={null}>
                <Excavator
                  url={modelUrl}
                  smooth={smooth}
                  labelDomRefs={labelDomRefs}
                  bounds={bounds}
                />
              </Suspense>
            </ModelErrorBoundary>

            <ContactShadows
              position={[0, 0.01, 0]}
              scale={60}
              blur={2.4}
              far={14}
              opacity={0.65}
              resolution={512}
            />
            <CameraRig progress={progress} smooth={smooth} bounds={bounds} />
          </Canvas>
        )}

        {/* natpisi delova */}
        <div className="xc-labels" aria-hidden="true">
          {LABELED.map((name) => (
            <div
              key={name}
              ref={(el) => (labelDomRefs.current[name] = el)}
              className="xc-label"
              style={{ opacity: 0 }}
            >
              {LABELS[name]}
            </div>
          ))}
        </div>

        {glLost && <div className="xc-error">Učitavam 3D scenu ponovo…</div>}
        {modelError ? (
          <div className="xc-error">
            Model nije učitan sa <code>{modelUrl}</code>
            <br />
            Proveri da li je fajl u <code>public{modelUrl}</code>
            <br />
            <small>{String(modelError?.message || modelError)}</small>
          </div>
        ) : (
          <Loader />
        )}

        {/* tekst preko scene */}
        <div className="xc-copy" key={step}>
          <span className="xc-kicker">{current.kicker}</span>
          <h2 className="xc-title">{current.title}</h2>
          <p className="xc-text">{current.text}</p>
        </div>

        <div className="xc-progress" aria-hidden="true">
          <span ref={barRef} />
        </div>
        <ol className="xc-steps" aria-hidden="true">
          {STEPS.map((s, i) => (
            <li
              key={s.kicker}
              className={i === step ? "is-active" : i < step ? "is-done" : ""}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}

useGLTF.preload(DEFAULT_MODEL);

/* ------------------------------------------------------------------ */
/* Stilovi (možeš ih prebaciti u CSS modul / Tailwind)                */
/* ------------------------------------------------------------------ */
const CSS = `
.xc-section { position: relative; z-index: 2; isolation: isolate; display: block; width: 100%;
  background: #171717; color: #f4f1ea; }
/* sticky umesto JS prebacivanja absolute/fixed → nema layout shift-a */
.xc-sticky { position: sticky; top: 0; left: 0; width: 100%; height: 100vh; height: 100svh; overflow: hidden; z-index: 2; }
.xc-canvas { position: absolute !important; inset: 0; }

.xc-copy {
  position: absolute; left: clamp(20px, 5vw, 72px); bottom: clamp(28px, 9vh, 96px);
  max-width: min(440px, calc(100vw - 40px)); pointer-events: none;
  animation: xc-in .6s cubic-bezier(.2,.7,.2,1) both;
}
.xc-kicker { display: block; font: 600 12px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
  letter-spacing: .14em; text-transform: uppercase; color: #ffcc00; margin-bottom: 14px; }
.xc-title { margin: 0 0 10px; font-size: clamp(30px, 4.4vw, 60px); line-height: 1.02;
  font-weight: 800; letter-spacing: -.02em; }
.xc-text { margin: 0; font-size: clamp(15px, 1.2vw, 18px); line-height: 1.5; color: rgba(244, 241, 234, 0.68); }
@keyframes xc-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }

.xc-progress { position: absolute; left: 0; right: 0; top: 0; height: 3px; background: rgba(244, 241, 234, 0.08); }
.xc-progress span { display: block; height: 100%; background: #ffcc00; transform-origin: 0 50%; transform: scaleX(0); }

.xc-steps { position: absolute; right: clamp(16px, 3vw, 40px); top: 50%; transform: translateY(-50%);
  list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.xc-steps li { width: 8px; height: 8px; border-radius: 50%; background: rgba(244, 241, 234, 0.18); transition: all .3s; }
.xc-steps li.is-done { background: rgba(255, 204, 0, 0.45); }
.xc-steps li.is-active { background: #ffcc00; transform: scale(1.4); }

.xc-labels { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.xc-label { position: absolute; left: 0; top: 0; will-change: transform, opacity; white-space: nowrap; font: 600 11px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
  letter-spacing: .08em; text-transform: uppercase; color: #171717; background: #ffcc00;
  padding: 6px 9px; border-radius: 3px; box-shadow: 0 4px 14px rgba(11, 11, 12, 0.35); }

.xc-error { position: absolute; left: 50%; top: 40%; transform: translate(-50%, -50%); z-index: 5;
  max-width: 90vw; text-align: center; line-height: 1.6; color: #f4f1ea; background: #582719;
  border: 1px solid #ffcc00; padding: 16px 20px; border-radius: 6px; font: 14px/1.6 ui-monospace, monospace; }
.xc-error small { opacity: .7; }
.xc-loader { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: grid; gap: 8px; justify-items: center; color: #f4f1ea; font: 12px ui-monospace, monospace; }
.xc-loader-bar { width: 160px; height: 3px; background: rgba(244, 241, 234, 0.12); }
.xc-loader-bar span { display: block; height: 100%; background: #ffcc00; transition: width .2s; }

@media (max-width: 640px) {
  .xc-label { font-size: 9px; padding: 4px 6px; }
  .xc-steps { display: none; }
  .xc-copy { left: 16px; right: 16px; bottom: 20px; max-width: none; }
  .xc-kicker { font-size: 10px; margin-bottom: 8px; }
  .xc-title { font-size: 26px; margin-bottom: 6px; }
  .xc-text { font-size: 14px; }
}
@media (max-width: 380px) {
  .xc-label { font-size: 8px; padding: 3px 5px; letter-spacing: .04em; }
  .xc-title { font-size: 22px; }
  .xc-text { font-size: 13px; }
}
@media (prefers-reduced-motion: reduce) { .xc-copy { animation: none; } }
`;
