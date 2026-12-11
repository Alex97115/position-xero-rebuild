import './style.css';
import { createScene } from './scene.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* ---------- 1. Loader ---------- */
function runLoader(onReady) {
  const loader = $('#loader');
  const canvas = $('#loader-canvas');
  const textEl = $('#loader-text');
  if (!loader || !canvas) { onReady(); return; }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { loader.dataset.done = 'true'; onReady(); return; }

  const tag = 'Web development & SEO for service businesses.';
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/&.';
  const ctx = canvas.getContext('2d');
  const start = performance.now();
  const dur = 1250;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  function frame(now) {
    const p = clamp((now - start) / dur, 0, 1);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    // Blueprint grid
    ctx.strokeStyle = 'rgba(46,230,255,0.08)';
    ctx.lineWidth = 1;
    const step = 48;
    for (let x = (w / 2) % step; x < w; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = (h / 2) % step; y < h; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Triangle outline draw
    const cx = w / 2, cy = h / 2 - 12, r = Math.min(w, h) * 0.16;
    const pts = [
      [cx, cy - r],
      [cx + r * 0.92, cy + r * 0.72],
      [cx - r * 0.92, cy + r * 0.72],
      [cx, cy - r],
    ];
    const segP = clamp(p * 1.25, 0, 1) * 3;
    ctx.strokeStyle = '#2EE6FF';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < 3; i++) {
      const sp = clamp(segP - i, 0, 1);
      if (sp <= 0) break;
      const nx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * sp;
      const ny = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * sp;
      ctx.lineTo(nx, ny);
    }
    ctx.stroke();

    // Scramble tagline
    const revealed = Math.floor(p * tag.length);
    let txt = '';
    for (let i = 0; i < tag.length; i++) {
      if (i < revealed || tag[i] === ' ') txt += tag[i];
      else txt += chars[(i * 7 + Math.floor(now / 45)) % chars.length];
    }
    if (textEl) textEl.textContent = txt;

    if (p < 1) requestAnimationFrame(frame);
    else {
      loader.dataset.done = 'true';
      onReady();
    }
  }
  requestAnimationFrame(frame);
}

/* ---------- 2. Calculator ---------- */
function wireCalculator() {
  const worthEl = $('#calc-worth');
  const leadsEl = $('#calc-leads');
  const closeEl = $('#calc-close');
  if (!worthEl || !leadsEl || !closeEl) return;

  const worthOut = $('#calc-worth-out');
  const leadsOut = $('#calc-leads-out');
  const closeOut = $('#calc-close-out');
  const annualEl = $('#calc-annual');
  const monthlyEl = $('#calc-monthly');
  const custEl = $('#calc-customers');

  const fmtR = (n) => 'R' + Math.round(n).toLocaleString('en-US');

  function syncFill(el) {
    const min = +el.min, max = +el.max, val = +el.value;
    el.style.setProperty('--fill', `${((val - min) / (max - min)) * 100}%`);
  }

  function update() {
    const worth = +worthEl.value;
    const leads = +leadsEl.value;
    const close = +closeEl.value;
    syncFill(worthEl); syncFill(leadsEl); syncFill(closeEl);

    if (worthOut) worthOut.textContent = fmtR(worth);
    if (leadsOut) leadsOut.textContent = String(leads);
    if (closeOut) closeOut.textContent = `${close}%`;

    const customers = leads * (close / 100);
    const monthly = customers * worth;
    const annual = monthly * 12;

    if (annualEl) annualEl.textContent = fmtR(annual);
    if (monthlyEl) monthlyEl.textContent = fmtR(monthly);
    if (custEl) custEl.textContent = Number.isInteger(customers) ? String(customers) : customers.toFixed(1);
  }

  [worthEl, leadsEl, closeEl].forEach((el) => el.addEventListener('input', update));
  update();
}

/* ---------- 3. Menu ---------- */
function wireMenu() {
  const burger = $('#burger');
  const back = $('#menu-back');
  const toggle = (open) => {
    const next = open ?? document.body.dataset.menu !== 'open';
    document.body.dataset.menu = next ? 'open' : 'closed';
    if (burger) burger.setAttribute('aria-expanded', String(next));
  };
  burger?.addEventListener('click', () => toggle());
  back?.addEventListener('click', () => toggle(false));
  $$('.menu__nav a').forEach((a) => a.addEventListener('click', () => toggle(false)));
}

