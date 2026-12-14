import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./PriceOfExcavationOfFundationBackgroundAnimation.css";

gsap.registerPlugin(ScrollTrigger);

/*
  Pozadinska animacija: iskop temelja u 3D.

  1. Pogled odozgo kao na nacrt: mreža i žuti kanap iskolčenja sa kočićima.
  2. Kamera se spušta u 3D, teren se podiže.
  3. Rovovi temelja se kopaju, zemlja leti iz rova na gomilu pored kuće,
     a brojač pokazuje koliko je kubika iskopano.
  4. Posle toga scena prati miš, a skrolovanje kopa dublje.

  Sva podešavanja su u SETTINGS.
*/

const SETTINGS = {
  // Boje
  background: "#f4f1ea", // ISTA boja kao pozadina tvoje hero sekcije (zbog magle na ivicama)
  ground: "#d1cfc9", // boja terena
  gridLine: "#0b0b0c", // linije mreže
  gridOpacity: 0.16,
  soil: "#582719", // zemlja u rovu
  pile: "#8b3a22", // gomila iskopane zemlje
  accent: "#ffcc00", // kanap i kočići

  // Teren (veći, da pokrije celu hero sekciju do ivica)
  size: 96, // širina terena
  depthSize: 72, // dubina terena
  resolution: 240, // gustina modela (ne mreže koju vidiš)
  gridStep: 2, // razmak linija mreže koje se vide
  hillHeight: 1.6,

  // Kuća i rov
  houseWidth: 16, // prikazuje se kao 12,00 m
  houseDepth: 12, // prikazuje se kao 10,00 m
  wallPosition: 0.42,
  trenchWidth: 1.6,
  trenchDepth: 2.4,
  extraScrollDepth: 1.6,
  pileHeight: 3,

  // Tekst kota i brojača
  labelWidth: "12,00 m",
  labelDepth: "10,00 m",
  totalVolume: 33.6, // m³ koje brojač dostiže

  // Kamera (bliže = veća scena)
  cameraEnd: { x: 6, y: 11.5, z: 17 },
  lookAt: { x: 2.5, y: -1.5, z: 0.5 },
  cameraStartHeight: 34,
  shiftDown: 0.04, // pomeri scenu niže na ekranu (0 = centar, 0.2 = niže)
  fogNear: 24, // odakle teren počinje da bledi u pozadinu
  fogFar: 70, // gde potpuno nestane

  // Trajanje uvoda u sekundama
  introDuration: 6.5,
};

/* ---------- Matematika terena ---------- */

function smoothstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function hills(x, z) {
  return (
    0.55 * Math.sin(x * 0.15 + 1.3) +
    0.35 * Math.cos(z * 0.19 - 0.4) +
    0.22 * Math.sin((x + z) * 0.3) +
    0.12 * Math.cos((x - z) * 0.5)
  );
}

const HALF_W = SETTINGS.houseWidth / 2;
const HALF_D = SETTINGS.houseDepth / 2;
const WALL_X = -HALF_W + SETTINGS.houseWidth * SETTINGS.wallPosition;
const PILE = { x: HALF_W + 8, z: -3, sx: 3.4, sz: 2.8 };

function trenchMask(x, z) {
  const band = SETTINGS.trenchWidth;
  if (Math.abs(x) > HALF_W + band || Math.abs(z) > HALF_D + band) return 0;
  const toX =
    Math.abs(z) <= HALF_D + band / 2
      ? Math.min(Math.abs(x - HALF_W), Math.abs(x + HALF_W))
      : Infinity;
  const toZ =
    Math.abs(x) <= HALF_W + band / 2
      ? Math.min(Math.abs(z - HALF_D), Math.abs(z + HALF_D))
      : Infinity;
  const toWall = Math.abs(z) <= HALF_D ? Math.abs(x - WALL_X) : Infinity;
  const d = Math.min(toX, toZ, toWall);
  return 1 - smoothstep(band * 0.4, band * 0.56, d); // oštre ivice = strmi zidovi rova
}

