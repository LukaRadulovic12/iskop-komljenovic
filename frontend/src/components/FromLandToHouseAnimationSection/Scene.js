/* =========================================================
   ISKOP KOMLJENOVIĆ — 3D hero (modul za React / bilo koji framework)
   mountIskopHero(sectionElement, { modelBase: '/models/' }) → vraća funkciju za gašenje
   Noćno gradilište (bager kopa i tovari kamion, grad u pozadini)
   → skrol spušta kameru ispod ulice kroz presek slojeva tla.
   three.js (lokalno u ./vendor), modeli u ./models
   ========================================================= */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function mountIskopHero(root, opts = {}) {
  if (!root) return () => {};
  const MODEL_BASE = opts.modelBase || "/models/";
  const MODEL_URLS = opts.modelUrls || {};
  let disposed = false;
  const cleanups = [];
  const on = (target, type, fn, o) => {
    target.addEventListener(type, fn, o);
    cleanups.push(() => target.removeEventListener(type, fn, o));
  };
  const $ = (s) => root.querySelector(s);
  const Q = new URLSearchParams(location.search);
  let DEV_T = Q.has("ikt") ? parseFloat(Q.get("ikt")) : null; // zamrzni animaciju bagera (test)
  const mobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const LOW =
    mobileUA ||
    window.innerWidth < 760 ||
    (navigator.hardwareConcurrency || 8) <= 4 ||
    Q.has("iklow");
  const REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // kvalitet: 'high' (računari) ili 'low' (telefoni, slabiji uređaji); ručno: ?ikq=low / ?ikq=high
  const HIGH = (Q.get("ikq") || (LOW ? "low" : "high")) === "high";

  /* ---------- DOM ---------- */
  const stage = $(".ik-stage"),
    shade = $(".ik-shade");
  const canvas = document.createElement("canvas");
  canvas.className = "ik-canvas";
  stage.prepend(canvas);
  cleanups.push(() => canvas.remove());
  const world = $(".ik-world"),
    city = $(".ik-band--city"),
    cityContent = $(".ik-city-content");
  const hud = $(".ik-hud"),
    chipDepth = $(".ik-chip-depth"),
    chipName = $(".ik-chip-name");
  const profile = $(".ik-profile"),
    ind = $(".ik-ind");
  const loaderBar = $(".ik-loader b");
  const bandEls = Array.from(root.querySelectorAll(".ik-band[data-from]"));
  const MAXD = 8.6;

  const setVH = () =>
    root.style.setProperty("--ikvh", window.innerHeight / 100 + "px");
  setVH();

  // profil bušotine u HUD-u
  bandEls.forEach((el) => {
    const a = +el.dataset.from,
      b = +el.dataset.to;
    if (b <= a) return;
    const s = document.createElement("span");
    s.className = "ik-seg";
    s.style.top = (a / MAXD) * 100 + "%";
    s.style.height = ((b - a) / MAXD) * 100 + "%";
    s.style.background = el.dataset.color || "#555";
    profile.insertBefore(s, ind);
    cleanups.push(() => s.remove());
    el._seg = s;
  });

  /* ---------- da li CSS "sticky" radi u ovom sajtu? ----------
     Ako neki roditelj ima overflow: hidden/auto, a sam ne skroluje (npr. #root { overflow-x: hidden }),
     pregledač "zaboravi" sticky i 3D scena odskroluje gore. Tada je držimo na ekranu iz JS-a. */
  const overflowOf = (el) => {
    const cs = getComputedStyle(el);
    return cs.overflowY + " " + cs.overflowX;
  };
  const clips = (el) => /(auto|scroll|hidden|overlay)/.test(overflowOf(el));
  let jsSticky = false,
    fixedOK = true,
    stickMode = "";
  function detectSticky() {
    let sp = null;
    for (
      let el = root.parentElement;
      el && el !== document.documentElement;
      el = el.parentElement
    ) {
      if (el === document.body) {
        if (clips(el) && clips(document.documentElement)) sp = el;
        break;
      }
      if (clips(el)) {
        sp = el;
        break;
      }
    }
    const scrolls =
      sp &&
      /(auto|scroll|overlay)/.test(getComputedStyle(sp).overflowY) &&
      sp.scrollHeight > sp.clientHeight + 1;
    const was = jsSticky;
    jsSticky = !!sp && !scrolls;
    // position:fixed radi samo ako nijedan roditelj nema transform/filter (inače ga "zarobi")
    fixedOK = true;
    for (
      let el = root.parentElement;
      el && el !== document.documentElement;
      el = el.parentElement
    ) {
      const cs = getComputedStyle(el);
      if (
        cs.transform !== "none" ||
        cs.filter !== "none" ||
        cs.perspective !== "none" ||
        /paint|layout|strict|content/.test(cs.contain || "") ||
        /transform|filter/.test(cs.willChange || "")
      ) {
        fixedOK = false;
        break;
      }
    }
    root.classList.toggle("ik-jssticky", jsSticky);
    if (jsSticky && !was)
      console.info(
        "[ik] sticky blokira roditelj",
        sp,
        "(" + overflowOf(sp) + ") — scenu držim na ekranu iz JS-a",
      );
    if (!jsSticky) setStick("");
  }
  function setStick(mode, rect) {
    const st = stage.style;
    if (mode === "fixed") {
      st.position = "fixed";
      st.top = "0px";
      st.left = rect.left + "px";
      st.width = rect.width + "px";
      st.transform = "";
    } else {
      st.position = "";
      st.top = "";
      st.left = "";
      st.width = "";
      st.transform =
        mode === "post"
          ? `translate3d(0, ${root.offsetHeight - stage.offsetHeight}px, 0)`
          : "";
    }
    stickMode = mode;
  }

  /* ---------- skrol → dubina ---------- */
  let geo = [],
    cityH = 0;
  function measure() {
    detectSticky();
    cityH = city.offsetHeight;
    geo = bandEls.map((el) => ({
      el,
      seg: el._seg,
      top: el.offsetTop,
      h: el.offsetHeight,
      from: +el.dataset.from,
      to: +el.dataset.to,
      name: el.dataset.name,
    }));
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth = (t) => t * t * (3 - 2 * t);

  // stanje skrola koje čita 3D scena
  const S = { phase: "intro", q: 0, depth: 0, endT: 0 };
  const last = {
    pr: -1,
    shade: -1,
    hud: null,
    chip: "",
    name: "",
    ind: "",
    cur: -2,
    seen: [],
  };
  function readScroll(rect) {
    if (disposed) return;
    // koliko je hero odskrolovan — radi i sa window skrolom, i sa skrolom unutar nekog diva
    const r = rect || root.getBoundingClientRect();
    const vh = window.innerHeight,
      y = -r.top,
      c = y + vh / 2;
    const intro = clamp(y / Math.max(1, cityH - vh / 2), 0, 1);
    const pr = clamp(y / (cityH * 0.42), 0, 1);
    if (jsSticky) {
      const mode = !fixedOK
        ? "transform"
        : r.top > 0
          ? ""
          : r.bottom > vh
            ? "fixed"
            : "post";
      if (mode === "transform")
        stage.style.transform = `translate3d(0, ${clamp(y, 0, root.offsetHeight - vh).toFixed(1)}px, 0)`;
      else if (mode !== stickMode) setStick(mode, r);
    }
    const prQ = Math.round(pr * 200) / 200;
    if (prQ !== last.pr) {
      last.pr = prQ;
      cityContent.style.opacity = String(1 - prQ);
      cityContent.style.transform = REDUCE
        ? ""
        : `translate3d(0, ${(-prQ * 60).toFixed(1)}px, 0)`;
    }
    const sh = Math.round((1 - smooth(intro) * 0.85) * 100) / 100;
    if (sh !== last.shade) {
      last.shade = sh;
      shade.style.opacity = String(sh);
    }

    let depth = 0,
      name = "Površina",
      cur = -1;
    if (geo.length && c >= geo[0].top) {
      for (let i = 0; i < geo.length; i++) {
        const g = geo[i];
        if (c < g.top + g.h || i === geo.length - 1) {
          const t = clamp((c - g.top) / g.h, 0, 1);
          depth = g.from + (g.to - g.from) * t;
          name = g.name;
          cur = i;
          break;
        }
      }
    }
    const atEnd = cur > -1 && geo[cur].to <= geo[cur].from;
    const hudOn = geo.length > 0 && c >= geo[0].top && !atEnd;
    if (hudOn !== last.hud) {
      last.hud = hudOn;
      hud.classList.toggle("is-on", hudOn);
    }
    if (hudOn) {
      const chip =
        (depth > 0 ? "−" : "±") + depth.toFixed(2).replace(".", ",") + " m";
      if (chip !== last.chip) {
        last.chip = chip;
        chipDepth.textContent = chip;
      }
      if (name !== last.name) {
        last.name = name;
        chipName.textContent = name;
      }
      const it = ((clamp(depth, 0, MAXD) / MAXD) * 100).toFixed(1) + "%";
      if (it !== last.ind) {
        last.ind = it;
        ind.style.top = it;
      }
    }
    if (cur !== last.cur) {
      geo.forEach(
        (g, j) => g.seg && g.seg.classList.toggle("is-cur", j === cur),
      );
      last.cur = cur;
    }
    geo.forEach((g, j) => {
      const seen = c > g.top + g.h * 0.12;
      if (seen !== last.seen[j]) {
        last.seen[j] = seen;
        g.el.classList.toggle("is-seen", seen);
      }
    });

    if (cur < 0) {
      S.phase = "intro";
      S.q = intro;
      S.depth = 0;
    } else if (atEnd) {
      S.phase = "end";
      S.depth = MAXD;
      S.endT = clamp((c - geo[cur].top) / (geo[cur].h * 0.7), 0, 1);
    } else {
      S.phase = "down";
      S.depth = depth;
      S.q = 1;
    }
  }

  let lastW = window.innerWidth;
  on(window, "resize", () => {
    if (window.innerWidth !== lastW) {
      lastW = window.innerWidth;
      setVH();
    }
    measure();
    if (stickMode === "fixed") stickMode = "?";
    readScroll();
    three && three.resize();
  });
  // "capture" hvata skrol i sa window-a i sa bilo kog diva koji skroluje.
  // Kad 3D radi, DOM se ažurira jednom po frejmu (u petlji ispod); ovo je rezerva bez WebGL-a.
  on(
    document,
    "scroll",
    () => {
      if (!three) readScroll();
    },
    { passive: true, capture: true },
  );
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => {
      if (!disposed) {
        measure();
        readScroll();
      }
    });
    ro.observe(root);
    if (root.parentElement) ro.observe(root.parentElement);
    cleanups.push(() => ro.disconnect());
  }
  measure();
  readScroll();
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(() => {
      if (!disposed) {
        measure();
        readScroll();
      }
    });

  /* ---------- 3D ---------- */
  let three = null;
  try {
    three = initThree();
  } catch (e) {
    console.warn("[ik] WebGL nije dostupan", e);
    root.classList.add("ik-nogl");
  }

  function initThree() {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: Q.has("ikdebug"),
    });
    // rezolucija se sama prilagođava brzini uređaja (vidi adaptDPR u petlji)
    const DPR_MAX = Math.min(window.devicePixelRatio || 1, HIGH ? 1.5 : 1);
    const DPR_MIN = HIGH ? 0.75 : 0.6;
    let dpr = Math.min(DPR_MAX, HIGH ? 1.25 : 1);
    renderer.setPixelRatio(dpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = HIGH;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0f1a, 0.0017);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 6000);

    const rt = new THREE.WebGLRenderTarget(2, 2, {
      type: THREE.HalfFloatType,
      samples: HIGH ? 2 : 0,
    });
    const composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    // zaštita: pojedinačni NaN/Inf pikseli (neki GPU-ovi) ne smeju da se razliju kroz bloom preko celog ekrana
    composer.addPass(
      new ShaderPass({
        uniforms: { tDiffuse: { value: null } },
        vertexShader:
          "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader:
          "uniform sampler2D tDiffuse; varying vec2 vUv; bool bad(float x){ return (floatBitsToUint(x) & 0x7f800000u) == 0x7f800000u; } void main(){ vec4 c = texture2D(tDiffuse, vUv); if (bad(c.r) || bad(c.g) || bad(c.b)) c = vec4(0.0, 0.0, 0.0, 1.0); gl_FragColor = vec4(min(c.rgb, vec3(64.0)), 1.0); }",
      }),
    );
    const bloom = new UnrealBloomPass(new THREE.Vector2(2, 2), 0.6, 0.5, 0.86);
    // sjaj računamo u četvrtini rezolucije — izgleda isto, a višestruko je brži
    const bloomSetSize = bloom.setSize.bind(bloom);
    bloom.setSize = (w, h) =>
      bloomSetSize(Math.max(2, w / 2), Math.max(2, h / 2));
    if (HIGH && !Q.has("iknobloom")) composer.addPass(bloom);
    composer.addPass(new OutputPass());

    const R = rng(20261122);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const TILE = 2.5; // metara po teksturi preseka
    const TS = LOW ? 512 : 1024; // rezolucija tekstura

    /* =========== TEKSTURE (crtane u canvasu, bešavne) =========== */
    function shadeHex(hex, amt) {
      const n = parseInt(hex.slice(1), 16);
      let r = n >> 16,
        g = (n >> 8) & 255,
        b = n & 255;
      if (amt >= 0) {
        r += (255 - r) * amt;
        g += (255 - g) * amt;
        b += (255 - b) * amt;
      } else {
        r *= 1 + amt;
        g *= 1 + amt;
        b *= 1 + amt;
      }
      return `rgb(${r | 0},${g | 0},${b | 0})`;
    }
    const pick = (r, a) => a[(r() * a.length) | 0];
    function wrapEach(Sz, x, y, rad, fn) {
      for (const ox of [-Sz, 0, Sz])
        for (const oy of [-Sz, 0, Sz]) {
          if (
            x + ox + rad < 0 ||
            x + ox - rad > Sz ||
            y + oy + rad < 0 ||
            y + oy - rad > Sz
          )
            continue;
          fn(x + ox, y + oy);
        }
    }
    function speckle(c, b, Sz, n, cols, r0, r1, r, bump = 0) {
      for (let i = 0; i < n; i++) {
        const x = r() * Sz,
          y = r() * Sz,
          rr = r0 + r() * (r1 - r0);
        c.fillStyle = pick(r, cols);
        c.fillRect(x, y, rr, rr);
        if (bump) {
          b.fillStyle = r() < 0.5 ? "#9a9a9a" : "#666";
          b.fillRect(x, y, rr, rr);
        }
      }
    }
    function blotch(c, Sz, n, cols, r0, r1, alpha, r, sy = 1) {
      for (let i = 0; i < n; i++) {
        const x = r() * Sz,
          y = r() * Sz,
          rad = r0 + r() * (r1 - r0),
          col = pick(r, cols);
        wrapEach(Sz, x, y, rad, (px, py) => {
          const g = c.createRadialGradient(px, py, 0, px, py, rad);
          g.addColorStop(0, col);
          g.addColorStop(1, "rgba(0,0,0,0)");
          c.globalAlpha = alpha;
          c.fillStyle = g;
          c.save();
          c.translate(px, py);
          c.scale(1, sy);
          c.translate(-px, -py);
          c.beginPath();
          c.arc(px, py, rad, 0, Math.PI * 2);
          c.fill();
          c.restore();
          c.globalAlpha = 1;
        });
      }
    }
    function pebble(c, b, Sz, x, y, rx, ry, rot, col) {
      wrapEach(Sz, x, y, rx * 1.2, (px, py) => {
        c.save();
        c.translate(px, py);
        c.rotate(rot);
        c.fillStyle = "rgba(0,0,0,0.38)";
        c.beginPath();
        c.ellipse(rx * 0.14, ry * 0.2, rx * 1.08, ry * 1.1, 0, 0, Math.PI * 2);
        c.fill();
        const g = c.createRadialGradient(
          -rx * 0.35,
          -ry * 0.45,
          rx * 0.05,
          0,
          0,
          rx * 1.05,
        );
        g.addColorStop(0, shadeHex(col, 0.32));
        g.addColorStop(0.55, col);
        g.addColorStop(1, shadeHex(col, -0.4));
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
        b.save();
        b.translate(px, py);
        b.rotate(rot);
        const gb = b.createRadialGradient(0, 0, 0, 0, 0, rx);
        gb.addColorStop(0, "#fff");
        gb.addColorStop(1, "#5a5a5a");
        b.fillStyle = gb;
        b.beginPath();
        b.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        b.fill();
        b.restore();
      });
    }
    function stone(c, b, Sz, x, y, Rr, col, r) {
      const k = 5 + ((r() * 4) | 0),
        pts = [];
      for (let j = 0; j < k; j++) {
        const a = (j / k) * Math.PI * 2 + r() * 0.5,
          rr = Rr * (0.6 + r() * 0.4);
        pts.push([Math.cos(a) * rr * 1.25, Math.sin(a) * rr * 0.85]);
      }
      const path = (ctx) => {
        ctx.beginPath();
        pts.forEach((p, i) =>
          i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]),
        );
        ctx.closePath();
      };
      wrapEach(Sz, x, y, Rr * 1.3, (px, py) => {
        c.save();
        c.translate(px, py);
        path(c);
        const g = c.createLinearGradient(-Rr, -Rr, Rr, Rr);
        g.addColorStop(0, shadeHex(col, 0.25));
        g.addColorStop(1, shadeHex(col, -0.35));
        c.fillStyle = g;
        c.fill();
        c.strokeStyle = "rgba(0,0,0,0.6)";
        c.lineWidth = 2;
        c.stroke();
        c.restore();
        b.save();
        b.translate(px, py);
        path(b);
        b.fillStyle = "#cfcfcf";
        b.fill();
        b.strokeStyle = "#222";
        b.lineWidth = 3;
        b.stroke();
        b.restore();
      });
    }
    function cracks(c, b, Sz, n, col, r) {
      for (let i = 0; i < n; i++) {
        let x = r() * Sz,
          y = r() * Sz;
        c.beginPath();
        b.beginPath();
        c.moveTo(x, y);
        b.moveTo(x, y);
        for (let j = 0; j < 6; j++) {
          x += -30 + r() * 60;
          y += 6 + r() * 30;
          c.lineTo(x, y);
          b.lineTo(x, y);
        }
        c.strokeStyle = col;
        c.lineWidth = 1.6;
        c.stroke();
        b.strokeStyle = "#2a2a2a";
        b.lineWidth = 2.5;
        b.stroke();
      }
    }
    function makeTex(paint, seed, opts = {}) {
      const Sz = TS,
        k = Sz / 1024,
        r = rng(seed);
      const cc = document.createElement("canvas"),
        bc = document.createElement("canvas");
      cc.width = cc.height = bc.width = bc.height = Sz;
      const c = cc.getContext("2d"),
        b = bc.getContext("2d");
      b.fillStyle = "#808080";
      b.fillRect(0, 0, Sz, Sz);
      c.fillStyle = "#3a342e";
      c.fillRect(0, 0, Sz, Sz);
      const map = new THREE.CanvasTexture(cc),
        bump = new THREE.CanvasTexture(bc);
      // crtanje teksture ide u red, jednu po jednu, da stranica ne "zastane" pri učitavanju
      texQueue.push(() => {
        paint(c, b, Sz, k, r);
        map.needsUpdate = true;
        bump.needsUpdate = true;
      });
      for (const t of [map, bump]) {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = ANISO;
      }
      map.colorSpace = THREE.SRGBColorSpace;
      if (opts.repeat) {
        map.repeat.set(opts.repeat, opts.repeat);
        bump.repeat.copy(map.repeat);
      }
      return { map, bump };
    }
    const n2 = (k, n) => Math.round(n * k * k);
    const texQueue = [];
    const idle = window.requestIdleCallback
      ? (f) => window.requestIdleCallback(f, { timeout: 120 })
      : (f) => setTimeout(f, 16);
    function pumpTextures() {
      if (disposed) return;
      const job = texQueue.shift();
      if (job) job();
      if (texQueue.length) idle(pumpTextures);
    }

    const P = {
      asphalt: (c, b, Sz, k, r) => {
        c.fillStyle = "#1e1f22";
        c.fillRect(0, 0, Sz, Sz);
        speckle(
          c,
          b,
          Sz,
          n2(k, 16000),
          ["#2b2c30", "#34363a", "#3e4045", "#4b4d53", "#17181b"],
          0.6 * k,
          2.2 * k,
          r,
          1,
        );
        speckle(
          c,
          b,
          Sz,
          n2(k, 900),
          ["#6f7177", "#85878c"],
          1 * k,
          2.6 * k,
          r,
          1,
        );
      },
      tampon: (c, b, Sz, k, r) => {
        c.fillStyle = "#6a635a";
        c.fillRect(0, 0, Sz, Sz);
        speckle(
          c,
          b,
          Sz,
          n2(k, 9000),
          ["#48433d", "#6a645c", "#77706a", "#3d3833"],
          0.8 * k,
          2.2 * k,
          r,
          1,
        );
        for (let i = 0; i < n2(k, 1500); i++) {
          const rx = (2.5 + r() * 6) * k;
          pebble(
            c,
            b,
            Sz,
            r() * Sz,
            r() * Sz,
            rx,
            rx * (0.6 + r() * 0.35),
            r() * 3.14,
            pick(r, [
              "#8a8378",
              "#6f6a62",
              "#9b948a",
              "#5a554e",
              "#a39a8c",
              "#7d6f5e",
            ]),
          );
        }
      },
      fill: (c, b, Sz, k, r) => {
        c.fillStyle = "#5a4634";
        c.fillRect(0, 0, Sz, Sz);
        blotch(
          c,
          Sz,
          n2(k, 140),
          ["#2f2419", "#5a4634", "#3a2c20"],
          20 * k,
          90 * k,
          0.28,
          r,
        );
        speckle(
          c,
          b,
          Sz,
          n2(k, 9000),
          ["#3a2d21", "#5b4836", "#6b5845", "#2c2219"],
          0.8 * k,
          2.4 * k,
          r,
          1,
        );
        for (let i = 0; i < n2(k, 650); i++) {
          const rx = (3 + r() * 13) * k;
          pebble(
            c,
            b,
            Sz,
            r() * Sz,
            r() * Sz,
            rx,
            rx * (0.55 + r() * 0.4),
            r() * 3.14,
            pick(r, ["#6b5a48", "#7d6a55", "#55473a", "#8a8378", "#6c655c"]),
          );
        }
        for (let i = 0; i < n2(k, 40); i++) {
          const x = r() * Sz,
            y = r() * Sz,
            w = (10 + r() * 18) * k,
            h = (6 + r() * 8) * k,
            a = r() * 3.14;
          wrapEach(Sz, x, y, w, (px, py) => {
            c.save();
            c.translate(px, py);
            c.rotate(a);
            c.fillStyle = pick(r, ["#7a3b2a", "#8a4a35", "#6a3324"]);
            c.fillRect(-w / 2, -h / 2, w, h);
            c.restore();
          });
        }
      },
      clay: (c, b, Sz, k, r) => {
        c.fillStyle = "#7a4a28";
        c.fillRect(0, 0, Sz, Sz);
        blotch(
          c,
          Sz,
          n2(k, 70),
          ["#6a3e20", "#8d5a33", "#5c341a", "#9a6a40"],
          120 * k,
          380 * k,
          0.32,
          r,
          0.07,
        );
        c.globalAlpha = 0.08;
        c.strokeStyle = "#3d2210";
        c.lineWidth = 1.5 * k;
        for (let i = -Sz; i < Sz * 2; i += 14 * k) {
          c.beginPath();
          c.moveTo(i, 0);
          c.lineTo(i + Sz * 0.6, Sz);
          c.stroke();
        }
        c.globalAlpha = 1;
        speckle(
          c,
          b,
          Sz,
          n2(k, 7000),
          ["#653c1f", "#8a5a35", "#4e2c14", "#a0714a"],
          0.6 * k,
          1.8 * k,
          r,
          0,
        );
        for (let y = 0; y < Sz; y += 3 * k) {
          b.globalAlpha = 0.25;
          b.fillStyle = r() < 0.5 ? "#9a9a9a" : "#6a6a6a";
          b.fillRect(0, y, Sz, 1.5 * k);
        }
        b.globalAlpha = 1;
        for (let i = 0; i < n2(k, 110); i++) {
          const rx = (2 + r() * 4) * k;
          pebble(
            c,
            b,
            Sz,
            r() * Sz,
            r() * Sz,
            rx,
            rx * 0.8,
            r() * 3,
            pick(r, ["#3c2412", "#55331a", "#b08a5a"]),
          );
        }
      },
      gravel: (c, b, Sz, k, r) => {
        c.fillStyle = "#6e573c";
        c.fillRect(0, 0, Sz, Sz);
        speckle(
          c,
          b,
          Sz,
          n2(k, 12000),
          ["#8a7050", "#5e4a33", "#9c8462", "#4c3b28"],
          0.8 * k,
          2.2 * k,
          r,
          1,
        );
        for (let i = 0; i < n2(k, 1500); i++) {
          const rx = (4 + Math.pow(r(), 1.6) * 18) * k;
          pebble(
            c,
            b,
            Sz,
            r() * Sz,
            r() * Sz,
            rx,
            rx * (0.55 + r() * 0.35),
            r() * 3.14,
            pick(r, [
              "#b39a74",
              "#9c8360",
              "#c8b490",
              "#7b6448",
              "#d9c7a5",
              "#5e5142",
              "#8f8f88",
              "#a8a59c",
            ]),
          );
        }
      },
      water: (c, b, Sz, k, r) => {
        c.fillStyle = "#263437";
        c.fillRect(0, 0, Sz, Sz);
        speckle(
          c,
          b,
          Sz,
          n2(k, 9000),
          ["#33464a", "#1d292b", "#3e5559"],
          0.8 * k,
          2.2 * k,
          r,
          1,
        );
        for (let i = 0; i < n2(k, 1300); i++) {
          const rx = (4 + Math.pow(r(), 1.6) * 16) * k;
          pebble(
            c,
            b,
            Sz,
            r() * Sz,
            r() * Sz,
            rx,
            rx * (0.55 + r() * 0.35),
            r() * 3.14,
            pick(r, [
              "#6c7b78",
              "#5a6968",
              "#8a9893",
              "#48585a",
              "#3c4a4c",
              "#7f8d88",
            ]),
          );
        }
      },
      rock: (c, b, Sz, k, r) => {
        c.fillStyle = "#2a2724";
        c.fillRect(0, 0, Sz, Sz);
        speckle(
          c,
          b,
          Sz,
          n2(k, 5000),
          ["#34302c", "#221f1c"],
          1 * k,
          3 * k,
          r,
          1,
        );
        for (let i = 0; i < n2(k, 210); i++)
          stone(
            c,
            b,
            Sz,
            r() * Sz,
            r() * Sz,
            (18 + r() * 70) * k,
            pick(r, ["#3b3733", "#46413b", "#35312d", "#504a43", "#2f2b28"]),
            r,
          );
        cracks(c, b, Sz, n2(k, 50), "rgba(10,9,8,0.8)", r);
      },
      deep: (c, b, Sz, k, r) => {
        c.fillStyle = "#1b1917";
        c.fillRect(0, 0, Sz, Sz);
        for (let i = 0; i < n2(k, 140); i++)
          stone(
            c,
            b,
            Sz,
            r() * Sz,
            r() * Sz,
            (24 + r() * 80) * k,
            pick(r, ["#2a2623", "#25221f", "#302c28"]),
            r,
          );
        cracks(c, b, Sz, n2(k, 40), "rgba(5,5,4,0.85)", r);
      },
      site: (c, b, Sz, k, r) => {
        c.fillStyle = "#3a332c";
        c.fillRect(0, 0, Sz, Sz);
        blotch(
          c,
          Sz,
          n2(k, 120),
          ["#2a241f", "#4a4038", "#5a4a3a", "#26221e"],
          30 * k,
          140 * k,
          0.35,
          r,
        );
        speckle(
          c,
          b,
          Sz,
          n2(k, 12000),
          ["#4a4038", "#2c2621", "#5c5145", "#6a5f52"],
          0.8 * k,
          2.4 * k,
          r,
          1,
        );
        c.globalAlpha = 0.18;
        c.fillStyle = "#16120f";
        for (const yy of [0.22, 0.29, 0.66, 0.73])
          for (let x = 0; x < Sz; x += 9 * k)
            c.fillRect(x, yy * Sz + Math.sin(x * 0.01) * 6 * k, 5 * k, 22 * k);
        c.globalAlpha = 1;
      },
      sand: (c, b, Sz, k, r) => {
        c.fillStyle = "#b39a72";
        c.fillRect(0, 0, Sz, Sz);
        speckle(
          c,
          b,
          Sz,
          n2(k, 22000),
          ["#b39a72", "#8a7353", "#c4ad86", "#7a6448"],
          0.7 * k,
          2 * k,
          r,
          1,
        );
      },
      ground: (c, b, Sz, k, r) => {
        c.fillStyle = "#18191c";
        c.fillRect(0, 0, Sz, Sz);
        blotch(
          c,
          Sz,
          n2(k, 60),
          ["#202125", "#121316"],
          40 * k,
          160 * k,
          0.5,
          r,
        );
        speckle(
          c,
          b,
          Sz,
          n2(k, 10000),
          ["#232428", "#2c2d31", "#101113"],
          0.8 * k,
          2 * k,
          r,
          1,
        );
      },
    };

    const T = {};
    idle(pumpTextures);
    const texSeeds = {
      sand: 21,
      asphalt: 11,
      tampon: 12,
      fill: 13,
      clay: 14,
      gravel: 15,
      water: 16,
      rock: 17,
      deep: 18,
      site: 19,
      ground: 20,
    };
    for (const key in P) T[key] = makeTex(P[key], texSeeds[key]);
    T.ground.map.repeat.set(1 / 6, 1 / 6);
    T.ground.bump.repeat.set(1 / 6, 1 / 6);

    const layerMat = (t, o = {}) =>
      new THREE.MeshStandardMaterial({
        map: t.map,
        bumpMap: t.bump,
        bumpScale: o.bump ?? 2.2,
        roughness: o.rough ?? 0.92,
        metalness: 0,
        color: o.color ?? 0xffffff,
      });
    const M = {
      asphalt: layerMat(T.asphalt, { rough: 0.85, bump: 1.5 }),
      tampon: layerMat(T.tampon, { bump: 3 }),
      fill: layerMat(T.fill, { bump: 2.5 }),
      clay: layerMat(T.clay, { rough: 0.82, bump: 1.2 }),
      gravel: layerMat(T.gravel, { bump: 3.5 }),
      water: layerMat(T.water, { rough: 0.5, bump: 3.5 }),
      rock: layerMat(T.rock, { rough: 0.78, bump: 4 }),
      deep: layerMat(T.deep, { rough: 0.85, bump: 4 }),
      site: layerMat(T.site, { rough: 0.95, bump: 1.6, color: 0xd8d0c8 }),
      ground: new THREE.MeshStandardMaterial({
        map: T.ground.map,
        roughness: 0.95,
        color: 0xbcbcbc,
      }),
    };

    /* =========== NEBO, MESEC, TLO =========== */
    const skyU = { uTime: { value: 0 } };
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(3000, 48, 24),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: skyU,
        vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
        fragmentShader: `varying vec3 vDir; uniform float uTime;
        float h21(vec2 p){ p = fract(p*vec2(233.34, 851.73)); p += dot(p, p+23.45); return fract(p.x*p.y); }
        void main(){
          vec3 d = normalize(vDir); float h = d.y;
          vec3 top = vec3(0.006,0.010,0.024), mid = vec3(0.025,0.040,0.080), hor = vec3(0.085,0.080,0.100);
          vec3 col = mix(hor, mid, smoothstep(-0.02, 0.16, h));
          col = mix(col, top, smoothstep(0.16, 0.7, h));
          vec3 cd = normalize(vec3(0.45, 0.0, -1.0));
          float g = pow(max(dot(normalize(vec3(d.x, 0.0, d.z)), cd), 0.0), 2.0) * exp(-max(h, 0.0) * 8.0);
          col += vec3(0.60, 0.30, 0.11) * g * 0.42;
          vec2 uv = vec2(atan(d.z, d.x) * 110.0, asin(clamp(d.y, -1.0, 1.0)) * 110.0);
          vec2 id = floor(uv); vec2 f = fract(uv) - 0.5; float r = h21(id);
          float s = step(0.991, r) * smoothstep(0.32, 0.0, length(f)) * smoothstep(0.1, 0.4, h);
          s *= 0.65 + 0.35 * sin(uTime * 1.3 + r * 50.0);
          col += vec3(0.85, 0.9, 1.0) * s * (0.6 + 2.4 * fract(r * 17.0));
          if (h < 0.0) col = mix(hor, vec3(0.02, 0.022, 0.03), smoothstep(0.0, -0.08, h));
          gl_FragColor = vec4(col, 1.0);
        }`,
      }),
    );
    sky.renderOrder = -10;
    sky.frustumCulled = false;
    scene.add(sky);

    const moonTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const g = c.getContext("2d");
      let gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      gr.addColorStop(0, "rgba(255,250,235,1)");
      gr.addColorStop(0.16, "rgba(255,248,230,1)");
      gr.addColorStop(0.2, "rgba(200,210,240,0.35)");
      gr.addColorStop(0.5, "rgba(120,140,200,0.08)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = "rgba(180,175,165,0.35)";
      [
        [118, 120, 7],
        [138, 132, 5],
        [126, 142, 4],
      ].forEach(([x, y, r]) => {
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
      });
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const moon = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: moonTex,
        color: new THREE.Color(1.6, 1.6, 1.55),
        fog: false,
        depthWrite: false,
        transparent: true,
      }),
    );
    moon.scale.set(230, 230, 1);
    moon.position.copy(V(0.62, 0.2, -0.76).normalize().multiplyScalar(2600));
    sky.add(moon);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(5000, 5000),
      M.ground,
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.03, -2500);
    ground.receiveShadow = true;
    {
      const uv = ground.geometry.attributes.uv;
      const pos = ground.geometry.attributes.position;
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, pos.getX(i) / TILE, pos.getY(i) / TILE);
    }
    scene.add(ground);

    /* =========== PRESEK TLA =========== */
    const X0 = -90,
      X1 = 90,
      ZB = -70,
      YB = -16,
      ZF = -0.006;
    const PIT = { x0: 2.5, x1: 12.2, z0: -7, d: 2.6 };
    const LAY = [
      { k: "asfalt", a: 0, b: 0.12, m: M.asphalt, amp: 0 },
      { k: "tampon", a: 0.12, b: 0.5, m: M.tampon, amp: 0.006 },
      { k: "instal", a: 0.5, b: 1.8, m: M.fill, amp: 0.03 },
      { k: "glina", a: 1.8, b: 3.5, m: M.clay, amp: 0.1 },
      { k: "sljunak", a: 3.5, b: 5.0, m: M.gravel, amp: 0.13 },
      { k: "voda", a: 5.0, b: 6.0, m: M.water, amp: 0.03 },
      { k: "stena", a: 6.0, b: 8.6, m: M.rock, amp: 0.17 },
      { k: "dno", a: 8.6, b: -YB, m: M.deep, amp: 0.12 },
    ];
    const waves = LAY.map((L) => {
      const p = [R() * 6.28, R() * 6.28, R() * 6.28];
      return (x) =>
        -(
          L.a +
          L.amp *
            (0.6 * Math.sin(x * 0.55 + p[0]) +
              0.3 * Math.sin(x * 1.7 + p[1]) +
              0.1 * Math.sin(x * 4.3 + p[2]))
        );
    });
    const bottomOf = (i) => (i + 1 < LAY.length ? waves[i + 1] : () => YB);

    function faceMesh(x0, x1, top, bot, mat) {
      const s = new THREE.Shape();
      const n = Math.max(2, Math.ceil((x1 - x0) / 0.25));
      s.moveTo(x0, top(x0));
      for (let i = 1; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n;
        s.lineTo(x, top(x));
      }
      for (let i = n; i >= 0; i--) {
        const x = x0 + ((x1 - x0) * i) / n;
        s.lineTo(x, bot(x));
      }
      const g = new THREE.ShapeGeometry(s);
      const pos = g.attributes.position,
        uv = g.attributes.uv;
      for (let i = 0; i < pos.count; i++)
        uv.setXY(i, pos.getX(i) / TILE, pos.getY(i) / TILE);
      const m = new THREE.Mesh(g, mat);
      m.receiveShadow = true;
      return m;
    }
    function worldUV(g) {
      const p = g.attributes.position,
        nn = g.attributes.normal,
        uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const ax = Math.abs(nn.getX(i)),
          ay = Math.abs(nn.getY(i));
        let u, v;
        if (ax > 0.5) {
          u = p.getZ(i);
          v = p.getY(i);
        } else if (ay > 0.5) {
          u = p.getX(i);
          v = p.getZ(i);
        } else {
          u = p.getX(i);
          v = p.getY(i);
        }
        uv.setXY(i, u / TILE, v / TILE);
      }
    }
    function box(x0, x1, y0, y1, z0, z1, mat) {
      const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
      g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      worldUV(g);
      const m = new THREE.Mesh(g, mat);
      m.receiveShadow = true;
      return m;
    }
    const strata = new THREE.Group();
    scene.add(strata);
    LAY.forEach((L, i) => {
      const top = waves[i],
        bot = bottomOf(i);
      const mats = i === 0 ? [L.m, L.m, M.site, L.m, L.m, L.m] : L.m;
      if (L.b <= PIT.d) {
        strata.add(
          faceMesh(X0, PIT.x0, top, bot, L.m),
          faceMesh(PIT.x1, X1, top, bot, L.m),
        );
        strata.add(
          box(X0, PIT.x0, -L.b, -L.a, ZB, ZF, mats),
          box(PIT.x1, X1, -L.b, -L.a, ZB, ZF, mats),
          box(PIT.x0, PIT.x1, -L.b, -L.a, ZB, PIT.z0, mats),
        );
      } else if (L.a < PIT.d) {
        strata.add(
          faceMesh(X0, PIT.x0, top, bot, L.m),
          faceMesh(PIT.x1, X1, top, bot, L.m),
          faceMesh(PIT.x0, PIT.x1, () => -PIT.d, bot, L.m),
        );
        strata.add(
          box(X0, PIT.x0, -PIT.d, -L.a, ZB, ZF, L.m),
          box(PIT.x1, X1, -PIT.d, -L.a, ZB, ZF, L.m),
          box(PIT.x0, PIT.x1, -PIT.d, -L.a, ZB, PIT.z0, L.m),
        );
        strata.add(box(X0, X1, -L.b, -PIT.d, ZB, ZF, L.m));
      } else {
        strata.add(faceMesh(X0, X1, top, bot, L.m));
        strata.add(
          box(X0, X1, i === LAY.length - 1 ? YB : -L.b, -L.a, ZB, ZF, L.m),
        );
      }
    });

    // linija podzemne vode + oznaka NPV
    let waterLineMat = null;
    {
      const w = waves[5];
      waterLineMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(0.32, 0.8, 1.45),
        transparent: true,
        opacity: 0,
      });
      const line = faceMesh(
        X0,
        X1,
        (x) => w(x) + 0.014,
        (x) => w(x) - 0.014,
        waterLineMat,
      );
      line.position.z = 0.004;
      strata.add(line);
    }
    function labelPlane(text, h = 0.075, opts = {}) {
      const c = document.createElement("canvas"),
        g = c.getContext("2d");
      const fs = 64;
      g.font = `500 ${fs}px "IBM Plex Mono", ui-monospace, monospace`;
      const tw =
        Math.ceil(g.measureText(text).width) + 48 + (opts.icon ? 90 : 0);
      c.width = tw;
      c.height = 104;
      g.font = `500 ${fs}px "IBM Plex Mono", ui-monospace, monospace`;
      g.fillStyle = opts.bg || "rgba(10,9,8,0.84)";
      g.fillRect(0, 0, c.width, c.height);
      let x = 24;
      if (opts.icon === "npv") {
        g.strokeStyle = "#8fd0ff";
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(24, 22);
        g.lineTo(84, 22);
        g.lineTo(54, 60);
        g.closePath();
        g.stroke();
        g.beginPath();
        g.moveTo(20, 74);
        g.lineTo(88, 74);
        g.moveTo(34, 88);
        g.lineTo(74, 88);
        g.stroke();
        x = 110;
      }
      g.fillStyle = opts.color || "#F2EDE6";
      g.textBaseline = "middle";
      g.fillText(text, x, 54);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = ANISO;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry((h * c.width) / c.height, h),
        new THREE.MeshBasicMaterial({
          map: t,
          transparent: true,
          depthWrite: false,
        }),
      );
      m.userData.w = (h * c.width) / c.height;
      return m;
    }
    {
      const lx = 1.9,
        ly = waves[5](lx) + 0.12;
      const npv = labelPlane("NPV −5,00 m", 0.11, {
        icon: "npv",
        color: "#bfe6ff",
      });
      npv.position.set(lx + npv.userData.w / 2, ly, 0.012);
      strata.add(npv);
    }

    // instalacije (cevi idu u dubinu, vidimo njihov presek)
    const pipeGroup = new THREE.Group();
    strata.add(pipeGroup);
    const sandMat = new THREE.MeshStandardMaterial({
      roughness: 1,
      map: T.sand.map,
      bumpMap: T.sand.bump,
      bumpScale: 1.5,
    });
    function sandBed(x, y, w, h) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sandMat);
      m.position.set(x, y, 0.003);
      m.receiveShadow = true;
      pipeGroup.add(m);
    }
    function pipe(x, y, r, color, hollow, label) {
      const g = new THREE.CylinderGeometry(r, r, 30, 28, 1, false);
      g.rotateX(Math.PI / 2);
      g.translate(x, y, -15 + 0.016);
      const m = new THREE.Mesh(
        g,
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.45,
          metalness: 0.05,
        }),
      );
      pipeGroup.add(m);
      if (hollow) {
        const inner = new THREE.Mesh(
          new THREE.CircleGeometry(r * 0.8, 28),
          new THREE.MeshStandardMaterial({ color: 0x0b0a09, roughness: 1 }),
        );
        inner.position.set(x, y, 0.0175);
        pipeGroup.add(inner);
      }
      if (label) {
        const l = labelPlane(label);
        l.position.set(x + r + 0.05 + l.userData.w / 2, y, 0.02);
        pipeGroup.add(l);
      }
    }
    function tape(x, y, w, color) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.018, 0.02),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.15,
          roughness: 0.6,
        }),
      );
      m.position.set(x, y, 0.01);
      pipeGroup.add(m);
    }
    sandBed(0.62, -0.72, 0.34, 0.14);
    [
      [0.53, 0xe87a2e],
      [0.62, 0x3ba55c],
      [0.71, 0x3d7dd8],
    ].forEach(([x, c]) => pipe(x, -0.72, 0.036, c, true));
    {
      const l = labelPlane("OPTIKA");
      l.position.set(0.77 + l.userData.w / 2, -0.72, 0.02);
      pipeGroup.add(l);
    }
    sandBed(1.22, -0.88, 0.3, 0.15);
    tape(1.22, -0.64, 0.24, 0xd63b2f);
    [
      [1.14, 0x8b5a2b],
      [1.22, 0x555555],
      [1.3, 0x9a9a9a],
    ].forEach(([x, core]) => {
      pipe(x, -0.88, 0.035, 0x131313, false);
      const cm = new THREE.Mesh(
        new THREE.CircleGeometry(0.016, 16),
        new THREE.MeshStandardMaterial({
          color: core,
          metalness: 0.6,
          roughness: 0.35,
        }),
      );
      cm.position.set(x, -0.88, 0.0175);
      pipeGroup.add(cm);
    });
    {
      const l = labelPlane("STRUJA");
      l.position.set(1.37 + l.userData.w / 2, -0.88, 0.02);
      pipeGroup.add(l);
    }
    sandBed(1.9, -1.0, 0.22, 0.22);
    tape(1.9, -0.76, 0.22, 0xf5c400);
    pipe(1.9, -1.0, 0.056, 0xf5c400, true, "GAS");
    sandBed(0.62, -1.3, 0.28, 0.28);
    pipe(0.62, -1.3, 0.08, 0x2f6fd0, true, "VODOVOD Ø160");
    sandBed(1.45, -1.52, 0.44, 0.44);
    pipe(1.45, -1.52, 0.16, 0xc2662d, true, "KANALIZACIJA Ø315");

    // gomila iskopane zemlje, zemlja na dnu jame, betonske cevi
    function lump(rad, detail, sx, sy, sz, mat, seed) {
      const g = new THREE.IcosahedronGeometry(rad, detail);
      const p = g.attributes.position;
      const r = rng(seed);
      const ph = [r() * 6, r() * 6, r() * 6];
      for (let i = 0; i < p.count; i++) {
        const v = V(p.getX(i), p.getY(i), p.getZ(i));
        const n =
          1 +
          0.12 * Math.sin(v.x * 3 + ph[0]) * Math.sin(v.z * 3.4 + ph[1]) +
          0.07 * Math.sin(v.y * 6 + ph[2]) +
          (r() - 0.5) * 0.05;
        p.setXYZ(i, v.x * n * sx, v.y * n * sy, v.z * n * sz);
      }
      g.computeVertexNormals();
      worldUV(g);
      const m = new THREE.Mesh(g, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    }
    const dirtMat = new THREE.MeshStandardMaterial({
      map: T.clay.map,
      bumpMap: T.clay.bump,
      bumpScale: 2,
      roughness: 0.95,
      color: 0x8a7a6a,
    });
    // bez bump mape za sitne/animirane komade (izbegava NaN piksele kad su skoro nevidljivi)
    const dirtMatSmall = new THREE.MeshStandardMaterial({
      map: T.clay.map,
      roughness: 0.95,
      color: 0x8a7a6a,
    });
    const heap = lump(1, 4, 3.4, 1.5, 2.6, dirtMat, 5);
    heap.position.set(-4, -0.15, -11);
    scene.add(heap);
    {
      const concrete = new THREE.MeshStandardMaterial({
        color: 0x77736d,
        roughness: 0.9,
      });
      const inner = new THREE.MeshStandardMaterial({
        color: 0x2a2826,
        roughness: 1,
        side: THREE.BackSide,
      });
      [
        [-12, 0.55, -14.5],
        [-12, 0.55, -12.3],
        [-12, 1.5, -13.4],
      ].forEach(([x, y, z]) => {
        const g = new THREE.CylinderGeometry(0.55, 0.55, 2.2, 28, 1, true);
        g.rotateZ(Math.PI / 2);
        const m = new THREE.Mesh(g, concrete);
        m.position.set(x, y, z);
        m.castShadow = m.receiveShadow = true;
        scene.add(m);
        const mi = new THREE.Mesh(
          new THREE.CylinderGeometry(0.47, 0.47, 2.2, 28, 1, true).rotateZ(
            Math.PI / 2,
          ),
          inner,
        );
        mi.position.copy(m.position);
        scene.add(mi);
        const ringG = new THREE.RingGeometry(0.47, 0.55, 28);
        [-1.1, 1.1].forEach((dx) => {
          const rg = new THREE.Mesh(ringG, concrete);
          rg.rotation.y = Math.PI / 2;
          rg.position.set(x + dx, y, z);
          scene.add(rg);
        });
      });
    }

    /* =========== ULICA, OGRADA, RASVETA =========== */
    const props = new THREE.Group();
    scene.add(props);
    {
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(400, 8.6),
        new THREE.MeshStandardMaterial({
          map: T.asphalt.map,
          roughness: 0.55,
          color: 0x9a9a9a,
        }),
      );
      road.rotation.x = -Math.PI / 2;
      road.position.set(0, 0.006, -24.8);
      road.receiveShadow = true;
      const uv = road.geometry.attributes.uv,
        pp = road.geometry.attributes.position;
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, pp.getX(i) / TILE, pp.getY(i) / TILE);
      props.add(road);
      const dash = new THREE.InstancedMesh(
        new THREE.BoxGeometry(3, 0.01, 0.13),
        new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.6 }),
        45,
      );
      for (let i = 0; i < 45; i++)
        dash.setMatrixAt(
          i,
          new THREE.Matrix4().makeTranslation(-200 + i * 9, 0.012, -24.8),
        );
      props.add(dash);
      const curbMat = new THREE.MeshStandardMaterial({
        color: 0x5f5d59,
        roughness: 0.9,
      });
      [
        [-19.4, 2.2],
        [-30.2, 2.2],
      ].forEach(([z, w]) => {
        const s = new THREE.Mesh(new THREE.BoxGeometry(400, 0.15, w), curbMat);
        s.position.set(0, 0.075, z);
        s.receiveShadow = true;
        props.add(s);
      });
    }
    // ograda gradilišta
    {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g = c.getContext("2d");
      g.strokeStyle = "rgba(200,200,200,0.9)";
      g.lineWidth = 3;
      for (let i = 0; i <= 128; i += 16) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, 128);
        g.stroke();
        g.beginPath();
        g.moveTo(0, i);
        g.lineTo(128, i);
        g.stroke();
      }
      const t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(9, 5);
      const meshMat = new THREE.MeshStandardMaterial({
        map: t,
        alphaMap: t,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        color: 0x9aa0a6,
        metalness: 0.5,
        roughness: 0.5,
      });
      const postMat = new THREE.MeshStandardMaterial({
        color: 0x8a8f95,
        metalness: 0.6,
        roughness: 0.4,
      });
      const footMat = new THREE.MeshStandardMaterial({
        color: 0x55524e,
        roughness: 0.9,
      });
      const panelG = new THREE.PlaneGeometry(3.4, 2.0),
        postG = new THREE.CylinderGeometry(0.025, 0.025, 2.05, 8),
        footG = new THREE.BoxGeometry(0.7, 0.14, 0.22);
      const runs = [
        [
          [-26, -18.2],
          [30, -18.2],
        ],
        [
          [-26, -18.2],
          [-26, -0.6],
        ],
        [
          [30, -18.2],
          [30, -0.6],
        ],
      ];
      const panels = [],
        posts = [],
        feet = [];
      const o3 = new THREE.Object3D();
      const mat4 = (x, y, z, ry) => {
        o3.position.set(x, y, z);
        o3.rotation.set(0, ry, 0);
        o3.updateMatrix();
        return o3.matrix.clone();
      };
      for (const [[ax, az], [bx, bz]] of runs) {
        const len = Math.hypot(bx - ax, bz - az),
          n = Math.round(len / 3.45),
          ang = Math.atan2(bz - az, bx - ax);
        for (let i = 0; i < n; i++) {
          const t0 = (i + 0.5) / n,
            t1 = i / n;
          panels.push(
            mat4(ax + (bx - ax) * t0, 1.08, az + (bz - az) * t0, -ang),
          );
          posts.push(mat4(ax + (bx - ax) * t1, 1.08, az + (bz - az) * t1, 0));
          feet.push(mat4(ax + (bx - ax) * t1, 0.07, az + (bz - az) * t1, -ang));
        }
      }
      // ograda kao 3 "instancirana" objekta = 3 poziva ka grafičkoj umesto ~90
      [
        [panelG, meshMat, panels],
        [postG, postMat, posts],
        [footG, footMat, feet],
      ].forEach(([g, m, list]) => {
        const im = new THREE.InstancedMesh(g, m, list.length);
        list.forEach((mm, i) => im.setMatrixAt(i, mm));
        props.add(im);
      });
    }
    // ulične svetiljke
    const glowTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g = c.getContext("2d");
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(0.35, "rgba(255,255,255,0.35)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    const lampHeadMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(5, 3.6, 2.2),
    });
    {
      const poleMat = new THREE.MeshStandardMaterial({
        color: 0x1b1d21,
        metalness: 0.6,
        roughness: 0.5,
      });
      const coneMat = new THREE.MeshBasicMaterial({
        color: 0xffc98a,
        transparent: true,
        opacity: 0.045,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const poolMat = new THREE.MeshBasicMaterial({
        map: glowTex,
        color: 0xffb46a,
        transparent: true,
        opacity: 0.32,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const XS = [-52, -28, -4, 20, 44, 68];
      const inst = (g, m, pos, rx = 0) => {
        const im = new THREE.InstancedMesh(g, m, XS.length),
          o = new THREE.Object3D();
        XS.forEach((x, i) => {
          o.position.set(x, pos[0], pos[1]);
          o.rotation.set(rx, 0, 0);
          o.updateMatrix();
          im.setMatrixAt(i, o.matrix);
        });
        props.add(im);
      };
      inst(new THREE.CylinderGeometry(0.08, 0.11, 8, 10), poleMat, [4, -19.5]);
      inst(new THREE.BoxGeometry(0.08, 0.08, 1.6), poleMat, [7.95, -20.2]);
      inst(new THREE.BoxGeometry(0.34, 0.1, 0.6), lampHeadMat, [7.9, -21.0]);
      inst(new THREE.PlaneGeometry(9, 9), poolMat, [0.02, -21.5], -Math.PI / 2);
    }
    // reflektorski stub na gradilištu
    const tower = new THREE.Group();
    tower.position.set(4, 0, -12.5);
    scene.add(tower);
    {
      const yel = new THREE.MeshStandardMaterial({
        color: 0xd99a0b,
        roughness: 0.5,
        metalness: 0.2,
      });
      const dark = new THREE.MeshStandardMaterial({
        color: 0x24262a,
        roughness: 0.6,
        metalness: 0.5,
      });
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 1.3), yel);
      base.position.y = 0.75;
      base.castShadow = true;
      tower.add(base);
      [
        [-0.8, 0.5],
        [0.8, 0.5],
        [-0.8, -0.5],
        [0.8, -0.5],
      ].forEach(([x, z]) => {
        const w = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.28, 0.2, 16).rotateX(Math.PI / 2),
          dark,
        );
        w.position.set(x, 0.28, z * 1.4);
        tower.add(w);
      });
      const mast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.1, 7.2, 10),
        dark,
      );
      mast.position.y = 4.7;
      mast.castShadow = true;
      tower.add(mast);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.08), dark);
      bar.position.y = 8.25;
      tower.add(bar);
      const lampMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(6, 6, 5.4),
      });
      [-0.75, -0.25, 0.25, 0.75].forEach((x) => {
        const lamp = new THREE.Group();
        lamp.position.set(x, 8.25, 0.05);
        lamp.lookAt(V(9 - 4, -2 - 8.25, -3 + 12.5).add(lamp.position));
        tower.add(lamp);
        const housing = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.3, 0.12),
          dark,
        );
        lamp.add(housing);
        const face = new THREE.Mesh(
          new THREE.PlaneGeometry(0.36, 0.24),
          lampMat,
        );
        face.position.z = 0.065;
        lamp.add(face);
      });
    }

    /* =========== SVETLA =========== */
    const hemi = new THREE.HemisphereLight(0x40507a, 0x120d09, 0.45);
    scene.add(hemi);
    const moonLight = new THREE.DirectionalLight(0x9fb4e6, 0.4);
    moonLight.position.set(62, 40, -76);
    scene.add(moonLight);
    // SVETLA: mali, stalni skup (svako dodatno svetlo usporava svaki piksel). Ostalo su svetleći materijali + bloom.
    const towerSpot = new THREE.SpotLight(0xfff0dc, 260, 70, 0.62, 0.55, 1.5);
    towerSpot.position.set(4, 8.4, -12.3);
    towerSpot.target.position.set(9.5, -1.2, -3.0);
    towerSpot.castShadow = HIGH;
    towerSpot.shadow.mapSize.set(1024, 1024);
    towerSpot.shadow.bias = -0.0003;
    towerSpot.shadow.normalBias = 0.03;
    towerSpot.shadow.camera.near = 1;
    towerSpot.shadow.camera.far = 45;
    scene.add(towerSpot, towerSpot.target);
    const headlamp = new THREE.SpotLight(0xffefd8, 0, 20, 0.9, 0.95, 1.6);
    scene.add(headlamp, headlamp.target);
    const boomLight = new THREE.SpotLight(0xfff0d8, 0, 40, 0.6, 0.8, 1.4);
    scene.add(boomLight, boomLight.target);
    const faceLight = new THREE.DirectionalLight(0xffe2c4, 0.12);
    faceLight.position.set(-6, 4, 30);
    faceLight.target.position.set(2, -4, 0);
    scene.add(faceLight, faceLight.target);

    /* =========== MODELI =========== */
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const bytes = {};
    const totals = {};
    // modeli: opts.modelBase (podrazumevano /models/) ili tačne adrese u opts.modelUrls
    const modelUrl = (name) => MODEL_URLS[name] || MODEL_BASE + name;
    const load = (name) =>
      new Promise((res, rej) =>
        loader.load(
          modelUrl(name),
          res,
          (e) => {
            bytes[name] = e.loaded;
            if (e.total) totals[name] = e.total;
            const L = Object.values(bytes).reduce((a, b) => a + b, 0),
              Tt = Object.values(totals).reduce((a, b) => a + b, 0) || 1;
            loaderBar.style.width =
              Math.min(100, (L / Math.max(Tt, 13.2e6)) * 100) + "%";
          },
          rej,
        ),
      );

    const anim = { ready: false, ex: null };
    let staging = new THREE.Group();
    const amberMats = [];
    const tmpV = V(0, 0, 0),
      tmpV2 = V(0, 0, 0);

    // --- bager ---
    const EX = { x: 15.5, z: -3.6, s: 0.6 };
    const PIV = {
      boom: [3.77, 1.89],
      stick: [7.42, 9.83],
      bucket: [3.83, 11.52],
      eye: [8.88, 10.33],
      base: [8.74, 5.49],
    };
    function rigExcavator(gltf) {
      const src = gltf.scene.getObjectByName("Excavator") || gltf.scene;
      src.updateMatrixWorld(true);
      const parts = {};
      [...src.children].forEach((c) => (parts[c.name] = c));
      const ex = new THREE.Group(),
        lower = new THREE.Group(),
        upper = new THREE.Group();
      ex.add(lower, upper);
      const piv = (parent, at, from) => {
        const p = new THREE.Group();
        p.position.set(0, at[0] - from[0], at[1] - from[1]);
        parent.add(p);
        return p;
      };
      const boomP = piv(upper, PIV.boom, [0, 0]);
      const stickP = piv(boomP, PIV.stick, PIV.boom);
      const bucketP = piv(stickP, PIV.bucket, PIV.stick);
      const put = (name, pivot, at) => {
        const o = parts[name];
        if (!o) return;
        pivot.add(o);
        o.position.y -= at[0];
        o.position.z -= at[1];
      };
      [
        "chassis",
        "sprocket_left",
        "sprocket_right",
        "track_left",
        "track_right",
        "track_guard_left",
        "track_guard_right",
      ].forEach((n) => parts[n] && lower.add(parts[n]));
      [
        "cabin",
        "seat",
        "upper_body",
        "lights_front",
        "lights_cab",
        "cab_handrail",
        "counterweight_rail",
      ].forEach((n) => parts[n] && upper.add(parts[n]));
      [
        "boom",
        "boom_hoses",
        "boom_cyl_a",
        "boom_cyl_b",
        "boom_cyl_c",
        "boom_cyl_d",
      ].forEach((n) => put(n, boomP, PIV.boom));

      // klip cilindra kraka: odvoji ga iz "stick" dela da prati cilindar na grani
      let rodPivot = null;
      if (parts.stick) {
        parts.stick.traverse((o) => {
          if (!o.isMesh || rodPivot || !o.geometry.index) return;
          const g = o.geometry,
            idx = g.index.array,
            pos = g.attributes.position,
            mw = o.matrixWorld;
          const rod = [],
            rest = [];
          for (let i = 0; i < idx.length; i += 3) {
            let cy = 0,
              cz = 0;
            for (let k = 0; k < 3; k++) {
              tmpV.fromBufferAttribute(pos, idx[i + k]).applyMatrix4(mw);
              cy += tmpV.y;
              cz += tmpV.z;
            }
            cy /= 3;
            cz /= 3;
            (cz < 10.02 && cy > 8.35 && o.material.name === "chrome"
              ? rod
              : rest
            ).push(idx[i], idx[i + 1], idx[i + 2]);
          }
          if (rod.length < 30) return;
          const rg = new THREE.BufferGeometry();
          for (const k in g.attributes) rg.setAttribute(k, g.attributes[k]);
          rg.setIndex(rod);
          g.setIndex(rest);
          rodPivot = piv(stickP, PIV.eye, PIV.stick);
          const holder = new THREE.Group();
          holder.matrixAutoUpdate = false;
          holder.matrix
            .makeTranslation(0, -PIV.eye[0], -PIV.eye[1])
            .multiply(mw);
          const rm = new THREE.Mesh(rg, o.material);
          rm.castShadow = true;
          holder.add(rm);
          rodPivot.add(holder);
        });
        put("stick", stickP, PIV.stick);
      }
      put("stick_cylinders", stickP, PIV.stick);
      put("bucket", bucketP, PIV.bucket);

      // tovar zemlje u kašiki
      const load = lump(1, 2, 1.25, 0.7, 1.05, dirtMatSmall, 9);
      load.position.set(0.15, -1.0, -1.25);
      load.visible = false;
      bucketP.add(load);

      // materijali
      ex.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = true;
        o.receiveShadow = true;
        const m = o.material;
        if (!m || m.userData.ik) return;
        m.userData.ik = true;
        switch (m.name) {
          case "paint":
            m.color.setRGB(0.8, 0.5, 0.04);
            m.roughness = 0.48;
            m.metalness = 0.12;
            break;
          case "glass":
            m.transparent = true;
            m.opacity = 0.55;
            m.roughness = 0.05;
            m.metalness = 0.3;
            m.emissive = new THREE.Color(0xffc07a);
            m.emissiveIntensity = 0.12;
            break;
          case "white":
            m.emissive = new THREE.Color(0xfff2d6);
            m.emissiveIntensity = 0.3;
            break;
          case "amber":
            m.emissive = new THREE.Color(0xff8a1a);
            m.emissiveIntensity = 1;
            amberMats.push(m);
            break;
          case "red":
            m.emissive = new THREE.Color(0xff2412);
            m.emissiveIntensity = 1.2;
            break;
          case "chrome":
            m.roughness = 0.18;
            m.metalness = 0.95;
            break;
          case "steel":
            m.roughness = 0.5;
            m.metalness = 0.5;
            break;
        }
      });

      // radna svetla na kabini (okreću se zajedno sa kabinom) + rotaciona lampa
      // svetlo na grani: samo tačke na grani (samo svetlo je u sceni, prati ih svaki frejm)
      const bsPos = new THREE.Object3D();
      bsPos.position.set(0.2, 9.6 - PIV.boom[0], 5.6 - PIV.boom[1]);
      boomP.add(bsPos);
      const bsAim = new THREE.Object3D();
      bsAim.position.set(0, -4 - PIV.boom[0], 12.5 - PIV.boom[1]);
      boomP.add(bsAim);
      boomLight.intensity = 8;
      const beaconMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(4, 1.6, 0.2),
      });
      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.26, 0.4, 14),
        beaconMat,
      );
      beacon.position.set(2.4, 7.25, 2.2);
      upper.add(beacon);

      ex.scale.setScalar(EX.s);
      ex.rotation.y = -Math.PI / 2;
      ex.position.set(EX.x, 0, EX.z);
      staging.add(ex);
      return {
        ex,
        upper,
        boomP,
        stickP,
        bucketP,
        rodPivot,
        load,
        beaconMat,
        bsPos,
        bsAim,
      };
    }

    // --- kamion ---
    const TRUCK = { x: 16.3, z: -9.7 };
    let truckLoad = null;
    function setupTruck(gltf) {
      const t = gltf.scene;
      t.position.set(TRUCK.x, 0, TRUCK.z);
      t.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = true;
        o.receiveShadow = true;
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach((m) => {
          if (m.name === "Glass") {
            m.emissive = new THREE.Color(0xffc68a);
            m.emissiveIntensity = 0.05;
          }
          if (m.name === "Paint") {
            m.roughness = 0.45;
          }
        });
      });
      const hl = new THREE.MeshBasicMaterial({
        color: new THREE.Color(6, 5.6, 4.6),
      });
      const tl = new THREE.MeshBasicMaterial({
        color: new THREE.Color(3.5, 0.15, 0.08),
      });
      [-0.95, 0.95].forEach((z) => {
        const h = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.3), hl);
        h.position.set(4.98, 0.95, z);
        t.add(h);
        const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.22), tl);
        r.position.set(-3.24, 0.85, z * 1.1);
        t.add(r);
      });
      const beam = new THREE.Mesh(
        new THREE.PlaneGeometry(9, 4.2),
        new THREE.MeshBasicMaterial({
          map: glowTex,
          color: 0xfff0d0,
          transparent: true,
          opacity: 0.35,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      beam.rotation.x = -Math.PI / 2;
      beam.position.set(8.4, 0.03, 0);
      t.add(beam);
      truckLoad = lump(1, 3, 2.0, 0.7, 1.05, dirtMat, 12);
      truckLoad.position.set(-0.8, 1.75, 0);
      truckLoad.scale.set(0.5, 0.35, 0.8);
      t.add(truckLoad);
      staging.add(t);
    }

    // --- kuća ---
    function setupHouse(gltf) {
      const h = gltf.scene;
      h.position.set(-34, 0, -6);
      h.rotation.y = 0.32;
      h.scale.setScalar(1.15);
      const mat = (c, o = {}) =>
        new THREE.MeshStandardMaterial({
          color: c,
          roughness: o.r ?? 0.8,
          metalness: o.m ?? 0,
          flatShading: true,
          emissive: new THREE.Color(o.e ?? 0x000000),
          emissiveIntensity: o.ei ?? 0,
        });
      const map = {
        MH1_OBJ_10: mat(0xb9b3a9),
        MH1_OBJ_05: mat(0x2a2a2d),
        MH1_OBJ_06: mat(0x2a2218, { e: 0xffc27a, ei: 2.2, r: 0.2 }),
        MH1_OBJ_01: mat(0x2a2218, { e: 0xffd59a, ei: 1.6, r: 0.2 }),
        MH1_OBJ_02: mat(0x2c2c2e),
        MH1_OBJ_03: mat(0x6b4a33),
        MH1_OBJ_04: mat(0x3a3a3a),
        MH1_OBJ_07: mat(0x5a4330),
        MH1_OBJ_11: mat(0x5a4330),
        MH1_OBJ_08: mat(0x55534f),
        MH1_OBJ_09: mat(0x3a2c22),
      };
      h.traverse((o) => {
        if (!o.isMesh) return;
        o.material =
          map[o.name] || map[o.parent && o.parent.name] || mat(0x888888);
        o.receiveShadow = true;
      });
      staging.add(h);
    }

    // --- hala ---
    function setupHall(gltf) {
      const h = gltf.scene;
      h.position.set(8, 0, -46);
      h.rotation.y = 0;
      const mat = (c, o = {}) =>
        new THREE.MeshStandardMaterial({
          color: c,
          roughness: o.r ?? 0.6,
          metalness: o.m ?? 0.35,
          flatShading: true,
        });
      const wall = mat(0x4f5763),
        roof = mat(0x24282e),
        gate = mat(0x384050),
        dark = mat(0x2b2f35);
      const lightM = new THREE.MeshBasicMaterial({
        color: new THREE.Color(5, 4, 2.6),
      });
      const lights = [];
      h.traverse((o) => {
        if (!o.isMesh) return;
        const n = o.name;
        o.material = /wall/i.test(n)
          ? wall
          : /roof/i.test(n)
            ? roof
            : /Gate|Door|Handle/i.test(n)
              ? gate
              : /WalllLight/.test(n)
                ? lightM
                : dark;
        if (/WalllLight/.test(n)) lights.push(o);
        o.receiveShadow = true;
      });
      // hala: 43 dela spojena u po jedan objekat po materijalu (manje poziva ka grafičkoj)
      h.updateMatrixWorld(true);
      const byMat = new Map(),
        inv = new THREE.Matrix4().copy(h.matrixWorld).invert();
      h.traverse((o) => {
        if (o.isMesh) {
          const g = o.geometry
            .clone()
            .applyMatrix4(
              new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld),
            );
          if (!byMat.has(o.material)) byMat.set(o.material, []);
          byMat.get(o.material).push(g);
        }
      });
      const merged = new THREE.Group();
      merged.position.copy(h.position);
      merged.rotation.copy(h.rotation);
      merged.scale.copy(h.scale);
      let ok = true;
      byMat.forEach((gs, m) => {
        const g = mergeGeometries(
          gs.map((x) => (x.index ? x : x)),
          false,
        );
        if (!g) {
          ok = false;
          return;
        }
        const mm = new THREE.Mesh(g, m);
        mm.receiveShadow = true;
        merged.add(mm);
      });
      staging.add(ok ? merged : h);
      (ok ? merged : h).updateMatrixWorld(true);
      lights.slice(0, 4).forEach((o) => {
        const b = new THREE.Box3().setFromObject(o),
          c = b.getCenter(V(0, 0, 0));
        const pool = new THREE.Mesh(
          new THREE.PlaneGeometry(8, 8),
          new THREE.MeshBasicMaterial({
            map: glowTex,
            color: 0xffb46a,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(c.x, 0.03, c.z + 3);
        staging.add(pool);
      });
    }

    // --- grad (Dallas) noću ---
    const cityU = { uTime: { value: 0 } };
    function setupCity(gltf) {
      const c = gltf.scene;
      const holder = new THREE.Group();
      holder.add(c);
      holder.position.set(-170, -10, -560);
      c.traverse((o) => {
        if (!o.isMesh) return;
        const m = o.material;
        m.fog = true;
        m.side = THREE.FrontSide;
        m.customProgramCacheKey = () => "ik-city";
        m.onBeforeCompile = (sh) => {
          sh.uniforms.uTime = cityU.uTime;
          sh.vertexShader = sh.vertexShader
            .replace(
              "#include <common>",
              "#include <common>\nvarying vec3 vWP;",
            )
            .replace(
              "#include <fog_vertex>",
              "#include <fog_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;",
            );
          sh.fragmentShader = sh.fragmentShader
            .replace(
              "#include <common>",
              `#include <common>
            varying vec3 vWP; uniform float uTime;
            float hh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`,
            )
            .replace(
              "#include <map_fragment>",
              `#include <map_fragment>
              vec3 nrm = normalize(cross(dFdx(vWP), dFdy(vWP)));
              float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
              vec3 night = mix(vec3(lum), diffuseColor.rgb, 0.35) * vec3(0.085, 0.10, 0.15);
              night += vec3(0.06, 0.035, 0.015) * smoothstep(40.0, 0.0, vWP.y);
              float vert = 1.0 - smoothstep(0.22, 0.42, abs(nrm.y));
              vec2 tg = normalize(vec2(-nrm.z, nrm.x) + 1e-5);
              float u = dot(vWP.xz, tg);
              vec2 gcell = vec2(u / 2.6, (vWP.y + 2.0) / 3.5);
              vec2 cell = floor(gcell); vec2 f = fract(gcell);
              float win = step(0.18, f.x) * step(f.x, 0.82) * step(0.24, f.y) * step(f.y, 0.8);
              float bld = hh(floor(vWP.xz / 31.0) + 0.37);
              float r = hh(cell + floor(vWP.xz / 31.0) * 7.13);
              float lit = step(0.66 + 0.28 * bld, r);
              float r2 = hh(cell * 1.7 + 3.1);
              vec3 wc = mix(vec3(1.0, 0.70, 0.36), vec3(0.75, 0.85, 1.0), step(0.7, r2));
              float inten = (0.22 + 0.95 * r2 * r2) * lit * win * vert * step(-2.0, vWP.y);
              inten *= 1.0 - 0.8 * step(0.993, hh(cell + floor(uTime * 0.2)));
              diffuseColor.rgb = night + wc * inten;
            `,
            );
        };
        m.needsUpdate = true;
      });
      staging.add(holder);
      holder.updateMatrixWorld(true);

      // crvena svetla za avione na najvišim zgradama
      const cells = new Map();
      const p = V(0, 0, 0);
      c.traverse((o) => {
        if (!o.isMesh) return;
        const pos = o.geometry.attributes.position;
        for (let i = 0; i < pos.count; i += 9) {
          p.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
          if (p.y < 95) continue;
          const key = Math.floor(p.x / 60) + "," + Math.floor(p.z / 60);
          const cur = cells.get(key);
          if (!cur || cur.y < p.y) cells.set(key, p.clone());
        }
      });
      const arr = [];
      cells.forEach((v) => arr.push(v.x, v.y + 2, v.z));
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
      aviation = new THREE.Points(
        g,
        new THREE.PointsMaterial({
          color: new THREE.Color(4, 0.25, 0.15),
          size: 7,
          map: glowTex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      staging.add(aviation);
    }
    let aviation = null;

    /* =========== ČESTICE: zemlja koja pada u kamion + prašina =========== */
    const NP = 70;
    const chunkMesh = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.11, 0),
      dirtMatSmall,
      NP,
    );
    chunkMesh.frustumCulled = false;
    scene.add(chunkMesh);
    const ch = Array.from({ length: NP }, () => ({
      p: V(0, -1000, 0),
      v: V(0, 0, 0),
      life: 0,
      s: 1,
      rot: R() * 6,
    }));
    const mtx = new THREE.Matrix4(),
      qt = new THREE.Quaternion(),
      sc = V(1, 1, 1);
    function spawnChunks(o) {
      ch.forEach((c, i) => {
        c.p.set(
          o.x + (R() - 0.5) * 0.9,
          o.y - R() * 0.4,
          o.z + (R() - 0.5) * 0.9,
        );
        c.v.set((R() - 0.5) * 1.2, -R() * 0.6, (R() - 0.5) * 1.2);
        c.life = 1.4 + R() * 0.8 + i * 0.006;
        c.s = 0.6 + R() * 1.2;
      });
    }
    function updateChunks(dt) {
      ch.forEach((c, i) => {
        if (c.life > 0) {
          c.life -= dt;
          c.v.y -= 9.8 * dt;
          c.p.addScaledVector(c.v, dt);
          const inBed =
            c.p.x > TRUCK.x - 3.1 &&
            c.p.x < TRUCK.x + 1.7 &&
            c.p.z > TRUCK.z - 1.3 &&
            c.p.z < TRUCK.z + 1.3;
          const floor = inBed ? 1.95 : 0.05;
          if (c.p.y < floor) {
            c.p.y = floor;
            c.v.multiplyScalar(0.2);
            c.v.y = 0;
          }
        }
        if (c.life <= 0) c.p.y = -1000;
        const s =
          c.life > 0 ? c.s * Math.max(0.25, Math.min(1, c.life / 0.35)) : 1;
        qt.setFromEuler(new THREE.Euler(c.rot, c.rot * 1.3, 0));
        sc.setScalar(s);
        mtx.compose(c.p, qt, sc);
        chunkMesh.setMatrixAt(i, mtx);
      });
      chunkMesh.instanceMatrix.needsUpdate = true;
    }
    const ND = 90;
    const dustG = new THREE.BufferGeometry();
    const dPos = new Float32Array(ND * 3),
      dAge = new Float32Array(ND).fill(99),
      dVel = Array.from({ length: ND }, () => V(0, 0, 0));
    dustG.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
    dustG.setAttribute("aAge", new THREE.BufferAttribute(dAge, 1));
    const dust = new THREE.Points(
      dustG,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTex: { value: glowTex }, uScale: { value: 400 } },
        vertexShader: `attribute float aAge; varying float vA; uniform float uScale; void main(){ vA = aAge; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = uScale * (0.5 + aAge * 0.9) / -mv.z; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform sampler2D uTex; varying float vA; void main(){ float a = texture2D(uTex, gl_PointCoord).a * smoothstep(2.6, 0.2, vA) * smoothstep(0.0, 0.15, vA) * 0.28; gl_FragColor = vec4(vec3(0.62, 0.52, 0.40) * 0.6, a); }`,
      }),
    );
    dust.frustumCulled = false;
    scene.add(dust);
    let dustCursor = 0;
    function emitDust(o, n) {
      for (let k = 0; k < n; k++) {
        const i = dustCursor++ % ND;
        dPos[i * 3] = o.x + (R() - 0.5) * 1.2;
        dPos[i * 3 + 1] = o.y + R() * 0.4;
        dPos[i * 3 + 2] = o.z + (R() - 0.5) * 1.2;
        dAge[i] = 0;
        dVel[i].set((R() - 0.5) * 0.4, 0.35 + R() * 0.4, (R() - 0.5) * 0.4);
      }
    }
    function updateDust(dt) {
      for (let i = 0; i < ND; i++) {
        if (dAge[i] > 3) continue;
        dAge[i] += dt;
        dPos[i * 3] += dVel[i].x * dt;
        dPos[i * 3 + 1] += dVel[i].y * dt;
        dPos[i * 3 + 2] += dVel[i].z * dt;
      }
      dustG.attributes.position.needsUpdate = true;
      dustG.attributes.aAge.needsUpdate = true;
    }

    /* =========== CIKLUS KOPANJA =========== */
    // t, okret, grana, krak, kašika, tovar
    const KEYS = [
      [0.0, 0, 0.05, -0.35, -0.55, 0],
      [1.4, 0, 0.66, -0.12, -0.38, 0],
      [2.9, 0, 0.6, 0.34, 0.12, 0.35],
      [3.6, 0, 0.5, 0.44, 0.95, 1],
      [4.6, 0, -0.32, 0.3, 0.95, 1],
      [6.0, -1.57, -0.5, 0.12, 0.95, 1],
      [6.8, -1.57, -0.48, -0.02, -0.62, 0],
      [7.3, -1.57, -0.48, -0.02, -0.62, 0],
      [8.8, 0, -0.06, -0.3, -0.45, 0],
      [9.8, 0, 0.05, -0.35, -0.55, 0],
    ];
    const CYCLE = KEYS[KEYS.length - 1][0];
    const pose = [0, 0, 0, 0, 0];
    function samplePose(t) {
      let i = 0;
      while (i < KEYS.length - 2 && t >= KEYS[i + 1][0]) i++;
      const A = KEYS[i],
        B = KEYS[i + 1],
        u = smooth(clamp((t - A[0]) / (B[0] - A[0]), 0, 1));
      for (let k = 0; k < 5; k++)
        pose[k] = A[k + 1] + (B[k + 1] - A[k + 1]) * u;
      return i;
    }
    let lastSeg = -1,
      cycles = 0;
    const eyeLocal = V(0, PIV.eye[0] - PIV.stick[0], PIV.eye[1] - PIV.stick[1]);
    const baseInBoom = V(
      0,
      PIV.base[0] - PIV.boom[0],
      PIV.base[1] - PIV.boom[1],
    );
    const alpha0 = Math.atan2(
      PIV.base[0] - PIV.eye[0],
      PIV.base[1] - PIV.eye[1],
    );
    function animateExcavator(t, dt) {
      const E = anim.ex;
      if (!E) return;
      const seg = samplePose(t);
      E.upper.rotation.y = pose[0];
      E.boomP.rotation.x = pose[1];
      E.stickP.rotation.x = pose[2];
      E.bucketP.rotation.x = pose[3];
      E.load.visible = pose[4] > 0.05;
      E.load.scale.setScalar(Math.max(0.05, pose[4]));
      if (E.rodPivot) {
        E.ex.updateMatrixWorld(true);
        tmpV.copy(baseInBoom);
        E.boomP.localToWorld(tmpV);
        E.stickP.worldToLocal(tmpV);
        tmpV.sub(eyeLocal);
        E.rodPivot.rotation.x = alpha0 - Math.atan2(tmpV.y, tmpV.z);
      }
      if (seg === 6 && lastSeg !== 6) {
        E.load.getWorldPosition(tmpV2);
        spawnChunks(tmpV2);
        cycles++;
      }
      if (seg >= 1 && seg <= 2 && dt > 0) {
        E.load.getWorldPosition(tmpV2);
        if (tmpV2.y < 0.5) emitDust(tmpV2, 1);
      }
      lastSeg = seg;
      if (truckLoad) {
        const f = 0.5 + 0.5 * Math.min(1, (cycles % 6) / 5);
        truckLoad.scale.set(0.5 + 0.5 * f, 0.35 + 0.65 * f, 0.8 + 0.2 * f);
      }
      const blink = Math.sin(t * 7.5) > 0.2 ? 1 : 0.08;
      E.beaconMat.color.setRGB(4 * blink + 0.3, 1.6 * blink + 0.1, 0.2 * blink);
      amberMats.forEach((m) => (m.emissiveIntensity = 1.1 * blink));
    }

    /* =========== KAMERA =========== */
    const CAM_X = 0.8;
    let portrait = false,
      FACE_D = 6.2;
    const goalP = V(0, 0, 0),
      goalT = V(0, 0, 0),
      curT = V(0, 0, 0);
    let first = true;
    const bez = (a, b, c, t, out) =>
      out
        .set(0, 0, 0)
        .addScaledVector(a, (1 - t) * (1 - t))
        .addScaledVector(b, 2 * (1 - t) * t)
        .addScaledVector(c, t * t);
    const DEV_CAM = Q.has("ikcam")
      ? Q.get("ikcam").split(",").map(Number)
      : null;
    function cameraGoal(time) {
      const sway = REDUCE ? 0 : 1;
      if (DEV_CAM) {
        goalP.set(DEV_CAM[0], DEV_CAM[1], DEV_CAM[2]);
        goalT.set(DEV_CAM[3], DEV_CAM[4], DEV_CAM[5]);
        return;
      }
      if (S.phase === "intro") {
        const q = smooth(S.q);
        const P0 = portrait ? V(6.5, 3.2, 16) : V(0.6, 3.3, 11.6),
          T0 = portrait ? V(14.5, 7.0, -4.5) : V(6.4, 1.5, -5.0);
        const P1 = portrait ? V(3.0, 2.4, 12.5) : V(0.2, 1.3, 7.5),
          T1 = portrait ? V(6.0, 0.4, -2.0) : V(4.0, 0.2, -2.0);
        const P2 = V(CAM_X, 0.05, FACE_D),
          T2 = V(CAM_X, 0.05, 0);
        bez(P0, P1, P2, q, goalP);
        bez(T0, T1, T2, q, goalT);
        goalP.x += Math.sin(time * 0.13) * 0.35 * sway * (1 - q);
        goalP.y += Math.sin(time * 0.21) * 0.12 * sway * (1 - q);
      } else if (S.phase === "down") {
        const y = -S.depth + 0.05;
        goalP.set(CAM_X + Math.sin(time * 0.3) * 0.06 * sway, y, FACE_D);
        goalT.set(CAM_X, y, 0);
      } else {
        const e = smooth(S.endT);
        const Pe = portrait ? V(4.0, -3.6, 24) : V(4.6, -3.4, 27),
          Te = V(4.6, -5.2, 0);
        goalP.lerpVectors(V(CAM_X, -MAXD, FACE_D), Pe, e);
        goalT.lerpVectors(V(CAM_X, -MAXD, 0), Te, e);
      }
    }

    /* =========== VELIČINA =========== */
    function resize() {
      const w = stage.clientWidth,
        h = stage.clientHeight;
      if (!w || !h) return;
      const asp = w / h;
      portrait = asp < 0.85;
      camera.aspect = asp;
      camera.fov = portrait ? 58 : asp < 1.3 ? 50 : 45;
      camera.updateProjectionMatrix();
      FACE_D = portrait ? 3.9 : 3.4;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      composer.setPixelRatio(dpr);
      composer.setSize(w, h);
      dust.material.uniforms.uScale.value = h * renderer.getPixelRatio() * 0.45;
    }
    resize();

    /* =========== PETLJA =========== */
    const T_OFF = Q.has("iktoff") ? +Q.get("iktoff") : 0;
    let visible = true,
      last = performance.now(),
      time = 0,
      frames = 0;
    const io = new IntersectionObserver(
      (es) => (visible = es[0].isIntersecting),
      { rootMargin: "100px" },
    );
    io.observe(root);
    cleanups.push(() => io.disconnect());
    let rafId = 0,
      lastTop = NaN,
      lastBottom = NaN;
    cleanups.push(() => cancelAnimationFrame(rafId));
    // automatska rezolucija: ako frejmovi kasne, smanji; ako ima prostora, povećaj
    let ema = 16.7,
      evalT = 0,
      settle = 0;
    function adaptDPR(ms) {
      ema = ema * 0.9 + ms * 0.1;
      evalT += ms;
      if (evalT < 1500) return;
      evalT = 0;
      if (settle > 0) {
        settle--;
        return;
      }
      let next = dpr;
      if (ema > 24 && dpr > DPR_MIN) next = Math.max(DPR_MIN, dpr - 0.15);
      else if (ema < 17.5 && dpr < DPR_MAX) next = Math.min(DPR_MAX, dpr + 0.1);
      if (next !== dpr) {
        dpr = +next.toFixed(2);
        resize();
        settle = 1;
      }
    }
    let aboveVisible = true;
    function setAbove(v) {
      if (v === aboveVisible) return;
      aboveVisible = v;
      // svetla se nikad ne sakrivaju (promena broja svetala bi naterala sve šejdere da se ponovo prevode)
      scene.children.forEach((o) => {
        if (o !== strata && !o.isLight) o.visible = v;
      });
    }
    function frame(now) {
      if (disposed) return;
      rafId = requestAnimationFrame(frame);
      // jedno čitanje pozicije po frejmu (skrol, i kad sajt koristi "glatki skrol" biblioteke)
      const rr = root.getBoundingClientRect();
      if (rr.top !== lastTop || rr.bottom !== lastBottom) {
        lastTop = rr.top;
        lastBottom = rr.bottom;
        readScroll(rr);
      }
      if (!visible || document.hidden) {
        last = now;
        return;
      }
      const rawMs = now - last;
      const dt = Math.min(0.1, rawMs / 1000);
      last = now;
      time += dt;
      if (anim.ready && rawMs < 250) adaptDPR(rawMs);
      const t = DEV_T != null ? DEV_T : REDUCE ? 1.4 : (time + T_OFF) % CYCLE;

      cameraGoal(time);
      const k = first ? 1 : 1 - Math.exp(-dt * 7);
      camera.position.lerp(goalP, k);
      curT.lerp(goalT, k);
      camera.lookAt(curT);
      first = false;
      sky.position.copy(camera.position);

      const under = clamp(-camera.position.y / 0.6, 0, 1);
      const endF = S.phase === "end" ? smooth(S.endT) : 0;
      headlamp.intensity = 30 * under * (1 - endF);
      headlamp.position.copy(camera.position).add(V(1.3, 1.5, -0.6));
      headlamp.target.position.set(
        camera.position.x,
        camera.position.y - 0.15,
        0,
      );
      // duboko pod zemljom presek pokriva ceo kadar: grad, bager i nebo se ne crtaju
      const halfH = FACE_D * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      setAbove(
        !(S.phase === "down" && camera.position.y < -(PIT.d + halfH + 0.3)),
      );
      if (anim.ex) {
        anim.ex.bsPos.getWorldPosition(boomLight.position);
        anim.ex.bsAim.getWorldPosition(boomLight.target.position);
      }
      faceLight.intensity =
        (S.phase === "intro" ? 0.3 + 0.6 * smooth(S.q) : 0.45) + 0.9 * endF;
      waterLineMat.opacity = Math.max(under, endF);
      bloom.strength = 0.8 - 0.35 * under;

      skyU.uTime.value = time;
      cityU.uTime.value = time;
      if (aviation)
        aviation.material.opacity = Math.sin(time * 2.4) > 0 ? 1 : 0.15;
      if (aboveVisible) animateExcavator(t, DEV_T != null ? 0 : dt);
      updateChunks(DEV_T != null ? 0 : dt);
      updateDust(dt);
      composer.render();
      if (anim.ready && ++frames === 3) {
        window.__ready = true;
      }
    }
    rafId = requestAnimationFrame(frame);

    // novi objekti se prvo "prevedu" za grafičku karticu u pozadini, pa tek onda pojave
    async function reveal() {
      const g = staging;
      staging = new THREE.Group();
      try {
        if (
          renderer.compileAsync &&
          renderer.extensions.has("KHR_parallel_shader_compile")
        )
          await renderer.compileAsync(g, camera, scene);
      } catch (e) {
        /* stariji three.js */
      }
      if (!disposed) scene.add(g);
    }

    /* =========== UČITAVANJE =========== */
    (async () => {
      try {
        const [exG, trG, hoG, haG] = await Promise.all([
          load("excavator.glb"),
          load("truck.glb"),
          load("house.glb"),
          load("hall.glb"),
        ]);
        if (disposed) return;
        anim.ex = rigExcavator(exG);
        setupTruck(trG);
        setupHouse(hoG);
        setupHall(haG);
        await reveal();
        try {
          const cg = await load("dallas.glb");
          if (disposed) return;
          setupCity(cg);
          await reveal();
        } catch (e) {
          console.warn("[ik] grad nije učitan", e);
        }
      } catch (e) {
        console.warn("[ik] modeli nisu učitani", e);
      }
      if (disposed) return;
      anim.ready = true;
      root.classList.add("ik-loaded");
      loaderBar.style.width = "100%";
    })();

    if (Q.has("ikdebug"))
      window.__ik = {
        camera,
        S,
        scene,
        renderer,
        setT: (v) => {
          DEV_T = v;
        },
        setTime: (v) => {
          DEV_T = null;
          time = v;
        },
      };
    on(canvas, "webglcontextlost", (e) => {
      console.warn("[ik] WebGL kontekst izgubljen");
      e.preventDefault();
    });
    function dispose() {
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        const ms = o.material
          ? Array.isArray(o.material)
            ? o.material
            : [o.material]
          : [];
        ms.forEach((m) => {
          for (const k in m) {
            const v = m[k];
            if (v && v.isTexture) v.dispose();
          }
          m.dispose();
        });
      });
      bloom.dispose();
      composer.dispose();
      rt.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (window.__ik && window.__ik.scene === scene) delete window.__ik;
    }
    return { resize, dispose };
  }

  return function unmount() {
    disposed = true;
    cleanups.splice(0).forEach((f) => {
      try {
        f();
      } catch (e) {
        /* već uklonjeno */
      }
    });
    if (three) three.dispose();
    root.classList.remove("ik-loaded", "ik-nogl");
  };

  function rng(seed) {
    return () => {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
}
