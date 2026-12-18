(() => {
  'use strict';

  const cv = document.getElementById('scene');
  if (!cv) return;
  const ctx = cv.getContext('2d');

  const LOOP = 20.0;
  const PHASE_STARTS = [0.0, 4.5, 8.0, 11.5];
  const PHASE_JUMPS  = [0.15, 4.6, 8.6, 14.8];

  const params = new URLSearchParams(location.search);
  const paramT = params.has('t') ? parseFloat(params.get('t')) : null;
  const freezeMode = params.get('freeze') === '1';
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Helpers
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeIn = t => Math.pow(clamp(t, 0, 1), 3);
  const easeInOut = t => {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  const lerpRGB = (c1, c2, t) => {
    t = clamp(t, 0, 1);
    return `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
  };
  const lerpRGBA = (c1, c2, t, a) => {
    t = clamp(t, 0, 1);
    return `rgba(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))},${a})`;
  };

  // Deterministic PRNG for stars & clouds
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Pre-generate starfield
  const stars = Array.from({ length: 170 }, () => ({
    x: rand(),
    y: rand(),
    r: 0.5 + rand() * 1.65,
    tw: rand() * Math.PI * 2,
    sp: 1.5 + rand() * 3.5,
    tint: rand() < 0.14 ? '#c2ff02' : rand() < 0.35 ? '#bcd8ff' : '#ffffff'
  }));

  // Pre-generate ambient & rush clouds
  const clouds = Array.from({ length: 14 }, (_, i) => ({
    x: 0.38 + rand() * 0.68,
    y: (i / 14) + rand() * 0.08,
    w: 110 + rand() * 180,
    h: 34 + rand() * 44,
    layer: i % 3 === 0 ? 1 : 0, // 0 = back, 1 = front
    drift: 6 + rand() * 12,
    puffs: 3 + Math.floor(rand() * 3),
    seed: rand() * 100
  }));

  // Dynamic particle pools
  const smoke = [];
  const sparks = [];
  const cryo = [];
  const streamlines = [];

  // Pointer parallax state
  let ptrX = 0, ptrY = 0, smPtrX = 0, smPtrY = 0;
  window.addEventListener('pointermove', e => {
    if (!W || !H) return;
    ptrX = clamp((e.clientX / W - 0.5) * 2, -1, 1);
    ptrY = clamp((e.clientY / H - 0.5) * 2, -1, 1);
  }, { passive: true });

  // Canvas sizing
  let W = 0, H = 0, DPR = 1;
  function resize() {
    const r = cv.getBoundingClientRect();
    const d = Math.min(window.devicePixelRatio || 1, 2);
    if (Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1 && d === DPR) return;
    W = r.width;
    H = r.height;
    DPR = d;
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(cv);
  window.addEventListener('resize', resize);
  resize();

  // Layout geometry helper
  function getStage() {
    const mobile = W < 900;
    const S = mobile
      ? clamp(W / 540, 0.58, 0.82)
      : clamp(Math.min(H / 800, W / 1360), 0.74, 1.12);
    const rx = mobile ? W * 0.42 : W * 0.745;
    const padY = mobile ? H - 124 : H * 0.865;
    const towerX = rx + 148 * S;
    const gantryY = padY - 196 * S; // Aligns cleanly with rocket crew hatch
    return { mobile, S, rx, padY, towerX, gantryY };
  }

  // Timeline state
  let t = paramT !== null && !Number.isNaN(paramT)
    ? ((paramT % LOOP) + LOOP) % LOOP
    : (reducedMotion ? 2.85 : 0);

  // UI phase controls
  const phaseBtns = Array.from(document.querySelectorAll('.phase-btn'));
  const replayBtn = document.getElementById('replay');
  let activePhase = -1;

  function updatePhaseUI(nowT) {
    let idx = 0;
    if (nowT >= 11.5) idx = 3;
    else if (nowT >= 8.0) idx = 2;
    else if (nowT >= 4.5) idx = 1;
    if (idx !== activePhase) {
      activePhase = idx;
      phaseBtns.forEach((b, i) => b.classList.toggle('on', i === idx));
    }
  }

  function clearParticles() {
    smoke.length = 0;
    sparks.length = 0;
    cryo.length = 0;
    streamlines.length = 0;
  }

  function preseedForTime(targetT) {
    clearParticles();
    const st = getStage();
    const { S, rx, padY } = st;
    if (targetT >= 6.8 && targetT < 11.8) {
      for (let i = 0; i < 18; i++) {
        const dir = i % 2 === 0 ? -1 : 1;
        cryo.push({
          x: rx + (Math.random() - 0.5) * 44 * S,
          y: padY - (4 + Math.random() * 18) * S,
          vx: dir * (14 + Math.random() * 26) * S,
          vy: -(3 + Math.random() * 10) * S,
          r: (10 + Math.random() * 16) * S,
          life: Math.random() * 0.9,
          max: 1.2 + Math.random() * 0.8
        });
      }
    }
    if (targetT >= 9.0 && targetT < 13.5) {
      for (let i = 0; i < 54; i++) {
        const dir = i % 2 === 0 ? -1 : 1;
        const dist = Math.random();
        smoke.push({
          x: rx + dir * (18 + dist * 210) * S + (Math.random() - 0.5) * 30 * S,
          y: padY - (6 + Math.random() * 48 * (0.4 + dist)) * S,
          vx: dir * (65 + Math.random() * 120) * S,
          vy: -(14 + Math.random() * 44) * S,
          r: (22 + dist * 46 + Math.random() * 16) * S,
          life: dist * 1.1,
          max: 1.5 + Math.random() * 0.8,
          warm: 1 - dist * 0.7
        });
      }
      for (let i = 0; i < 36; i++) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        sparks.push({
          x: rx + dir * (10 + Math.random() * 160) * S,
          y: padY - (8 + Math.random() * 90) * S,
          vx: dir * (90 + Math.random() * 180) * S,
          vy: -(40 + Math.random() * 130) * S,
          life: Math.random() * 0.6,
          max: 0.7 + Math.random() * 0.5,
          lime: Math.random() < 0.35
        });
      }
    }
  }

  function jumpTo(newT) {
    t = clamp(newT, 0, LOOP - 0.01);
    preseedForTime(t);
    updatePhaseUI(t);
  }

  phaseBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => jumpTo(PHASE_JUMPS[i]));
  });
  if (replayBtn) {
    replayBtn.addEventListener('click', () => jumpTo(0));
  }

  if (paramT !== null && !Number.isNaN(paramT)) {
    preseedForTime(t);
  }
  updatePhaseUI(t);

  // ==================== DRAWING ROUTINES ====================

  function drawSky(spaceMix, midMix, nowT) {
    // Daylight palette -> Upper cobalt -> Deep starry space
    const dayTop = [216, 228, 252], midTop = [32, 74, 168], spcTop = [6, 10, 24];
    const dayMid = [237, 240, 253], midMid = [68, 118, 218], spcMid = [12, 20, 46];
    const dayBot = [251, 240, 230], midBot = [152, 190, 246], spcBot = [22, 36, 74];

    const mix3 = (d, m, s) => {
      if (spaceMix <= 0.001) return lerpRGB(d, m, midMix);
      const t1 = clamp(midMix, 0, 1);
      const b = [lerp(d[0], m[0], t1), lerp(d[1], m[1], t1), lerp(d[2], m[2], t1)];
      return lerpRGB(b, s, spaceMix);
    };

    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, mix3(dayTop, midTop, spcTop));
    g.addColorStop(0.55, mix3(dayMid, midMid, spcMid));
    g.addColorStop(1, mix3(dayBot, midBot, spcBot));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Subtle sunlit atmospheric bloom in upper-right during daylight
    const sunAlpha = clamp(1 - midMix * 1.15, 0, 1);
    if (sunAlpha > 0.01) {
      const sg = ctx.createRadialGradient(W * 0.86, H * 0.16, 10, W * 0.86, H * 0.16, Math.max(W, H) * 0.42);
      sg.addColorStop(0, `rgba(255,250,235,${0.58 * sunAlpha})`);
      sg.addColorStop(0.45, `rgba(255,235,205,${0.18 * sunAlpha})`);
      sg.addColorStop(1, 'rgba(255,235,205,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, H);
    }

    // Subtle nebula glow in deep space
    if (spaceMix > 0.05) {
      const ng = ctx.createRadialGradient(W * 0.78, H * 0.34, 10, W * 0.78, H * 0.34, W * 0.36);
      ng.addColorStop(0, `rgba(122,108,255,${0.16 * spaceMix})`);
      ng.addColorStop(0.55, `rgba(38,118,210,${0.09 * spaceMix})`);
      ng.addColorStop(1, 'rgba(10,16,38,0)');
      ctx.fillStyle = ng;
      ctx.fillRect(0, 0, W, H);
    }

    // Twinkling stars
    const starAlpha = smooth(0.18, 0.92, spaceMix);
    if (starAlpha > 0.01) {
      const scrollY = nowT > 13 ? (nowT - 13) * 18 : 0;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const sx = s.x * W + smPtrX * (8 + s.r * 6) * spaceMix;
        const sy = ((s.y * H + scrollY * (0.4 + s.r * 0.35)) % (H + 20)) - 10;
        const tw = 0.52 + 0.48 * Math.sin(nowT * s.sp + s.tw);
        ctx.globalAlpha = starAlpha * tw;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawSpaceBodies(spaceMix, st, nowT) {
    if (spaceMix < 0.12) return;
    const a = smooth(0.15, 0.92, spaceMix);
    const { mobile, S, rx } = st;

    // Distant ringed planet in upper-right
    ctx.save();
    const px = (mobile ? W * 0.80 : W * 0.885) + smPtrX * 14 * a;
    const py = (mobile ? H - 430 : H * 0.22) + smPtrY * 10 * a;
    const pr = 24 * S;
    ctx.globalAlpha = a * 0.9;

    // Back ring
    ctx.strokeStyle = 'rgba(194,255,2,0.45)';
    ctx.lineWidth = Math.max(1.5, 2.2 * S);
    ctx.beginPath();
    ctx.ellipse(px, py, pr * 2.1, pr * 0.48, -0.34, Math.PI, Math.PI * 2);
    ctx.stroke();

    // Planet sphere
    const pg = ctx.createRadialGradient(px - pr * 0.35, py - pr * 0.35, pr * 0.1, px, py, pr);
    pg.addColorStop(0, '#eef2ff');
    pg.addColorStop(0.55, '#9aa8e8');
    pg.addColorStop(1, '#2b3460');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();

    // Front ring
    ctx.strokeStyle = 'rgba(218,242,255,0.78)';
    ctx.lineWidth = Math.max(1.5, 2.3 * S);
    ctx.beginPath();
    ctx.ellipse(px, py, pr * 2.1, pr * 0.48, -0.34, 0, Math.PI);
    ctx.stroke();
    ctx.restore();

    // Glowing curved Earth horizon rising from bottom-right
    const earthReveal = smooth(15.2, 17.6, nowT);
    if (earthReveal > 0.01) {
      ctx.save();
      const er = mobile ? W * 1.15 : Math.max(W * 0.72, 820);
      const ex = (mobile ? W * 0.56 : rx + 40 * S) + smPtrX * 18 * earthReveal;
      const ey = H + er - (mobile ? 115 : 155) * easeOut(earthReveal) + smPtrY * 10 * earthReveal;

      // Outer atmospheric glow (cyan -> SwishTag lime hint)
      const ag = ctx.createRadialGradient(ex, ey, er * 0.94, ex, ey, er * 1.12);
      ag.addColorStop(0, `rgba(110,218,255,${0.58 * earthReveal})`);
      ag.addColorStop(0.35, `rgba(194,255,2,${0.22 * earthReveal})`);
      ag.addColorStop(0.7, `rgba(65,145,255,${0.10 * earthReveal})`);
      ag.addColorStop(1, 'rgba(20,40,90,0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(ex, ey, er * 1.12, 0, Math.PI * 2);
      ctx.fill();

      // Earth body
      const eg = ctx.createRadialGradient(ex - er * 0.14, ey - er * 0.86, er * 0.06, ex, ey, er);
      eg.addColorStop(0, '#44b8ff');
      eg.addColorStop(0.28, '#1a68c8');
      eg.addColorStop(0.62, '#0c316e');
      eg.addColorStop(1, '#061533');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.fill();

      // Soft orbital cloud wisps clipped to Earth
      ctx.save();
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.clip();
      for (let i = 0; i < 7; i++) {
        const cx = ex - er * 0.34 + i * er * 0.115 + Math.sin(nowT * 0.22 + i) * 12;
        const cy = ey - er + 24 + (i % 3) * 26;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.08 + (i % 2) * 0.14);
        ctx.scale(1, 0.22);
        const cg = ctx.createRadialGradient(0, 0, 4 * S, 0, 0, 105 * S);
        cg.addColorStop(0, `rgba(236,248,255,${0.32 * earthReveal})`);
        cg.addColorStop(0.55, `rgba(206,236,255,${0.14 * earthReveal})`);
        cg.addColorStop(1, 'rgba(206,236,255,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(0, 0, 105 * S, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Crisp bright horizon rim arc
      ctx.strokeStyle = `rgba(190,248,255,${0.85 * earthReveal})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ex, ey, er, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawCloudLayer(layerIdx, spaceMix, climbSpeed, nowT) {
    const alpha = clamp(1 - spaceMix * 1.35, 0, 1);
    if (alpha <= 0.01) return;

    ctx.save();
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      if (c.layer !== layerIdx) continue;
      const rushY = nowT > 11.5 ? Math.pow(nowT - 11.5, 1.85) * (layerIdx === 1 ? 155 : 95) : 0;
      const cx = ((c.x * W + nowT * c.drift) % (W + c.w * 1.6)) - c.w * 0.8;
      const cy = ((c.y * H + rushY) % (H + 220)) - 110;
      const cw = c.w * (layerIdx === 1 ? 1.15 : 0.95);
      const ch = c.h * (layerIdx === 1 ? 1.1 : 0.92);

      ctx.globalAlpha = alpha * (layerIdx === 1 ? 0.42 : 0.72);
      const cg = ctx.createLinearGradient(cx, cy - ch, cx, cy + ch * 0.6);
      cg.addColorStop(0, 'rgba(255,255,255,0.96)');
      cg.addColorStop(1, 'rgba(222,230,250,0.68)');
      ctx.fillStyle = cg;

      ctx.beginPath();
      ctx.ellipse(cx, cy, cw * 0.46, ch * 0.46, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - cw * 0.28, cy + ch * 0.1, cw * 0.30, ch * 0.36, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + cw * 0.28, cy + ch * 0.12, cw * 0.32, ch * 0.34, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + cw * 0.08, cy - ch * 0.18, cw * 0.26, ch * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLaunchpadAndTower(st, padOffsetY, clampOpen, gantryRetract, ignitionFlash, nowT) {
    const { S, rx, padY, towerX, gantryY } = st;
    const py = padY + padOffsetY;
    const gy = gantryY + padOffsetY;

    if (py - 360 * S > H + 80) return; // Dropped cleanly below frame

    ctx.save();

    // Soft ground haze behind pad
    const hg = ctx.createLinearGradient(0, py - 50 * S, 0, py + 110 * S);
    hg.addColorStop(0, 'rgba(232,236,252,0)');
    hg.addColorStop(0.5, 'rgba(224,228,246,0.55)');
    hg.addColorStop(1, 'rgba(206,212,236,0.85)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, py - 50 * S, W, 170 * S);

    // ---- Lattice Launch Tower (Right of rocket) ----
    const tw = 46 * S;
    const tTop = py - 332 * S;
    const tLeft = towerX - tw / 2;

    // Tower shadow / structural back
    ctx.fillStyle = 'rgba(32,33,36,0.06)';
    ctx.fillRect(tLeft, tTop, tw, py - tTop);

    // Main vertical steel columns
    const colGrad = ctx.createLinearGradient(tLeft, 0, tLeft + tw, 0);
    colGrad.addColorStop(0, '#474c57');
    colGrad.addColorStop(0.5, '#686f7e');
    colGrad.addColorStop(1, '#2b2e35');
    ctx.strokeStyle = colGrad;
    ctx.lineWidth = Math.max(2, 3.4 * S);
    ctx.beginPath();
    ctx.moveTo(tLeft, py); ctx.lineTo(tLeft, tTop);
    ctx.moveTo(tLeft + tw, py); ctx.lineTo(tLeft + tw, tTop);
    ctx.stroke();

    // Diagonal truss cross-bracing
    const bays = 8;
    const bayH = (py - tTop) / bays;
    ctx.lineWidth = Math.max(1.2, 1.8 * S);
    ctx.strokeStyle = 'rgba(58,63,74,0.78)';
    for (let i = 0; i < bays; i++) {
      const y0 = py - i * bayH;
      const y1 = y0 - bayH;
      ctx.beginPath();
      ctx.moveTo(tLeft, y0); ctx.lineTo(tLeft + tw, y1);
      ctx.moveTo(tLeft + tw, y0); ctx.lineTo(tLeft, y1);
      ctx.moveTo(tLeft, y1); ctx.lineTo(tLeft + tw, y1);
      ctx.stroke();
    }

    // Tower crew-level elevator cabin / doorway at gantryY
    const cabH = 44 * S;
    ctx.fillStyle = '#2d313a';
    ctx.beginPath();
    ctx.roundRect(tLeft - 4 * S, gy - cabH, tw + 8 * S, cabH + 4 * S, 4 * S);
    ctx.fill();
    // Warm interior elevator doorway light
    ctx.fillStyle = 'rgba(255,214,112,0.28)';
    ctx.fillRect(tLeft + 2 * S, gy - cabH + 6 * S, 10 * S, cabH - 8 * S);
    // Lime status strip on tower cabin
    ctx.fillStyle = '#c2ff02';
    ctx.fillRect(tLeft - 2 * S, gy - cabH + 2 * S, tw + 4 * S, 2.5 * S);

    // Top lightning mast & blinking aviation beacon
    ctx.strokeStyle = '#3b404b';
    ctx.lineWidth = 2.2 * S;
    ctx.beginPath();
    ctx.moveTo(towerX, tTop);
    ctx.lineTo(towerX, tTop - 28 * S);
    ctx.stroke();

    const blink = 0.55 + 0.45 * Math.sin(nowT * 5.2);
    ctx.fillStyle = `rgba(194,255,2,${blink})`;
    ctx.beginPath();
    ctx.arc(towerX, tTop - 30 * S, 4.2 * S, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(194,255,2,${blink * 0.28})`;
    ctx.beginPath();
    ctx.arc(towerX, tTop - 30 * S, 11 * S, 0, Math.PI * 2);
    ctx.fill();

    // ---- Elevated Crew Boarding Gantry Arm ----
    // Pivots cleanly upward & back toward the tower during Act 2 retract
    const pivotX = tLeft + 2 * S;
    const pivotY = gy;
    const armLen = (tLeft + 2 * S) - (rx + 28 * S);
    const retractAngle = easeInOut(gantryRetract) * 0.92; // swings up ~53 deg

    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(retractAngle);

    // Walkway deck
    ctx.fillStyle = '#363b45';
    ctx.beginPath();
    ctx.roundRect(-armLen, -5 * S, armLen + 4 * S, 9 * S, 3 * S);
    ctx.fill();
    // Top lime safety edge
    ctx.fillStyle = '#c2ff02';
    ctx.fillRect(-armLen + 2 * S, -5 * S, armLen - 4 * S, 2 * S);

    // Handrail posts & top rail
    ctx.strokeStyle = 'rgba(72,78,90,0.82)';
    ctx.lineWidth = Math.max(1.2, 1.6 * S);
    ctx.beginPath();
    ctx.moveTo(-armLen + 6 * S, -22 * S);
    ctx.lineTo(-4 * S, -22 * S);
    for (let x = -armLen + 10 * S; x < -6 * S; x += 22 * S) {
      ctx.moveTo(x, -5 * S);
      ctx.lineTo(x, -22 * S);
    }
    ctx.stroke();

    // Soft boarding hood at rocket end
    ctx.fillStyle = '#262a32';
    ctx.beginPath();
    ctx.roundRect(-armLen - 4 * S, -34 * S, 12 * S, 34 * S, 3 * S);
    ctx.fill();

    ctx.restore();

    // ---- Launchpad Concrete Deck & Flame Trench ----
    const padW = 390 * S;
    const padLeft = rx - 185 * S;

    // Pad base deck
    const pg = ctx.createLinearGradient(0, py, 0, py + 48 * S);
    pg.addColorStop(0, '#3a3f4a');
    pg.addColorStop(0.3, '#2b2f38');
    pg.addColorStop(1, '#1d2027');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.roundRect(padLeft, py, padW, 34 * S, [10 * S, 10 * S, 4 * S, 4 * S]);
    ctx.fill();

    // Top bright deck bevel
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(padLeft + 8 * S, py + 1, padW - 16 * S, 2 * S);

    // Flame deflector trench under nozzles
    ctx.fillStyle = '#15181e';
    ctx.beginPath();
    ctx.roundRect(rx - 62 * S, py + 5 * S, 124 * S, 24 * S, 6 * S);
    ctx.fill();

    // Ignition flash glow inside flame trench & across pad
    if (ignitionFlash > 0.01) {
      const fg = ctx.createRadialGradient(rx, py + 6 * S, 6 * S, rx, py + 4 * S, 180 * S);
      fg.addColorStop(0, `rgba(255,252,225,${0.95 * ignitionFlash})`);
      fg.addColorStop(0.3, `rgba(194,255,2,${0.55 * ignitionFlash})`);
      fg.addColorStop(0.65, `rgba(243,127,43,${0.25 * ignitionFlash})`);
      fg.addColorStop(1, 'rgba(243,127,43,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(rx - 200 * S, py - 120 * S, 400 * S, 170 * S);
    }

    // Subtle SwishTag lime accent strips on pad edges
    ctx.fillStyle = '#c2ff02';
    ctx.fillRect(rx - 128 * S, py + 10 * S, 44 * S, 3.5 * S);
    ctx.fillRect(rx + 84 * S, py + 10 * S, 44 * S, 3.5 * S);

    // ---- Twin Articulated Hold-Down Clamps ----
    const clAng = easeOut(clampOpen) * 0.72;
    [-1, 1].forEach(side => {
      ctx.save();
      ctx.translate(rx + side * 46 * S, py + 2 * S);
      ctx.rotate(side * clAng);
      ctx.fillStyle = '#252932';
      ctx.beginPath();
      ctx.moveTo(-6 * S, 0);
      ctx.lineTo(6 * S, 0);
      ctx.lineTo(side * -10 * S, -28 * S);
      ctx.lineTo(side * -2 * S, -32 * S);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f37f2b';
      ctx.beginPath();
      ctx.arc(0, -4 * S, 3.2 * S, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.restore();
  }

  function drawAstronaut(x, y, S, opts) {
    // opts: { walkPhase, waveAmt, alpha, facingLeft }
    const { walkPhase = 0, waveAmt = 0, alpha = 1 } = opts;
    if (alpha <= 0.01) return;

    const bob = Math.abs(Math.sin(walkPhase)) * -3.2 * S;
    const legA = Math.sin(walkPhase) * 0.42;
    const legB = -legA;
    const armSwing = -Math.sin(walkPhase) * 0.34;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y + bob);

    // Soft contact shadow on gantry
    ctx.fillStyle = 'rgba(20,24,34,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, -bob - 1 * S, 13 * S, 3.2 * S, 0, 0, Math.PI * 2);
    ctx.fill();

    // ---- Back leg ----
    ctx.save();
    ctx.translate(2 * S, -21 * S);
    ctx.rotate(legB);
    ctx.strokeStyle = '#d3d9e6';
    ctx.lineWidth = 6.5 * S;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 16 * S); ctx.stroke();
    // Graphite knee & boot
    ctx.fillStyle = '#2b2f38';
    ctx.beginPath(); ctx.roundRect(-5.5 * S, 14 * S, 9 * S, 5.5 * S, 2.5 * S); ctx.fill();
    ctx.restore();

    // ---- PLSS Life-Support Backpack (behind torso, on right side since walking left) ----
    ctx.fillStyle = '#dfe5f2';
    ctx.strokeStyle = '#8b95aa';
    ctx.lineWidth = 1 * S;
    ctx.beginPath();
    ctx.roundRect(5 * S, -42 * S, 11 * S, 21 * S, 4 * S);
    ctx.fill();
    ctx.stroke();
    // Glowing SwishTag lime LED on backpack
    ctx.fillStyle = '#c2ff02';
    ctx.beginPath(); ctx.arc(11 * S, -37 * S, 2.2 * S, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(194,255,2,0.35)';
    ctx.beginPath(); ctx.arc(11 * S, -37 * S, 5 * S, 0, Math.PI * 2); ctx.fill();

    // ---- Back arm (or waving right arm!) ----
    ctx.save();
    ctx.translate(-5 * S, -38 * S);
    const backArmAng = waveAmt > 0.01
      ? lerp(armSwing, -2.35 + Math.sin(waveAmt * Math.PI * 4) * 0.36, clamp(waveAmt * 2.4, 0, 1))
      : -armSwing;
    ctx.rotate(backArmAng);
    ctx.strokeStyle = '#dce2ef';
    ctx.lineWidth = 5.4 * S;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 14 * S); ctx.stroke();
    // Glove
    ctx.fillStyle = '#2b2f38';
    ctx.beginPath(); ctx.arc(0, 15.5 * S, 3.2 * S, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // ---- Front leg ----
    ctx.save();
    ctx.translate(-2 * S, -21 * S);
    ctx.rotate(legA);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6.8 * S;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 16 * S); ctx.stroke();
    // Knee pad
    ctx.fillStyle = '#535b6a';
    ctx.fillRect(-3.2 * S, 6.5 * S, 6.4 * S, 3 * S);
    // Boot
    ctx.fillStyle = '#202124';
    ctx.beginPath(); ctx.roundRect(-6.5 * S, 14 * S, 10 * S, 5.8 * S, 2.6 * S); ctx.fill();
    ctx.restore();

    // ---- EVA Suit Torso ----
    const tg = ctx.createLinearGradient(-9 * S, -43 * S, 9 * S, -20 * S);
    tg.addColorStop(0, '#ffffff');
    tg.addColorStop(0.65, '#eef2fa');
    tg.addColorStop(1, '#cfd7e8');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.roundRect(-9 * S, -43 * S, 18 * S, 24 * S, 7 * S);
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,47,56,0.18)';
    ctx.lineWidth = 1 * S;
    ctx.stroke();

    // Chest control module & SwishTag orange/lime stripes
    ctx.fillStyle = '#2b2f38';
    ctx.beginPath(); ctx.roundRect(-6 * S, -37 * S, 8 * S, 7 * S, 2 * S); ctx.fill();
    ctx.fillStyle = '#f37f2b';
    ctx.fillRect(-5 * S, -35.5 * S, 3 * S, 2 * S);
    ctx.fillStyle = '#c2ff02';
    ctx.fillRect(-1 * S, -35.5 * S, 2.2 * S, 2 * S);
    // Waist belt
    ctx.fillStyle = '#393e4a';
    ctx.fillRect(-8.5 * S, -23.5 * S, 17 * S, 3 * S);

    // ---- Front arm ----
    ctx.save();
    ctx.translate(4 * S, -38 * S);
    ctx.rotate(waveAmt > 0.01 ? lerp(armSwing, 0.2, clamp(waveAmt * 2, 0, 1)) : armSwing);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5.6 * S;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 14 * S); ctx.stroke();
    ctx.fillStyle = '#202124';
    ctx.beginPath(); ctx.arc(0, 15.5 * S, 3.3 * S, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // ---- EVA Helmet & Reflective Gold/Teal Visor ----
    const hy = -53 * S;
    const hr = 11.2 * S;
    const hg = ctx.createRadialGradient(-3 * S, hy - 4 * S, 2 * S, 0, hy, hr);
    hg.addColorStop(0, '#ffffff');
    hg.addColorStop(0.7, '#eef2fa');
    hg.addColorStop(1, '#c2cbe0');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(0, hy, hr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,47,56,0.2)';
    ctx.lineWidth = 1 * S;
    ctx.stroke();

    // Collar ring
    ctx.fillStyle = '#f37f2b';
    ctx.fillRect(-7 * S, -44 * S, 14 * S, 2.6 * S);

    // Reflective curved visor (facing slightly left, or forward during wave)
    const vx = waveAmt > 0.05 ? -2.2 * S : -4.2 * S;
    const vg = ctx.createLinearGradient(vx - 6 * S, hy - 6 * S, vx + 6 * S, hy + 6 * S);
    vg.addColorStop(0, '#17384d');
    vg.addColorStop(0.45, '#2b8a9c');
    vg.addColorStop(0.85, '#f6be54');
    vg.addColorStop(1, '#d68222');
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.ellipse(vx, hy + 0.5 * S, 6.8 * S, 6.2 * S, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Crisp specular visor glint
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(vx - 2.2 * S, hy - 2.4 * S, 2.4 * S, 1.2 * S, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawExhaustFlame(x, y, S, power, spaceMix, nowT) {
    if (power <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);

    const flicker = 0.92 + 0.14 * Math.sin(nowT * 58) + 0.08 * Math.cos(nowT * 93);
    const len = (115 + power * 155 + spaceMix * 45) * S * flicker * power;
    const spread = (32 + power * 18) * S;

    // Outer SwishTag lime-to-amber plasma bloom (silky soft radial falloff)
    ctx.globalCompositeOperation = 'lighter';
    ctx.save();
    ctx.translate(0, len * 0.38);
    ctx.scale(0.52, 1);
    const br = len * 0.88;
    const bg = ctx.createRadialGradient(0, -len * 0.1, 4 * S, 0, 0, br);
    bg.addColorStop(0, `rgba(194,255,2,${0.36 * power})`);
    bg.addColorStop(0.42, `rgba(243,127,43,${0.20 * power})`);
    bg.addColorStop(0.78, `rgba(243,127,43,${0.05 * power})`);
    bg.addColorStop(1, 'rgba(243,127,43,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Three nozzle plumes (left, center, right)
    const nozzles = [
      { ox: -18 * S, sc: 0.72 },
      { ox: 0, sc: 1.0 },
      { ox: 18 * S, sc: 0.72 }
    ];
    nozzles.forEach(n => {
      const nl = len * n.sc;
      const nw = spread * 0.56 * n.sc;

      // Outer lime/orange flame cone
      const og = ctx.createLinearGradient(n.ox, 0, n.ox, nl);
      og.addColorStop(0, 'rgba(255,255,245,0.95)');
      og.addColorStop(0.24, 'rgba(255,214,72,0.88)');
      og.addColorStop(0.62, 'rgba(194,255,2,0.58)');
      og.addColorStop(1, 'rgba(243,127,43,0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.moveTo(n.ox - nw * 0.55, 0);
      ctx.quadraticCurveTo(n.ox - nw * 0.82, nl * 0.45, n.ox, nl);
      ctx.quadraticCurveTo(n.ox + nw * 0.82, nl * 0.45, n.ox + nw * 0.55, 0);
      ctx.closePath();
      ctx.fill();

      // Inner blinding white-hot core
      const ig = ctx.createLinearGradient(n.ox, 0, n.ox, nl * 0.58);
      ig.addColorStop(0, 'rgba(255,255,255,1)');
      ig.addColorStop(0.65, 'rgba(255,248,200,0.82)');
      ig.addColorStop(1, 'rgba(255,230,120,0)');
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.moveTo(n.ox - nw * 0.28, 0);
      ctx.quadraticCurveTo(n.ox - nw * 0.36, nl * 0.28, n.ox, nl * 0.58);
      ctx.quadraticCurveTo(n.ox + nw * 0.36, nl * 0.28, n.ox + nw * 0.28, 0);
      ctx.closePath();
      ctx.fill();
    });

    // Crisp Mach shock diamonds down center plume
    if (power > 0.35) {
      for (let d = 0; d < 4; d++) {
        const dy = (22 + d * 28) * S * power;
        const dr = (10 - d * 1.8) * S * flicker;
        ctx.fillStyle = `rgba(255,255,255,${(0.75 - d * 0.14) * power})`;
        ctx.beginPath();
        ctx.moveTo(0, dy - dr * 0.8);
        ctx.lineTo(dr * 0.65, dy);
        ctx.lineTo(0, dy + dr * 1.1);
        ctx.lineTo(-dr * 0.65, dy);
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawRocket(x, y, S, opts) {
    // opts: { hatchOpen, readyLight, cabinGlow, astronautInside, spoolGlow, tilt, spaceMix, nowT }
    const {
      hatchOpen = 0,
      readyLight = 0,
      cabinGlow = 0,
      astronautInside = 0,
      spoolGlow = 0,
      tilt = 0,
      spaceMix = 0,
      nowT = 0
    } = opts;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);

    // Rocket local coordinate system: y = 0 is bottom of engine nozzles (pad surface)
    // Fuselage runs from y = -28*S up to nose tip at y = -345*S
    const bw = 39 * S; // half-width of fuselage

    // ---- Three Metallic Engine Nozzles ----
    [-19 * S, 0, 19 * S].forEach((nx, idx) => {
      const nw = idx === 1 ? 12.5 * S : 9.5 * S;
      const nh = idx === 1 ? 26 * S : 22 * S;
      const ng = ctx.createLinearGradient(nx - nw, 0, nx + nw, 0);
      ng.addColorStop(0, '#1e2128');
      ng.addColorStop(0.42, '#5a6170');
      ng.addColorStop(1, '#181a20');
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.moveTo(nx - nw * 0.62, -nh);
      ctx.lineTo(nx + nw * 0.62, -nh);
      ctx.lineTo(nx + nw, 0);
      ctx.lineTo(nx - nw, 0);
      ctx.closePath();
      ctx.fill();

      // Pre-burner spool glow inside nozzle bell
      if (spoolGlow > 0.01) {
        const sg = ctx.createRadialGradient(nx, -2 * S, 1 * S, nx, 2 * S, nw * 1.4);
        sg.addColorStop(0, `rgba(255,244,180,${0.95 * spoolGlow})`);
        sg.addColorStop(0.55, `rgba(243,127,43,${0.7 * spoolGlow})`);
        sg.addColorStop(1, 'rgba(243,127,43,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(nx, 0, nw * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // ---- Aerodynamic Swept Tail Fins (Left & Right) ----
    [-1, 1].forEach(side => {
      const fg = ctx.createLinearGradient(side * bw, -105 * S, side * (bw + 38 * S), -18 * S);
      fg.addColorStop(0, side < 0 ? '#3a3f4b' : '#252932');
      fg.addColorStop(1, '#1b1e24');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(side * (bw - 2 * S), -114 * S);
      ctx.quadraticCurveTo(side * (bw + 34 * S), -78 * S, side * (bw + 36 * S), -16 * S);
      ctx.lineTo(side * (bw + 16 * S), -14 * S);
      ctx.lineTo(side * (bw - 3 * S), -36 * S);
      ctx.closePath();
      ctx.fill();

      // Crisp lime edge trim on fin
      ctx.strokeStyle = '#c2ff02';
      ctx.lineWidth = Math.max(1.5, 2.2 * S);
      ctx.beginPath();
      ctx.moveTo(side * (bw + 1 * S), -110 * S);
      ctx.quadraticCurveTo(side * (bw + 32 * S), -76 * S, side * (bw + 35 * S), -17 * S);
      ctx.stroke();
    });

    // ---- Main 3D-Shaded Fuselage Body ----
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-bw, -30 * S);
    ctx.lineTo(-bw, -226 * S);
    ctx.quadraticCurveTo(-bw, -296 * S, 0, -346 * S);
    ctx.quadraticCurveTo(bw, -296 * S, bw, -226 * S);
    ctx.lineTo(bw, -30 * S);
    ctx.quadraticCurveTo(0, -18 * S, -bw, -30 * S);
    ctx.closePath();

    const bg = ctx.createLinearGradient(-bw, 0, bw, 0);
    bg.addColorStop(0, '#cfd6e6');
    bg.addColorStop(0.24, '#ffffff');
    bg.addColorStop(0.52, '#f4f6fc');
    bg.addColorStop(0.82, '#c8d0e2');
    bg.addColorStop(1, '#8c96ac');
    ctx.fillStyle = bg;
    ctx.fill();

    // Clip details cleanly inside fuselage silhouette
    ctx.clip();

    // Burnt-orange & graphite nosecone section
    const ng = ctx.createLinearGradient(-bw, -346 * S, bw, -268 * S);
    ng.addColorStop(0, '#ff9d4a');
    ng.addColorStop(0.45, '#f37f2b');
    ng.addColorStop(1, '#b84f10');
    ctx.fillStyle = ng;
    ctx.fillRect(-bw, -348 * S, bw * 2, 76 * S);

    // SwishTag lime racing band under nosecone
    ctx.fillStyle = '#c2ff02';
    ctx.fillRect(-bw, -272 * S, bw * 2, 9 * S);

    // Dark graphite base engine skirt
    const skg = ctx.createLinearGradient(-bw, 0, bw, 0);
    skg.addColorStop(0, '#303540');
    skg.addColorStop(0.32, '#4a5160');
    skg.addColorStop(1, '#1b1e25');
    ctx.fillStyle = skg;
    ctx.fillRect(-bw, -68 * S, bw * 2, 52 * S);

    // Subtle panel seam lines
    ctx.strokeStyle = 'rgba(32,33,36,0.12)';
    ctx.lineWidth = 1.2 * S;
    ctx.beginPath();
    ctx.moveTo(-bw, -142 * S); ctx.lineTo(bw, -142 * S);
    ctx.moveTo(-bw, -263 * S); ctx.lineTo(bw, -263 * S);
    ctx.stroke();

    // Subtle space rim-light along right edge when in orbit
    if (spaceMix > 0.1) {
      ctx.fillStyle = `rgba(194,255,2,${0.22 * spaceMix})`;
      ctx.fillRect(bw - 5 * S, -340 * S, 6 * S, 320 * S);
    }

    // ---- Side Boarding Hatch (Right side of fuselage, aligned with gantryY = padY - 196*S) ----
    const hx = 9 * S;
    const hy = -246 * S;
    const hw = 25 * S;
    const hh = 50 * S;

    // Hatch recess frame
    ctx.fillStyle = '#232730';
    ctx.beginPath();
    ctx.roundRect(hx, hy, hw, hh, 5 * S);
    ctx.fill();

    // Warm golden interior cabin glow when hatch opens
    if (hatchOpen > 0.01) {
      const cg = ctx.createLinearGradient(hx, hy, hx + hw, hy + hh);
      cg.addColorStop(0, '#ffe694');
      cg.addColorStop(0.6, '#f6b84c');
      cg.addColorStop(1, '#c97822');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.roundRect(hx + 2 * S, hy + 2 * S, hw - 4 * S, hh - 4 * S, 3.5 * S);
      ctx.fill();
    }

    // Sliding metallic hatch door (slides upward into recess)
    const doorOffset = easeInOut(hatchOpen) * (hh - 2 * S);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(hx + 1.5 * S, hy + 1.5 * S, hw - 3 * S, hh - 3 * S, 3.5 * S);
    ctx.clip();
    ctx.fillStyle = '#d4dceb';
    ctx.fillRect(hx + 1.5 * S, hy + 1.5 * S - doorOffset, hw - 3 * S, hh - 3 * S);
    ctx.strokeStyle = '#6c7589';
    ctx.lineWidth = 1.2 * S;
    ctx.strokeRect(hx + 4 * S, hy + 5 * S - doorOffset, hw - 8 * S, hh - 10 * S);
    // Door handle bar
    ctx.fillStyle = '#202124';
    ctx.fillRect(hx + 5 * S, hy + hh * 0.48 - doorOffset, 3 * S, 9 * S);
    ctx.restore();

    // Hatch status indicator LED (amber standby -> crisp SwishTag lime READY)
    const ledColor = readyLight > 0.5 ? '#c2ff02' : '#f37f2b';
    ctx.fillStyle = ledColor;
    ctx.beginPath();
    ctx.arc(hx + hw * 0.5, hy - 6 * S, 3 * S, 0, Math.PI * 2);
    ctx.fill();
    if (readyLight > 0.2) {
      ctx.fillStyle = `rgba(194,255,2,${0.42 * readyLight})`;
      ctx.beginPath();
      ctx.arc(hx + hw * 0.5, hy - 6 * S, 8 * S, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore(); // End fuselage clip

    // Crisp outer fuselage rim highlight
    ctx.strokeStyle = 'rgba(32,33,36,0.16)';
    ctx.lineWidth = 1.2 * S;
    ctx.beginPath();
    ctx.moveTo(-bw, -30 * S);
    ctx.lineTo(-bw, -226 * S);
    ctx.quadraticCurveTo(-bw, -296 * S, 0, -346 * S);
    ctx.quadraticCurveTo(bw, -296 * S, bw, -226 * S);
    ctx.lineTo(bw, -30 * S);
    ctx.quadraticCurveTo(0, -18 * S, -bw, -30 * S);
    ctx.closePath();
    ctx.stroke();

    // ---- Center Front Tail Fin ----
    ctx.fillStyle = '#252932';
    ctx.beginPath();
    ctx.moveTo(-3.5 * S, -92 * S);
    ctx.lineTo(3.5 * S, -92 * S);
    ctx.lineTo(5 * S, -16 * S);
    ctx.lineTo(-5 * S, -16 * S);
    ctx.closePath();
    ctx.fill();

    // ---- Circular Crew Cabin Porthole (Center-upper fuselage) ----
    const px = -12 * S;
    const py = -222 * S;
    const pr = 14.5 * S;

    // Metallic bezel
    const bzg = ctx.createLinearGradient(px - pr, py - pr, px + pr, py + pr);
    bzg.addColorStop(0, '#5a6170');
    bzg.addColorStop(0.5, '#d5dceb');
    bzg.addColorStop(1, '#262a33');
    ctx.fillStyle = bzg;
    ctx.beginPath();
    ctx.arc(px, py, pr + 3.2 * S, 0, Math.PI * 2);
    ctx.fill();

    // Porthole glass (teal reflection, or warm golden lit cabin when astronaut boards!)
    const glg = ctx.createRadialGradient(px - 3 * S, py - 3 * S, 1 * S, px, py, pr);
    if (cabinGlow > 0.05) {
      glg.addColorStop(0, lerpRGBA([95, 215, 228], [255, 238, 165], cabinGlow, 1));
      glg.addColorStop(0.65, lerpRGBA([32, 126, 152], [244, 178, 66], cabinGlow, 1));
      glg.addColorStop(1, lerpRGBA([18, 52, 74], [128, 72, 22], cabinGlow, 1));
    } else {
      glg.addColorStop(0, '#6cdce8');
      glg.addColorStop(0.65, '#207e98');
      glg.addColorStop(1, '#12344a');
    }
    ctx.fillStyle = glg;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();

    // Astronaut helmet silhouette visible inside porthole once boarded!
    if (astronautInside > 0.05) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, pr - 1 * S, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalAlpha = astronautInside;
      const ay = py + (1 - astronautInside) * 10 * S;
      // Shoulders
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(px, ay + 12 * S, 10 * S, 7 * S, 0, 0, Math.PI * 2);
      ctx.fill();
      // Helmet
      ctx.fillStyle = '#f8faff';
      ctx.beginPath();
      ctx.arc(px, ay + 1 * S, 6.8 * S, 0, Math.PI * 2);
      ctx.fill();
      // Visor
      ctx.fillStyle = '#1d4a60';
      ctx.beginPath();
      ctx.ellipse(px, ay + 1.5 * S, 4.6 * S, 3.8 * S, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(194,255,2,0.8)';
      ctx.beginPath();
      ctx.arc(px - 1.5 * S, ay + 0.5 * S, 1.1 * S, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Glass specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.ellipse(px - 4.5 * S, py - 5 * S, 4.4 * S, 2.2 * S, -0.6, 0, Math.PI * 2);
    ctx.fill();

    // Volumetric golden light cone spilling out of open hatch
    if (hatchOpen > 0.05) {
      ctx.save();
      const lg = ctx.createLinearGradient(hx + hw, hy + hh * 0.5, hx + hw + 68 * S, hy + hh * 0.5);
      lg.addColorStop(0, `rgba(255,222,120,${0.42 * hatchOpen})`);
      lg.addColorStop(1, 'rgba(255,222,120,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(hx + hw - 2 * S, hy + 4 * S);
      ctx.lineTo(hx + hw + 64 * S, hy - 10 * S);
      ctx.lineTo(hx + hw + 64 * S, hy + hh + 12 * S);
      ctx.lineTo(hx + hw - 2 * S, hy + hh - 2 * S);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function updateAndDrawParticles(dt, st, padOffsetY, cryoRate, smokeRate, sparkRate, windRate, nowT) {
    const { S, rx, padY } = st;
    const py = padY + padOffsetY;

    // 1. Spawn cryo vapor
    if (cryoRate > 0 && !freezeMode) {
      if (Math.random() < cryoRate * dt * 24) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        cryo.push({
          x: rx + (Math.random() - 0.5) * 44 * S,
          y: py - (2 + Math.random() * 14) * S,
          vx: dir * (16 + Math.random() * 28) * S,
          vy: -(4 + Math.random() * 12) * S,
          r: (9 + Math.random() * 11) * S,
          life: 0,
          max: 1.1 + Math.random() * 0.8
        });
      }
    }

    // 2. Spawn thick volumetric ignition smoke
    if (smokeRate > 0 && !freezeMode) {
      const count = Math.ceil(smokeRate * dt * 55);
      for (let i = 0; i < count; i++) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        smoke.push({
          x: rx + (Math.random() - 0.5) * 34 * S,
          y: py - (2 + Math.random() * 14) * S,
          vx: dir * (85 + Math.random() * 165) * S,
          vy: -(16 + Math.random() * 54) * S,
          r: (16 + Math.random() * 18) * S,
          life: 0,
          max: 1.35 + Math.random() * 0.85,
          warm: 0.95
        });
      }
    }

    // 3. Spawn glowing sparks/embers
    if (sparkRate > 0 && !freezeMode) {
      const count = Math.ceil(sparkRate * dt * 45);
      for (let i = 0; i < count; i++) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        sparks.push({
          x: rx + (Math.random() - 0.5) * 36 * S,
          y: py - (4 + Math.random() * 16) * S,
          vx: dir * (110 + Math.random() * 220) * S,
          vy: -(60 + Math.random() * 170) * S,
          life: 0,
          max: 0.55 + Math.random() * 0.55,
          lime: Math.random() < 0.36
        });
      }
    }

    // 4. Spawn aerodynamic wind streamlines during climb
    if (windRate > 0 && !freezeMode) {
      if (Math.random() < windRate * dt * 28) {
        streamlines.push({
          x: rx + (Math.random() - 0.5) * 280 * S,
          y: -30,
          len: (45 + Math.random() * 85) * S,
          vy: (480 + Math.random() * 420) * S,
          a: 0.14 + Math.random() * 0.22
        });
      }
    }

    // Draw & step cryo vapor
    for (let i = cryo.length - 1; i >= 0; i--) {
      const p = cryo[i];
      if (!freezeMode) {
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt + (padOffsetY > 0 ? dt * 60 : 0);
        p.r += 16 * S * dt;
      }
      if (p.life >= p.max) { cryo.splice(i, 1); continue; }
      const k = p.life / p.max;
      const a = Math.sin(k * Math.PI) * 0.36;
      const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
      g.addColorStop(0, `rgba(255,255,255,${a})`);
      g.addColorStop(1, 'rgba(235,244,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw & step volumetric smoke
    for (let i = smoke.length - 1; i >= 0; i--) {
      const p = smoke[i];
      if (!freezeMode) {
        p.life += dt;
        p.vx *= Math.pow(0.45, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += 34 * S * dt;
        p.warm = Math.max(0, p.warm - dt * 0.9);
      }
      if (p.life >= p.max) { smoke.splice(i, 1); continue; }
      const k = p.life / p.max;
      const a = Math.sin(Math.min(1, k * 2.4) * Math.PI * 0.5) * (1 - k) * 0.82;
      const g = ctx.createRadialGradient(p.x - p.r * 0.15, p.y - p.r * 0.2, p.r * 0.1, p.x, p.y, p.r);
      const cTop = lerpRGBA([255, 255, 255], [255, 234, 184], p.warm * 0.7, a);
      const cMid = lerpRGBA([214, 220, 234], [244, 178, 92], p.warm * 0.55, a * 0.82);
      g.addColorStop(0, cTop);
      g.addColorStop(0.58, cMid);
      g.addColorStop(1, 'rgba(200,208,224,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw & step glowing sparks
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      if (!freezeMode) {
        p.life += dt;
        p.vy += 180 * S * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      if (p.life >= p.max) { sparks.splice(i, 1); continue; }
      const a = 1 - p.life / p.max;
      ctx.strokeStyle = p.lime ? `rgba(194,255,2,${a})` : `rgba(255,198,86,${a})`;
      ctx.lineWidth = Math.max(1.4, 2.2 * S);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
      ctx.stroke();
    }
    ctx.restore();

    // Draw & step wind streamlines
    for (let i = streamlines.length - 1; i >= 0; i--) {
      const s = streamlines[i];
      if (!freezeMode) s.y += s.vy * dt;
      if (s.y - s.len > H + 40) { streamlines.splice(i, 1); continue; }
      const lg = ctx.createLinearGradient(s.x, s.y - s.len, s.x, s.y);
      lg.addColorStop(0, 'rgba(255,255,255,0)');
      lg.addColorStop(0.5, `rgba(255,255,255,${s.a})`);
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = lg;
      ctx.lineWidth = 1.6 * S;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - s.len);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    }
  }

  // ==================== MAIN FRAME ====================

  function renderFrame(dt) {
    if (!W || !H) return;
    if (!freezeMode && !reducedMotion) {
      t += dt;
      if (t >= LOOP) {
        t = t % LOOP;
        clearParticles();
      }
    }
    updatePhaseUI(t);

    // Smooth pointer parallax
    smPtrX += (ptrX - smPtrX) * Math.min(1, dt * 4);
    smPtrY += (ptrY - smPtrY) * Math.min(1, dt * 4);

    const st = getStage();
    const { mobile, S, rx, padY, towerX, gantryY } = st;

    // ---- Compute Act Parameters ----
    // Act 1 (0 - 4.5): Astronaut walks in along gantry & waves
    // Act 2 (4.5 - 8.0): Hatch opens, astronaut enters, porthole glows, hatch seals, gantry retracts
    // Act 3 (8.0 - 11.5): Spool-up, full ignition, smoke & sparks, clamps pop open
    // Act 4 (11.5 - 20.0): Liftoff, cloud climb, deep space transition, orbital cruise, soft loop fade

    const midSkyMix = smooth(12.6, 15.0, t);
    const spaceMix = smooth(14.0, 16.8, t);

    // Hatch & cabin states
    const hatchOpen = t < 4.5 ? 0
      : t < 5.2 ? smooth(4.5, 5.2, t)
      : t < 6.3 ? 1
      : t < 6.95 ? 1 - smooth(6.3, 6.95, t)
      : 0;
    const readyLight = smooth(6.85, 7.15, t);
    const astronautInside = smooth(6.0, 6.7, t);
    const cabinGlow = t < 6.0 ? 0
      : t < 7.8 ? smooth(6.0, 6.5, t) * (1 - 0.55 * smooth(7.1, 7.8, t))
      : 0.45 + 0.25 * spaceMix;

    // Gantry & clamp mechanics
    const gantryRetract = smooth(6.85, 8.0, t);
    const clampOpen = smooth(10.8, 11.45, t);

    // Engine & rumble states
    const spoolGlow = t >= 8.0 && t < 9.3 ? smooth(8.0, 9.0, t) : (t >= 9.3 ? 1 : 0);
    const flamePower = t < 8.9 ? 0
      : t < 9.65 ? smooth(8.9, 9.65, t)
      : t < 16.5 ? 1.0
      : lerp(1.0, 0.72, smooth(16.5, 17.8, t));

    const ignitionFlash = t >= 8.9 && t < 12.6
      ? smooth(8.9, 9.5, t) * (1 - smooth(11.6, 12.6, t))
      : 0;

    // Launch rumble micro-shake
    const rumbleAmt = t >= 8.2 && t < 13.6
      ? (t < 9.0 ? 0.8 * smooth(8.2, 9.0, t) : 2.3 * (1 - smooth(12.2, 13.6, t)))
      : 0;
    const shakeX = rumbleAmt ? (Math.sin(t * 73) * 0.6 + Math.cos(t * 119) * 0.4) * rumbleAmt : 0;
    const shakeY = rumbleAmt ? (Math.cos(t * 89) * 0.6 + Math.sin(t * 131) * 0.4) * rumbleAmt : 0;

    // Liftoff trajectory & camera tracking
    // Pad drops cleanly below screen after t = 11.5
    const climbT = Math.max(0, t - 11.5);
    const padOffsetY = climbT > 0 ? Math.pow(climbT, 2.35) * 145 * S : 0;

    // Rocket rises from padY into serene orbital cruise altitude
    const cruiseTargetY = mobile ? H - 235 : H * 0.64;
    const liftMix = smooth(11.5, 14.8, t);
    const cruiseBob = spaceMix > 0.1 ? Math.sin(t * 2.2) * 8 * S * spaceMix : 0;
    const rocketX = rx + shakeX + smPtrX * 20 * S * spaceMix;
    const rocketY = lerp(padY, cruiseTargetY, easeOut(liftMix)) + shakeY + cruiseBob + smPtrY * 14 * S * spaceMix;
    const rocketTilt = spaceMix * (0.045 * Math.sin(t * 1.1) + smPtrX * 0.065);

    // Particle spawn rates
    const cryoRate = t >= 6.8 && t < 9.4 ? 1.0 : 0;
    const smokeRate = t >= 9.0 && t < 12.2 ? (1 - smooth(11.5, 12.2, t)) : 0;
    const sparkRate = t >= 9.0 && t < 12.1 ? (1 - smooth(11.4, 12.1, t)) : 0;
    const windRate = t >= 12.0 && t < 15.2 ? Math.sin(clamp((t - 12.0) / 3.2, 0, 1) * Math.PI) : 0;

    // ---- RENDER PIPELINE ----
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // 1. Sky & Stars
    drawSky(spaceMix, midSkyMix, t);

    // 2. Space bodies (ringed planet & glowing curved Earth horizon)
    drawSpaceBodies(spaceMix, st, t);

    // 3. Background clouds
    drawCloudLayer(0, spaceMix, climbT, t);

    // 4. Launchpad, tower & boarding gantry
    drawLaunchpadAndTower(st, padOffsetY, clampOpen, gantryRetract, ignitionFlash, t);

    // 5. Rocket exhaust flame (behind rocket nozzles)
    drawExhaustFlame(rocketX, rocketY - 4 * S, S, flamePower, spaceMix, t);

    // 6. Rocket body
    drawRocket(rocketX, rocketY, S, {
      hatchOpen,
      readyLight,
      cabinGlow,
      astronautInside,
      spoolGlow,
      tilt: rocketTilt,
      spaceMix,
      nowT: t
    });

    // 7. Astronaut walking along gantry & stepping inside the open hatch!
    if (t < 6.35) {
      const startX = towerX - 18 * S;
      const waveX = rx + 62 * S;
      const doorX = rx + 36 * S;
      const insideX = rx + 16 * S;

      let ax = startX;
      let walkPhase = 0;
      let waveAmt = 0;
      let aAlpha = 1;

      if (t < 2.8) {
        const p = easeInOut(t / 2.8);
        ax = lerp(startX, waveX, p);
        walkPhase = t * 7.8;
      } else if (t < 3.75) {
        ax = waveX;
        waveAmt = (t - 2.8) / 0.95;
      } else if (t < 4.65) {
        const p = easeInOut((t - 3.75) / 0.9);
        ax = lerp(waveX, doorX, p);
        walkPhase = (t - 3.75) * 7.2;
      } else if (t < 5.25) {
        // Brief pause watching hatch slide open
        ax = doorX;
      } else {
        // Steps smoothly inside the cabin!
        const p = easeInOut((t - 5.25) / 1.05);
        ax = lerp(doorX, insideX, p);
        walkPhase = (t - 5.25) * 6.5;
        aAlpha = 1 - smooth(5.85, 6.3, t);
      }

      // Clip at left edge of hatch doorway when stepping in so astronaut truly enters cabin
      ctx.save();
      if (t >= 5.2) {
        ctx.beginPath();
        ctx.rect(rx + 18 * S, 0, W, H);
        ctx.clip();
      }
      const enterScale = t >= 5.2 ? lerp(1.0, 0.82, smooth(5.2, 6.1, t)) : 1.0;
      drawAstronaut(ax, gantryY - 4 * S + padOffsetY, S * enterScale, { walkPhase, waveAmt, alpha: aAlpha });
      ctx.restore();
    }

    // 8. Volumetric smoke, cryo vapor, sparks & wind streamlines
    updateAndDrawParticles(dt, st, padOffsetY, cryoRate, smokeRate, sparkRate, windRate, t);

    // 9. Foreground parallax clouds
    drawCloudLayer(1, spaceMix, climbT, t);

    // 10. Graceful loop crossfade at end of 20s cycle (19.25s -> 20.0s)
    if (t > 19.25) {
      const fade = smooth(19.25, 20.0, t);
      ctx.fillStyle = `rgba(242,245,254,${fade})`;
      ctx.fillRect(0, 0, W, H);
    } else if (t < 0.45 && paramT === null && !reducedMotion) {
      const fade = 1 - smooth(0, 0.45, t);
      ctx.fillStyle = `rgba(242,245,254,${fade})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    renderFrame(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
