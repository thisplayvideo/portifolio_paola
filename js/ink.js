/* ==========================================================
   TINTA NAS LETRAS DO "PAOLA"
   Quando o cursor (ou o dedo) passa pelas letras, elas ficam
   "molhadas de tinta": o rastro vira manchas coloridas que se
   espalham um pouco, escorrem devagar e depois secam, voltando
   ao branco.

   COMO FUNCIONA
   Cada letra tem o fundo pintado com vários círculos coloridos
   (radial-gradient), um por "gota" de tinta. O CSS recorta esse
   fundo no formato da letra (background-clip: text), então a
   cor só aparece dentro dela. Nada de canvas nem biblioteca.

   AJUSTES (logo abaixo): vida da gota, tamanho, cores.
   Movimento reduzido: o efeito fica desligado.
   ========================================================== */
(() => {
  'use strict';

  const wrap = document.querySelector('.hero__letters');
  if (!wrap) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* ---------- Ajustes rápidos ---------- */
  const LIFE    = 2400;  // ms até a tinta secar por completo
  const GROW    = 350;   // ms que a gota leva para se espalhar
  const STEP    = 9;     // px entre uma gota e outra no rastro (menor = traço mais contínuo)
  const MAX     = 46;    // limite de gotas na tela
  const DRIP    = 14;    // px que a tinta escorre para baixo durante a vida
  const SIZE    = 0.16;  // raio da gota em relação à altura da letra
  const PALETTE = ['--vivid-aqua', '--vivid-blue', '--primary-glow', '--primary']; // variáveis do CSS

  const letters = [...wrap.querySelectorAll('.hero__letter')];
  if (!letters.length) return;

  // Camada de base de cada letra (branca, ou o degradê da letra "O")
  const base = new Map();
  letters.forEach(el => {
    const bg = getComputedStyle(el).backgroundImage;
    base.set(el, bg && bg !== 'none' ? bg : 'linear-gradient(var(--foreground), var(--foreground))');
    el.style.backgroundImage = base.get(el);
  });
  wrap.classList.add('ink-ready');

  /* ---------- Gotas ---------- */
  let drops = [];        // { el, x, y, r, c, t0 }  (x, y relativos à letra)
  const painted = new Set(); // letras que estão com tinta agora
  let running = false;

  function spawn(el, x, y, r, c, now) {
    if (drops.length >= MAX) drops.shift();
    drops.push({ el, x, y, r: r * (0.8 + Math.random() * 0.45), c, t0: now });
  }

  function frame(now) {
    drops = drops.filter(d => now - d.t0 < LIFE);

    // Agrupa as gotas por letra
    const byLetter = new Map();
    for (const d of drops) {
      if (!byLetter.has(d.el)) byLetter.set(d.el, []);
      byLetter.get(d.el).push(d);
    }

    // Letras que perderam toda a tinta voltam ao estado original
    for (const el of [...painted]) {
      if (!byLetter.has(el)) {
        el.style.backgroundImage = base.get(el);
        painted.delete(el);
      }
    }

    for (const [el, list] of byLetter) {
      const layers = [];
      // Gota mais nova por cima (primeira camada = topo)
      for (let i = list.length - 1; i >= 0; i--) {
        const d = list[i];
        const age = now - d.t0;
        const k = age / LIFE;

        // espalha rápido no começo e depois cresce devagar
        const g = Math.min(1, age / GROW);
        const spread = 0.55 + 0.45 * (1 - Math.pow(1 - g, 3));
        const r = d.r * spread * (1 + k * 0.12);

        // opaca até perto da metade da vida; depois seca (some)
        const a = k < 0.45 ? 1 : Math.pow(1 - (k - 0.45) / 0.55, 2);
        const y = d.y + (age / LIFE) * DRIP; // escorre

        const col = `color-mix(in oklab, var(${d.c}) ${Math.round(a * 100)}%, transparent)`;
        layers.push(`radial-gradient(circle ${r.toFixed(1)}px at ${d.x.toFixed(1)}px ${y.toFixed(1)}px, ${col} 0, ${col} 62%, transparent 100%)`);
      }
      layers.push(base.get(el));
      el.style.backgroundImage = layers.join(',');
      painted.add(el);
    }

    if (drops.length) requestAnimationFrame(frame);
    else running = false;
  }

  function start() {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  }

  /* ---------- Ponteiro ---------- */
  let last = null;
  let travelled = 0;   // distância percorrida: define a cor (muda a cada ~80px)

  function paintAt(x, y, rects, now, scale = 1) {
    const c = PALETTE[Math.floor(travelled / 80) % PALETTE.length];
    for (const { el, r } of rects) {
      const R = Math.max(22, r.height * SIZE) * scale;
      // só gera gota se o ponto está na letra (com a folga do raio)
      if (x > r.left - R && x < r.right + R && y > r.top - R && y < r.bottom + R) {
        spawn(el, x - r.left, y - r.top, R, c, now);
      }
    }
  }

  function onMove(e) {
    const x = e.clientX, y = e.clientY;
    if (!last) { last = { x, y }; return; }

    const rects = letters.map(el => ({ el, r: el.getBoundingClientRect() }));
    const hero = wrap.getBoundingClientRect();
    // longe do título: só atualiza a posição (não gasta processamento)
    if (y < hero.top - 120 || y > hero.bottom + 120) { last = { x, y }; return; }

    const dx = x - last.x, dy = y - last.y;
    const dist = Math.hypot(dx, dy);
    const n = Math.max(1, Math.round(dist / STEP));
    const now = performance.now();

    for (let i = 1; i <= n; i++) {
      travelled += dist / n;
      paintAt(last.x + (dx * i) / n, last.y + (dy * i) / n, rects, now);
    }
    last = { x, y };
    if (drops.length) start();
  }

  addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { last = null; });

  // Clique/toque: respingo maior (também funciona no celular)
  addEventListener('pointerdown', e => {
    const rects = letters.map(el => ({ el, r: el.getBoundingClientRect() }));
    const now = performance.now();
    travelled += 80;
    for (let i = 0; i < 4; i++) {
      paintAt(e.clientX + (Math.random() - 0.5) * 40, e.clientY + (Math.random() - 0.5) * 40, rects, now, 1.5);
    }
    if (drops.length) start();
    last = { x: e.clientX, y: e.clientY };
  }, { passive: true });
})();