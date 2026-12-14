import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import "./KamioniPut3D.css";

/**
 * 3D scena: put sa dve trake, dva žuta Mercedes Actros kipera se mimoilaze.
 * Model se učitava iz /public/modeli/truck.glb.
 */
function KamioniPut3D({
  brzina = 11, // m/s
  modelUrl = "/models/truck.glb",
  duzinaKamiona = 8.5, // model se automatski skalira na ovu dužinu (m)
  obrni = false, // true ako kamioni voze unazad
  pozadina = 0xe8e6df,
  className = "",
}) {
  const mountRef = useRef(null);

  useEffect(() => {
    const box = mountRef.current;
    if (!box) return;
    let unisteno = false;
    const DUZINA_PUTA = 180;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // renderer, scena, kamera
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    box.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(pozadina);
    scene.fog = new THREE.Fog(pozadina, 90, 220);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
    camera.position.set(24, 5, 10); // kamera pored puta, gleda niz put
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(-14, 1.5, -1); // tačka u daljini na putu
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.maxPolarAngle = 1.45;
    if (window.matchMedia("(pointer: coarse)").matches) {
      controls.enableRotate = false; // na telefonu prst skroluje stranicu
      renderer.domElement.style.touchAction = "pan-y";
    }

    // svetla
    scene.add(new THREE.HemisphereLight(0xf4f1ea, 0x8b8a86, 1.6));
    const sun = new THREE.DirectionalLight(0xf4f1ea, 2.4);
    sun.position.set(20, 30, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, {
      left: -30,
      right: 30,
      top: 30,
      bottom: -30,
      near: 1,
      far: 100,
    });
    sun.shadow.normalBias = 0.03;
    scene.add(sun);

    // ---- put sa dve trake ----
    const L = DUZINA_PUTA * 2;
    const ploca = (w, d, color, y, z = 0) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshStandardMaterial({ color, roughness: 0.95 }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(0, y, z);
      m.receiveShadow = true;
      scene.add(m);
    };
    ploca(L, 200, 0xa2a19c, 0); // trava
    ploca(L, 11, 0x979591, 0.01); // bankine
    ploca(L, 8, 0x2e2e2d, 0.02); // asfalt
    ploca(L, 0.18, 0xf4f1ea, 0.03, 3.75); // ivične linije
    ploca(L, 0.18, 0xf4f1ea, 0.03, -3.75);
    const dashGeo = new THREE.PlaneGeometry(4.5, 0.16);
    const dashMat = new THREE.MeshStandardMaterial({
      color: 0xf4f1ea,
      roughness: 0.8,
    });
    for (let x = -DUZINA_PUTA; x < DUZINA_PUTA; x += 9) {
      // isprekidana sredina
      const m = new THREE.Mesh(dashGeo, dashMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.03, 0);
      scene.add(m);
    }

    // stubići i drveće
    const stubGeo = new THREE.BoxGeometry(0.12, 1, 0.12);
    const kapaGeo = new THREE.BoxGeometry(0.13, 0.18, 0.13);
    const stubMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea });
    const crnaMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0c });
    for (let x = -DUZINA_PUTA; x < DUZINA_PUTA; x += 25) {
      for (const z of [-5.6, 5.6]) {
        const s = new THREE.Mesh(stubGeo, stubMat);
        s.position.set(x, 0.5, z);
        s.castShadow = true;
        const k = new THREE.Mesh(kapaGeo, crnaMat);
        k.position.set(x, 0.85, z);
        scene.add(s, k);
      }
    }
    const krosnjaMat = new THREE.MeshStandardMaterial({
      color: 0xffcc00,
      flatShading: true,
      roughness: 1,
    });
    const stabloMat = new THREE.MeshStandardMaterial({ color: 0x582719 });
    let seme = 3;
    const rnd = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) {
      const x = (rnd() - 0.5) * L * 0.9;
      const z = (rnd() < 0.5 ? -1 : 1) * (9 + rnd() * 30);
      const s = 0.8 + rnd() * 0.9;
      const g = new THREE.Group();
      const tr = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15 * s, 0.2 * s, 1.6 * s, 6),
        stabloMat,
      );
      tr.position.y = 0.8 * s;
      const kr = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.5 * s, 0),
        krosnjaMat,
      );
      kr.position.y = 2.6 * s;
      tr.castShadow = kr.castShadow = true;
      g.add(tr, kr);
      g.position.set(x, 0, z);
      scene.add(g);
    }

    // ---- kamioni ----
    const kamioni = [];
    // podrška za kompresovane .glb modele (Draco / Meshopt)
    const draco = new DRACOLoader();
    draco.setDecoderPath(
      "https://www.gstatic.com/draco/versioned/decoders/1.5.7/",
    );
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);
    loader.setMeshoptDecoder(MeshoptDecoder);

    loader.load(
      modelUrl,
      (gltf) => {
        if (unisteno) return;
        const obj = gltf.scene;
        const proba = new THREE.Box3()
          .setFromObject(obj)
          .getSize(new THREE.Vector3());
        console.log(
          "Kamion učitan ✔ veličina modela:",
          proba.x.toFixed(2),
          proba.y.toFixed(2),
          proba.z.toFixed(2),
        );
        if (!isFinite(proba.x) || proba.length() === 0) {
          console.error("Model je učitan, ali u njemu nema 3D geometrije.");
          return;
        }
        obj.traverse((o) => {
          if (!o.isMesh) return;
          o.castShadow = true;
          o.receiveShadow = true;
        });
        const okret = new THREE.Group();
        okret.add(obj);
        // dužina kamiona treba da ide duž X ose
        let bb = new THREE.Box3().setFromObject(okret);
        let size = bb.getSize(new THREE.Vector3());
        if (size.z > size.x) okret.rotation.y = Math.PI / 2;
        if (obrni) okret.rotation.y += Math.PI;
        // skaliranje na realnu dužinu i spuštanje točkova na put
        bb = new THREE.Box3().setFromObject(okret);
        size = bb.getSize(new THREE.Vector3());
        okret.scale.setScalar(duzinaKamiona / Math.max(size.x, size.z));
        bb = new THREE.Box3().setFromObject(okret);
        const c = bb.getCenter(new THREE.Vector3());
        okret.position.set(-c.x, -bb.min.y, -c.z);
        const model = new THREE.Group();
        model.add(okret);

        // vožnja desnom stranom: +X ide trakom z=+1.75, −X trakom z=−1.75
        const k1 = new THREE.Group();
        k1.add(model);
        k1.position.z = 1.75;
        const k2 = new THREE.Group();
        k2.add(model.clone());
        k2.position.z = -1.75;
        k2.rotation.y = Math.PI;
        scene.add(k1, k2);
        kamioni.push(k1, k2);
      },
      undefined,
      (err) =>
        console.error(
          "Ne mogu da učitam model kamiona:",
          modelUrl,
          "→ proveri da li je fajl u public/modeli/ i da se zove tačno truck.glb",
          err,
        ),
    );

    // ---- animacija ----
    const clock = new THREE.Clock();
    let t = 0;
    let vidljivo = true;
    const put = DUZINA_PUTA * 0.55; // sreću se na sredini
    renderer.setAnimationLoop(() => {
      if (!vidljivo) return;
      const dt = Math.min(clock.getDelta(), 0.05) * (reduceMotion ? 0 : 1);
      t += dt;
      if (kamioni.length === 2) {
        const [k1, k2] = kamioni;
        const p = (t % ((2 * put) / brzina)) / ((2 * put) / brzina);
        k1.position.x = -put + p * 2 * put;
        k2.position.x = put - p * 2 * put;
        k1.children[0].position.y = Math.sin(t * 13) * 0.012; // vibracija motora
        k2.children[0].position.y = Math.sin(t * 13 + 1) * 0.012;
      }
      controls.update();
      renderer.render(scene, camera);
    });

    const resize = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w < 700 ? 52 : 38;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    resize();
    const io = new IntersectionObserver(([e]) => {
      vidljivo = e.isIntersecting;
      clock.getDelta();
    });
    io.observe(box);

    // čišćenje kad se komponenta skine sa stranice
    return () => {
      unisteno = true;
      renderer.setAnimationLoop(null);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material)
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) =>
            m.dispose(),
          );
      });
      draco.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === box)
        box.removeChild(renderer.domElement);
    };
  }, [brzina, modelUrl, duzinaKamiona, obrni, pozadina]);

  return (
    <div
      ref={mountRef}
      className={className}
      role="img"
      aria-label="3D animacija: dva žuta kamiona kipera mimoilaze se na putu sa dve trake"
    />
  );
}

export default KamioniPut3D;