function pileMask(x, z) {
  const dx = (x - PILE.x) / PILE.sx;
  const dz = (z - PILE.z) / PILE.sz;
  return Math.exp(-(dx * dx + dz * dz) / 2);
}

function flatness(x, z) {
  const dx = Math.max(0, Math.abs(x) - HALF_W);
  const dz = Math.max(0, Math.abs(z) - HALF_D);
  return smoothstep(1, 11, Math.hypot(dx, dz));
}

function heightAt(x, z, s) {
  const base =
    hills(x, z) * SETTINGS.hillHeight * (0.1 + 0.9 * flatness(x, z)) * s.rise;
  const dig =
    SETTINGS.trenchDepth * s.dig + SETTINGS.extraScrollDepth * s.scroll;
  const pile = SETTINGS.pileHeight * (s.dig + s.scroll * 0.5);
  return base - trenchMask(x, z) * dig + pileMask(x, z) * pile;
}

/* ---------- Komponent ---------- */

function PriceOfExcavationOfFundationBackgroundAnimation() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const disposables = [];
    const track = (item) => {
      disposables.push(item);
      return item;
    };

    /* ----- Renderer, scena, kamera, svetlo ----- */
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x0b0b0c, 0);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(
      SETTINGS.background,
      SETTINGS.fogNear,
      SETTINGS.fogFar,
    ); // ivice se utapaju u pozadinu

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 300);
    const lookTarget = new THREE.Vector3(
      SETTINGS.lookAt.x,
      SETTINGS.lookAt.y,
      SETTINGS.lookAt.z,
    );

    scene.add(new THREE.HemisphereLight(0xf4f1ea, 0x807e7b, 1.25));
    const sun = new THREE.DirectionalLight(0xf4f1ea, 1.9);
    sun.position.set(-18, 30, 14);
    scene.add(sun);

    const world = new THREE.Group();
    scene.add(world);

    /* ----- Osenčeni teren ----- */
    const res = SETTINGS.resolution;
    const terrainGeo = track(
      new THREE.PlaneGeometry(
        SETTINGS.size,
        SETTINGS.depthSize,
        res,
        Math.round((res * SETTINGS.depthSize) / SETTINGS.size),
      ),
    );
    terrainGeo.rotateX(-Math.PI / 2);
    const tPos = terrainGeo.attributes.position;
    const tCount = tPos.count;
    const tColors = new Float32Array(tCount * 3);
    terrainGeo.setAttribute("color", new THREE.BufferAttribute(tColors, 3));

    const tMask = new Float32Array(tCount);
    const pMask = new Float32Array(tCount);
    for (let i = 0; i < tCount; i += 1) {
      tMask[i] = trenchMask(tPos.getX(i), tPos.getZ(i));
      pMask[i] = pileMask(tPos.getX(i), tPos.getZ(i));
    }

    const terrainMat = track(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        roughness: 0.95,
        metalness: 0,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
    );
    world.add(new THREE.Mesh(terrainGeo, terrainMat));

    /* ----- Retka mreža koja prati teren (izgleda kao nacrt) ----- */
    const gridSegments = [];
    const sample = 0.35;
    const hw = SETTINGS.size / 2;
    const hd = SETTINGS.depthSize / 2;
    for (let x = -hw; x <= hw + 0.001; x += SETTINGS.gridStep) {
      for (let z = -hd; z < hd; z += sample)
        gridSegments.push(x, z, x, Math.min(z + sample, hd));
    }
    for (let z = -hd; z <= hd + 0.001; z += SETTINGS.gridStep) {
      for (let x = -hw; x < hw; x += sample)
        gridSegments.push(x, z, Math.min(x + sample, hw), z);
    }
    const segCount = gridSegments.length / 4;
    const gridPositions = new Float32Array(segCount * 6);
    const gridGeo = track(new THREE.BufferGeometry());
    gridGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(gridPositions, 3),
    );
    const gridMat = track(
      new THREE.LineBasicMaterial({
        color: SETTINGS.gridLine,
        transparent: true,
        opacity: SETTINGS.gridOpacity,
      }),
    );
    world.add(new THREE.LineSegments(gridGeo, gridMat));

    /* ----- Kanap i kočići ----- */
    const ropeY = 0.35;
    const corners = [
      [-HALF_W, -HALF_D],
      [HALF_W, -HALF_D],
      [HALF_W, HALF_D],
      [-HALF_W, HALF_D],
    ];
    const outerPath = new THREE.CurvePath();
    for (let i = 0; i < 4; i += 1) {
      const [x1, z1] = corners[i];
      const [x2, z2] = corners[(i + 1) % 4];
      outerPath.add(
        new THREE.LineCurve3(
          new THREE.Vector3(x1, ropeY, z1),
          new THREE.Vector3(x2, ropeY, z2),
        ),
      );
    }
    const wallPath = new THREE.LineCurve3(
      new THREE.Vector3(WALL_X, ropeY, -HALF_D),
      new THREE.Vector3(WALL_X, ropeY, HALF_D),
    );

    const ropeMat = track(
      new THREE.MeshStandardMaterial({
        color: SETTINGS.accent,
        roughness: 0.5,
        emissive: SETTINGS.accent,
        emissiveIntensity: 0.25,
      }),
    );
    const outerRopeGeo = track(
      new THREE.TubeGeometry(outerPath, 800, 0.11, 8, false),
    );
    const wallRopeGeo = track(
      new THREE.TubeGeometry(wallPath, 160, 0.11, 8, false),
    );
    world.add(
      new THREE.Mesh(outerRopeGeo, ropeMat),
      new THREE.Mesh(wallRopeGeo, ropeMat),
    );

    const stakeGeo = track(new THREE.BoxGeometry(0.35, 1.6, 0.35));
    const stakeMat = track(
      new THREE.MeshStandardMaterial({
        color: SETTINGS.accent,
        roughness: 0.6,
      }),
    );
    const stakes = [...corners, [WALL_X, -HALF_D], [WALL_X, HALF_D]].map(
      ([x, z]) => {
        const stake = new THREE.Mesh(stakeGeo, stakeMat);
        stake.position.set(x, 0.5, z);
        stake.scale.y = 0.001;
        world.add(stake);
        return stake;
      },
    );

    /* ----- Zemlja koja leti iz rova na gomilu ----- */
    const trenchSpots = [];
    for (let i = 0; i < tCount; i += 7)
      if (tMask[i] > 0.8) trenchSpots.push([tPos.getX(i), tPos.getZ(i)]);
    const PARTICLES = 260;
    const particleData = Array.from({ length: PARTICLES }, () => {
      const [sx, sz] = trenchSpots[
        Math.floor(Math.random() * trenchSpots.length)
      ] || [0, 0];
      return {
        sx,
        sz,
        ex: PILE.x + (Math.random() - 0.5) * PILE.sx * 1.6,
        ez: PILE.z + (Math.random() - 0.5) * PILE.sz * 1.6,
        arc: 5 + Math.random() * 6,
        offset: Math.random(),
        speed: 0.35 + Math.random() * 0.35,
      };
    });
    const particlePos = new Float32Array(PARTICLES * 3);
    const particleGeo = track(new THREE.BufferGeometry());
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePos, 3),
    );
    const particleMat = track(
      new THREE.PointsMaterial({
        color: SETTINGS.pile,
        size: 0.28,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    world.add(new THREE.Points(particleGeo, particleMat));

    /* ----- Kote i brojač (HTML preko platna) ----- */
    const makeLabel = (className, text) => {
      const el = document.createElement("span");
      el.className = `pefba-label ${className}`;
      el.textContent = text;
      mount.appendChild(el);
      return el;
    };
    const labels = [
      {
        el: makeLabel("pefba-label--dim", SETTINGS.labelWidth),
        point: new THREE.Vector3(0, ropeY, -HALF_D - 2.2),
        key: "dims",
      },
      {
        el: makeLabel("pefba-label--dim", SETTINGS.labelDepth),
        point: new THREE.Vector3(HALF_W + 2.4, ropeY, 2.5),
        key: "dims",
      },
      {
        el: makeLabel("pefba-label--volume", "0,0 m³"),
        point: new THREE.Vector3(PILE.x, 0, PILE.z),
        key: "volume",
      },
    ];
    const projected = new THREE.Vector3();

    /* ----- Stanje koje animira GSAP ----- */
    const state = {
      rise: 0,
      outline: 0,
      wall: 0,
      stakes: 0,
      dims: 0,
      dig: 0,
      scroll: 0,
    };
    const ground = new THREE.Color(SETTINGS.ground);
    const soil = new THREE.Color(SETTINGS.soil);
    const pileColor = new THREE.Color(SETTINGS.pile);
    const tmp = new THREE.Color();
    let lastKey = "";

    function updateShapes() {
      const key = `${state.rise.toFixed(4)}|${state.dig.toFixed(4)}|${state.scroll.toFixed(4)}`;
      if (key === lastKey) return;
      lastKey = key;

      const digVisible = Math.min(1, state.dig * 1.4 + state.scroll);
      for (let i = 0; i < tCount; i += 1) {
        const x = tPos.getX(i);
        const z = tPos.getZ(i);
        tPos.setY(i, heightAt(x, z, state));

        tmp.copy(ground).lerp(soil, tMask[i] * digVisible);
        if (pMask[i] > 0.02)
          tmp.lerp(
            pileColor,
            Math.min(1, pMask[i] * 1.6) * Math.min(1, state.dig * 1.3),
          );
        tColors[i * 3] = tmp.r;
        tColors[i * 3 + 1] = tmp.g;
        tColors[i * 3 + 2] = tmp.b;
      }
      tPos.needsUpdate = true;
      terrainGeo.attributes.color.needsUpdate = true;
      // flatShading sam računa senke, pa computeVertexNormals nije potreban (brže)

      for (let s = 0; s < segCount; s += 1) {
        const x1 = gridSegments[s * 4];
        const z1 = gridSegments[s * 4 + 1];
        const x2 = gridSegments[s * 4 + 2];
        const z2 = gridSegments[s * 4 + 3];
        gridPositions.set(
          [
            x1,
            heightAt(x1, z1, state) + 0.03,
            z1,
            x2,
            heightAt(x2, z2, state) + 0.03,
            z2,
          ],
          s * 6,
        );
      }
      gridGeo.attributes.position.needsUpdate = true;
    }

    function updateDetails(seconds) {
      // kanap se iscrtava
      outerRopeGeo.setDrawRange(
        0,
        Math.floor((outerRopeGeo.index.count * state.outline) / 3) * 3,
      );
      wallRopeGeo.setDrawRange(
        0,
        Math.floor((wallRopeGeo.index.count * state.wall) / 3) * 3,
      );
      stakes.forEach((stake, i) => {
        const t = Math.min(1, Math.max(0, state.stakes * stakes.length - i));
        stake.scale.y = Math.max(0.001, t);
      });

      // zemlja leti samo dok se kopa
      const flying =
        Math.sin(Math.PI * Math.min(1, state.dig)) * (state.dig < 1 ? 1 : 0);
      particleMat.opacity = flying * 0.9;
      if (flying > 0.01) {
        const pileTop = SETTINGS.pileHeight * state.dig;
        particleData.forEach((p, i) => {
          const t = (seconds * p.speed + p.offset) % 1;
          particlePos[i * 3] = p.sx + (p.ex - p.sx) * t;
          particlePos[i * 3 + 1] =
            -SETTINGS.trenchDepth * state.dig * (1 - t) +
            pileTop * t +
            4 * p.arc * t * (1 - t) * 0.5;
          particlePos[i * 3 + 2] = p.sz + (p.ez - p.sz) * t;
        });
        particleGeo.attributes.position.needsUpdate = true;
      }

      // HTML kote i brojač prate 3D tačke
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      labels.forEach(({ el, point, key }) => {
        const p = point.clone();
        if (key === "volume")
          p.y = SETTINGS.pileHeight * (state.dig + state.scroll * 0.5) + 1.6;
        projected.copy(world.localToWorld(p)).project(camera);
        const x = (projected.x * 0.5 + 0.5) * width;
        const y = (-projected.y * 0.5 + 0.5) * height;
        const visible =
          key === "volume" ? Math.min(1, state.dig * 3) : state.dims;
        el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
        el.style.opacity = String(visible);
        if (key === "volume") {
          const volume =
            SETTINGS.totalVolume * (state.dig + state.scroll * 0.66);
          el.textContent = `${volume.toLocaleString("sr-RS", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m³`;
        }
      });
    }

    /* ----- Veličina ----- */
    function resize() {
      const width = mount.clientWidth || 1;
      const height = mount.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // na telefonu (uspravan ekran) širi ugao da cela kuća stane
      camera.fov = width / height < 0.8 ? 62 : width < 900 ? 46 : 38;
      camera.setViewOffset(
        width,
        height,
        0,
        -SETTINGS.shiftDown * height,
        width,
        height,
      );
      camera.updateProjectionMatrix();
    }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    resize();

    /* ----- Miš ----- */
    const pointer = { x: 0, y: 0 };
    const moveX = gsap.quickTo(pointer, "x", {
      duration: 1.6,
      ease: "power3.out",
    });
    const moveY = gsap.quickTo(pointer, "y", {
      duration: 1.6,
      ease: "power3.out",
    });
    const onPointerMove = (e) => {
      moveX((e.clientX / window.innerWidth) * 2 - 1);
      moveY((e.clientY / window.innerHeight) * 2 - 1);
    };

    /* ----- Frejm ----- */
    let visible = true;
    let seconds = 0;
    function render(time, deltaTime) {
      if (!visible) return;
      seconds += (deltaTime || 16) / 1000;
      updateShapes();
      world.rotation.y =
        Math.sin(seconds * 0.12) * 0.05 +
        pointer.x * 0.14 -
        state.scroll * 0.45;
      world.rotation.x = pointer.y * 0.035;
      camera.lookAt(lookTarget);
      updateDetails(seconds);
      renderer.render(scene, camera);
    }

    /* ----- GSAP ----- */
    const ctx = gsap.context(() => {
      const { x, y, z } = SETTINGS.cameraEnd;
      if (reduceMotion) {
        Object.assign(state, {
          rise: 1,
          outline: 1,
          wall: 1,
          stakes: 1,
          dims: 1,
          dig: 1,
        });
        camera.position.set(x, y, z);
        return;
      }

      camera.position.set(0, SETTINGS.cameraStartHeight, 0.01);
      const d = SETTINGS.introDuration;

      gsap
        .timeline({ defaults: { ease: "power3.inOut" } })
        // 1. nacrt odozgo: kočići, kanap, kote
        .to(state, { stakes: 1, duration: d * 0.12, ease: "back.out(2)" }, 0.2)
        .to(
          state,
          { outline: 1, duration: d * 0.22, ease: "power2.inOut" },
          d * 0.08,
        )
        .to(state, { wall: 1, duration: d * 0.1, ease: "power2.out" }, ">-0.15")
        .to(state, { dims: 1, duration: d * 0.08, ease: "power1.out" }, ">-0.1")
        // 2. kamera se spušta u 3D, teren se podiže
        .to(camera.position, { x, y, z, duration: d * 0.45 }, d * 0.36)
        .to(state, { rise: 1, duration: d * 0.4 }, d * 0.4)
        // 3. kopanje
        .to(
          state,
          { dig: 1, duration: d * 0.42, ease: "power1.inOut" },
          d * 0.62,
        );

      gsap.to(state, {
        scroll: 1,
        ease: "none",
        scrollTrigger: {
          trigger: mount,
          start: "top top",
          end: "bottom top",
          scrub: 1.2,
        },
      });
    }, mount);

    gsap.ticker.add(render);
    if (!reduceMotion) window.addEventListener("pointermove", onPointerMove);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    visibilityObserver.observe(mount);

    /* ----- Čišćenje ----- */
    return () => {
      ctx.revert();
      gsap.ticker.remove(render);
      window.removeEventListener("pointermove", onPointerMove);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      labels.forEach(({ el }) => el.remove());
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="price-of-excavation-of-fundation-background-animation"
      aria-hidden="true"
    />
  );
}

export default PriceOfExcavationOfFundationBackgroundAnimation;
