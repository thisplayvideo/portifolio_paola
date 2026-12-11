/* --- CURSOR --- */
window.initCursor = function () {
  if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const el = document.getElementById('cursor');
  if (!el) return;
  let tx = -100, ty = -100, cx = -100, cy = -100;

  window.addEventListener('pointermove', (e) => {
    tx = e.clientX; ty = e.clientY;
    const target = e.target instanceof Element ? e.target.closest('[data-cursor]') : null;
    const kind = target?.getAttribute('data-cursor');
    el.dataset.mode = kind === 'play' ? 'play' : kind === 'link' ? 'link' : '';
  }, { passive: true });

  (function loop() {
    cx += (tx - cx) * 0.2;
    cy += (ty - cy) * 0.2;
    el.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();
};

/* --- TIMELINE --- */
window.initTimeline = function () {
  const fill = document.getElementById('timeline-fill');
  const playhead = document.getElementById('timeline-playhead');
  const label = document.getElementById('timeline-label');
  if (!fill || !playhead || !label) return;
  const TOTAL_FRAMES = 150 * 24;
  const pad = (n) => String(n).padStart(2, '0');

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    fill.style.transform = `scaleX(${p})`;
    playhead.style.left = `${p * 100}%`;
    const frames = Math.round(p * TOTAL_FRAMES);
    const f = frames % 24;
    const s = Math.floor(frames / 24) % 60;
    const m = Math.floor(frames / (24 * 60));
    label.textContent = `00:${pad(m)}:${pad(s)}:${pad(f)}`;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
};

/* --- HERO SCROLL --- */
window.initHeroScroll = function () {
  const hero = document.querySelector('.hero');
  const content = document.getElementById('hero-content');
  if (!hero || !content) return;
  const update = () => {
    const r = hero.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, -r.top / r.height));
    content.style.transform = `translateY(${progress * 45}%) scale(${1 + progress * 0.35})`;
    content.style.opacity = String(Math.max(0, 1 - progress / 0.8));
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
};

/* --- MAGNETIC BUTTONS --- */
window.initMagnetic = function () {
  document.querySelectorAll('.magnetic').forEach((el) => {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    const tick = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      el.style.transform = `translate(${cx}px, ${cy}px)`;
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) raf = requestAnimationFrame(tick);
      else raf = null;
    };
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) * 0.35;
      ty = (e.clientY - (r.top + r.height / 2)) * 0.35;
      if (!raf) raf = requestAnimationFrame(tick);
    });
    el.addEventListener('pointerleave', () => {
      tx = 0; ty = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    });
  });
};