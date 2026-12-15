'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createWorld } from './engine/world.js';
import { PHASES } from './data/phases.js';
import './HeroScene.css';

/**
 * Hero sekcija: 3D prikaz 5 placeva u različitim fazama zemljanih radova.
 * Potrebno: react, three. Modeli (excavator/truck/hall/house .glb) u /public/models/.
 */
export default function HeroScene({
  phases = PHASES,
  title = 'Od praznog placa do gotovog objekta',
  lead = 'Sve faze zemljanih radova na jednom mestu: iskolčenje, iskop temelja, odvoz zemlje i nivelacija placa.',
  phone = '+381600000000',
  phoneLabel = '060 000 0000',
  ctaHref = '/kontakt/',
  ctaLabel = 'Zatražite ponudu',
  modelBase = '/models/',
  loadModel,
  showHeader = false,
  logoText = 'ISKOP KOMLJENOVIĆ',
  nav = [],
}) {
  const heroRef = useRef(null), canvasRef = useRef(null), cardRef = useRef(null), worldRef = useRef(null);
  const pinRefs = useRef([]), activeRef = useRef(null), touchRef = useRef(false), leaveTimer = useRef(0), lastUser = useRef(0);
  const [active, setActive] = useState(null);
  const [status, setStatus] = useState('loading');   // loading | ready | error | nogl
  const [progress, setProgress] = useState(0);
  const [errMsg, setErrMsg] = useState('');
  const [menu, setMenu] = useState(false);

  const choose = useCallback((i, fromUser = true) => {
    if (fromUser) lastUser.current = performance.now();
    clearTimeout(leaveTimer.current);
    activeRef.current = i; setActive(i);
  }, []);
  const scheduleLeave = useCallback(() => {
    if (touchRef.current) return;
    clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => { activeRef.current = null; setActive(null); }, 450);
  }, []);

  /* ---- 3D svet ---- */
  useEffect(() => {
    const hero = heroRef.current, canvas = canvasRef.current;
    const mq = window.matchMedia('(max-width:760px), (hover:none)');
    let world;
    try {
      world = createWorld({
        canvas, loadModel,
        modelUrls: { excavator: modelBase + 'excavator.glb', truck: modelBase + 'truck.glb', hall: modelBase + 'hall.glb', house: modelBase + 'house.glb' },
        onProgress: setProgress,
        onReady: () => setStatus('ready'),
        onError: e => { setErrMsg(String(e && e.message || e)); setStatus('error'); },
        onFrame: pins => {
          const cardEl = cardRef.current, W = hero.clientWidth, H = hero.clientHeight;
          pins.forEach((p, i) => {
            const el = pinRefs.current[i]; if (!el) return;
            const on = i === activeRef.current;
            el.style.transform = `translate(${p.x}px,${p.y}px) scale(${on ? 1.2 : 1})`;
            el.style.opacity = p.vis ? (activeRef.current == null || on ? 1 : 0.5) : 0;
            if (on && cardEl && !touchRef.current) {
              const cw = cardEl.offsetWidth, ch = cardEl.offsetHeight, bar = 92;
              let cx = p.x + 34, cy = p.y - ch * 0.35;
              if (cx + cw > W - 16) cx = p.x - 34 - cw;
              cx = Math.max(16, Math.min(W - cw - 16, cx)); cy = Math.max(80, Math.min(H - bar - ch - 16, cy));
              cardEl.style.transform = `translate(${cx}px,${cy}px)`;
            }
          });
        },
      });
    } catch (e) { setStatus('nogl'); return; }
    worldRef.current = world;
    const resize = () => { touchRef.current = mq.matches; world.resize(hero.clientWidth, hero.clientHeight, mq.matches); };
    const ro = new ResizeObserver(resize); ro.observe(hero); resize();
    return () => { ro.disconnect(); world.dispose(); worldRef.current = null; clearTimeout(leaveTimer.current); };
  }, [modelBase, loadModel]);

  useEffect(() => { worldRef.current && worldRef.current.setActive(active); }, [active]);

  /* ---- telefon: automatski obilazak faza ---- */
  useEffect(() => {
    if (status === 'nogl') { if (active == null) choose(0, false); return; }
    const id = setInterval(() => {
      if (!touchRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (performance.now() - lastUser.current < 14000) return;
      choose(((activeRef.current ?? -1) + 1) % phases.length, false);
    }, 7000);
    if (touchRef.current && activeRef.current == null) choose(0, false);
    return () => clearInterval(id);
  }, [status, phases.length, choose]);

  /* ---- pokazivač na canvasu ---- */
  const onMove = e => { if (e.pointerType !== 'mouse' || touchRef.current || !worldRef.current) return; const i = worldRef.current.pick(e.clientX, e.clientY); if (i == null) scheduleLeave(); else choose(i); };
  const swipe = useRef(null);
  const onDown = e => { swipe.current = e.clientX; };
  const onUp = e => {
    if (swipe.current == null || !worldRef.current) return; const dx = e.clientX - swipe.current; swipe.current = null;
    if (Math.abs(dx) > 40 && (touchRef.current || e.pointerType !== 'mouse')) choose(((activeRef.current ?? 0) + (dx < 0 ? 1 : phases.length - 1)) % phases.length);
    else { const i = worldRef.current.pick(e.clientX, e.clientY); if (i != null) choose(i); }
  };
  const onKey = e => { if (e.key === 'ArrowRight') choose(((activeRef.current ?? -1) + 1) % phases.length); if (e.key === 'ArrowLeft') choose(((activeRef.current ?? 1) + phases.length - 1) % phases.length); };

  const ph = active != null ? phases[active] : null;
  return (
    <section ref={heroRef} className={`hs ${status === 'nogl' ? 'hs-no3d' : ''}`}>
      <canvas ref={canvasRef} className="hs-canvas" tabIndex={0} aria-label="3D prikaz pet placeva u različitim fazama zemljanih radova"
        onPointerMove={onMove} onPointerLeave={e => e.pointerType === 'mouse' && scheduleLeave()} onPointerDown={onDown} onPointerUp={onUp} onKeyDown={onKey} />

      {showHeader && (
        <header className="hs-header">
          <a className="hs-logo" href="/" aria-label={logoText}><b>{logoText}</b><span>Zemljani radovi</span></a>
          <nav className={`hs-nav ${menu ? 'open' : ''}`}>{nav.map(n => <a key={n.href} href={n.href}>{n.label}</a>)}</nav>
          <a className="hs-call" href={`tel:${phone}`}>{phoneLabel}</a>
          <button className="hs-menu" aria-label="Meni" aria-expanded={menu} onClick={() => setMenu(m => !m)}><span /></button>
        </header>
      )}

      <div className="hs-copy">
        <h1>{title}</h1>
        <p className="hs-lead">{lead}</p>
        <div className="hs-ctas">
          <a className="hs-btn hs-btn-y" href={ctaHref}>{ctaLabel}</a>
          <a className="hs-btn hs-btn-o" href={`tel:${phone}`}>Pozovite {phoneLabel}</a>
        </div>
        <p className="hs-hint"><i />{status === 'nogl' ? 'Faze radova' : 'Pređite mišem preko placeva i pogledajte svaku fazu'}</p>
      </div>

      <div className="hs-pins">
        {phases.map((p, i) => <button key={i} ref={el => (pinRefs.current[i] = el)} type="button" className={`hs-pin ${active === i ? 'on' : ''}`}
          aria-label={`Faza ${i + 1}: ${p.short}`} onClick={() => choose(i)} onPointerEnter={e => e.pointerType === 'mouse' && !touchRef.current && choose(i)}>{i + 1}</button>)}
      </div>

      <div ref={cardRef} className={`hs-card ${ph ? 'show' : ''}`} role="status" aria-live="polite"
        onPointerEnter={() => clearTimeout(leaveTimer.current)} onPointerLeave={scheduleLeave}>
        {ph && <><small>Faza {active + 1} od {phases.length}</small><h3>{ph.title}</h3><p>{ph.text}</p><a href={ph.href}>{ph.link} →</a></>}
      </div>

      {status !== 'ready' && status !== 'nogl' && (
        <div className={`hs-loader ${status === 'error' ? 'err' : ''}`}>
          {status === 'error' ? <>Mašine nisu mogle da se učitaju.<small>{errMsg}</small></> : <>Učitavam mašine…<div className="hs-track"><i style={{ width: `${Math.round(progress * 100)}%` }} /></div></>}
        </div>
      )}

      <nav className="hs-bar" aria-label="Faze radova">
        <ol onPointerLeave={scheduleLeave}>
          <span className="hs-fill" style={{ width: active == null ? 0 : `${active * 20}%` }} />
          {phases.map((p, i) => (
            <li key={i} className={`${active === i ? 'on' : ''} ${active != null && i < active ? 'done' : ''}`}>
              <button type="button" aria-label={`Faza ${i + 1}: ${p.short}`} onClick={() => choose(i)} onPointerEnter={e => e.pointerType === 'mouse' && !touchRef.current && choose(i)}>
                <span className="n">{i + 1}</span><span className="t">{p.short}</span><span className="t m">{p.mini}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  );
}