/* ---------- 4. Outro Canvases ---------- */
function initOutro() {
  const glow = $('#outro-glow');
  const mark = $('#outro-mark');
  if (!glow || !mark) return;
  let t = 0;

  function draw() {
    const w = glow.clientWidth, h = glow.clientHeight;
    if (w && h) {
      if (glow.width !== w || glow.height !== h) { glow.width = w; glow.height = h; }
      const g = glow.getContext('2d');
      g.clearRect(0, 0, w, h);
      const rad = g.createRadialGradient(w * 0.72, h * 0.5, 10, w * 0.72, h * 0.5, Math.max(w, h) * 0.52);
      rad.addColorStop(0, `rgba(46,230,255,${0.14 + 0.04 * Math.sin(t)})`);
      rad.addColorStop(0.5, 'rgba(255,106,31,0.06)');
      rad.addColorStop(1, 'rgba(5,7,10,0)');
      g.fillStyle = rad; g.fillRect(0, 0, w, h);
    }

    const mw = mark.clientWidth, mh = mark.clientHeight;
    if (mw && mh) {
      if (mark.width !== mw || mark.height !== mh) { mark.width = mw; mark.height = mh; }
      const m = mark.getContext('2d');
      m.clearRect(0, 0, mw, mh);
      m.strokeStyle = 'rgba(242,245,247,0.85)';
      m.lineWidth = Math.max(2, mw * 0.06);
      const pad = mw * 0.14;
      m.beginPath(); m.moveTo(pad, pad); m.lineTo(mw - pad, mh - pad);
      m.moveTo(mw - pad, pad); m.lineTo(pad, mh - pad); m.stroke();
    }
    t += 0.025;
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

/* ---------- 5. Scroll Choreography + WebGL ---------- */
function startApp() {
  wireCalculator();
  wireMenu();
  initOutro();

  const glWrap = $('#gl');
  let scene = null;
  try {
    scene = createScene(glWrap);
  } catch {
    document.body.classList.add('no-3d');
  }

  const rwIds = [
    ['kv', '#rw-kv'],
    ['intro', '#rw-intro'],
    ['works', '#rw-works'],
    ['works_out', '#rw-works-out'],
    ['mission_in', '#rw-mission-in'],
    ['mission', '#rw-mission'],
    ['calc', '#rw-calc'],
    ['vision', '#rw-vision'],
    ['vision_out', '#rw-vision-out'],
    ['service_in', '#rw-service-in'],
    ['service', '#rw-service'],
    ['cognexa', '#rw-cognexa'],
  ];

  const hero = $('#hero');
  const stakes = $('#stakes');
  const kv = $('#kv');
  const news = $('#news');
  const cue = $('#cue');
  const rail = $('#rail');
  const worksLayer = $('#works');
  const workCards = $$('.wk', worksLayer || document);
  const mission = $('#mission');
  const missionTx = $('#mission-tx');
  const calc = $('#calc');
  const vision = $('#vision');
  const visionTx = $('#vision-tx');
  const serviceLayer = $('#service');
  const serviceCards = $$('.svc__i', serviceLayer || document);
  const cognexa = $('#cognexa');
  const cogFrame = $('#cog-frame');
  const lightVeil = $('#light-veil');
  const ledger = $('#ledger');

  const railMap = {
    kv: 'kv', intro: 'kv',
    works: 'works', works_out: 'works',
    mission_in: 'mission', mission: 'mission',
    calc: 'calc',
    vision: 'vision', vision_out: 'vision',
    service_in: 'service', service: 'service', cognexa: 'service',
  };

  let px = 0, py = 0, tpx = 0, tpy = 0;
  window.addEventListener('pointermove', (e) => {
    tpx = (e.clientX / innerWidth - 0.5) * 2;
    tpy = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  function setLayer(el, op) {
    if (!el) return;
    el.style.opacity = String(op);
    el.style.visibility = op > 0.01 ? 'visible' : 'hidden';
  }

  function prog(el) {
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    const span = Math.max(1, r.height);
    return clamp(-r.top / span, 0, 1);
  }

  let lastY = scrollY, vel = 0;

  function tick(now) {
    px += (tpx - px) * 0.08;
    py += (tpy - py) * 0.08;

    const dy = Math.abs(scrollY - lastY);
    lastY = scrollY;
    vel = vel * 0.85 + clamp(dy / 70, 0, 1) * 0.15;

    const P = {};
    let activeSec = 'kv';
    for (const [key, sel] of rwIds) {
      const el = $(sel);
      if (!el) { P[key] = 0; continue; }
      const r = el.getBoundingClientRect();
      P[key] = clamp((-r.top + innerHeight * 0.35) / Math.max(1, r.height), 0, 1);
      if (r.top <= innerHeight * 0.45 && r.bottom >= innerHeight * 0.25) activeSec = key;
    }
    if (ledger && ledger.getBoundingClientRect().top <= innerHeight * 0.4) activeSec = 'footer';

    document.body.dataset.sec = activeSec;

    // Rail
    const rKey = railMap[activeSec] || '';
    $$('.rail__i').forEach((item) => {
      item.dataset.on = String(item.dataset.k === rKey);
    });
    const inOutro = activeSec === 'footer';
    if (rail) rail.dataset.hidden = String(inOutro);
    if (news) news.dataset.hidden = String(activeSec !== 'kv' || P.intro > 0.05);
    if (cue) cue.dataset.hidden = String(activeSec !== 'kv' || scrollY > 40);

    // KV intro vs Hero claim vs Stakes
    const introP = prog($('#rw-intro'));
    if (kv) kv.style.opacity = String(1 - smooth(0.0, 0.18, introP));
    const heroOp = smooth(0.12, 0.30, introP) * (1 - smooth(0.50, 0.65, introP));
    const stakesOp = smooth(0.62, 0.78, introP) * (1 - smooth(0.90, 1.0, introP));
    setLayer(hero, heroOp);
    setLayer(stakes, stakesOp);

    // Works layer (7 items)
    const worksP = prog($('#rw-works'));
    const worksVis = (activeSec === 'works' || (introP > 0.92 && worksP < 0.98)) ? 1 : 0;
    setLayer(worksLayer, worksVis);
    const workFloat = worksP * 6;
    const idx = Math.round(workFloat);
    workCards.forEach((c, i) => {
      const dist = Math.abs(workFloat - i);
      c.style.opacity = String(clamp(1 - dist * 1.6, 0, 1));
    });

    // Light veil + Mission / Calc / Vision
    const mInP = prog($('#rw-mission-in'));
    const mP = prog($('#rw-mission'));
    const cP = prog($('#rw-calc'));
    const vP = prog($('#rw-vision'));
    const vOutP = prog($('#rw-vision-out'));

    const lightOn = activeSec === 'mission' || activeSec === 'calc' || activeSec === 'vision' || mInP > 0.55 && vOutP < 0.5;
    document.body.dataset.light = String(lightOn);
    if (lightVeil) {
      const veilOp = smooth(0.45, 0.95, mInP) * (1 - smooth(0.15, 0.85, vOutP));
      lightVeil.style.opacity = String(lightOn || veilOp > 0.02 ? clamp(veilOp, 0, 1) : 0);
    }

    const missionOp = activeSec === 'mission' ? (1 - smooth(0.85, 1.0, mP)) : 0;
    setLayer(mission, missionOp);
    if (mission) mission.style.setProperty('--mask', `${Math.round(smooth(0.0, 0.45, mP) * 100)}%`);
    if (missionTx) missionTx.style.setProperty('--fill', String(smooth(0.25, 0.7, mP)));

    const calcOp = activeSec === 'calc' ? smooth(0.0, 0.15, cP) * (1 - smooth(0.88, 1.0, cP)) : 0;
    setLayer(calc, calcOp);
    if (calc) calc.classList.toggle('is-on', calcOp > 0.4);

    const visionOp = activeSec === 'vision' ? smooth(0.0, 0.15, vP) * (1 - smooth(0.88, 1.0, vP)) : 0;
    setLayer(vision, visionOp);
    if (visionTx) visionTx.style.setProperty('--fill', String(smooth(0.15, 0.65, vP)));

    // Services
    const sP = prog($('#rw-service'));
    const svcVis = activeSec === 'service' ? smooth(0.0, 0.12, sP) * (1 - smooth(0.88, 1.0, sP)) : 0;
    setLayer(serviceLayer, svcVis);
    serviceCards.forEach((c, i) => {
      const center = i === 0 ? 0.25 : 0.72;
      c.style.opacity = String(clamp(1 - Math.abs(sP - center) * 3.8, 0, 1));
    });

    // Cognexa
    const cogP = prog($('#rw-cognexa'));
    const cogOp = activeSec === 'cognexa' ? smooth(0.0, 0.2, cogP) * (1 - smooth(0.85, 1.0, cogP)) : 0;
    setLayer(cognexa, cogOp);
    if (cogFrame) cogFrame.style.setProperty('--p', String(cogP));

    // WebGL render
    if (scene) {
      const fly = smooth(0.68, 0.98, introP);
      const wall = (activeSec === 'works' || activeSec === 'works_out' || introP > 0.75) && !lightOn && activeSec !== 'footer' ? 1 - smooth(0.2, 0.9, prog($('#rw-works-out'))) : 0;
      const orb = 1 - smooth(0.55, 0.92, introP);
      const tunnel = (activeSec === 'service_in' || activeSec === 'service') ? 1 : 0;
      scene.render({
        time: now * 0.001,
        orb,
        fly,
        wall: clamp(wall, 0, 1),
        pos: clamp(workFloat, 0, 6),
        tunnel,
        tz: scrollY * 0.025,
        vel,
        px,
        py,
      });
    }

    requestAnimationFrame(tick);
  }

  runLoader(() => {
    document.body.dataset.ready = 'true';
    if (scene) {
      scene.ready.then(() => requestAnimationFrame(tick));
      addEventListener('resize', () => scene.resize());
    } else {
      requestAnimationFrame(tick);
    }
  });
}

startApp();
