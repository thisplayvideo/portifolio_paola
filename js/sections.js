const WORDS = ['Montagem', 'Color grading', 'Motion', 'Sound design', 'Reels', 'Videoclipes', 'Documentário'];

window.initMarquee = function () {
  const left = document.getElementById('marquee-left');
  const right = document.getElementById('marquee-right');
  const section = document.getElementById('marquee');
  if (!left || !right || !section) return;

  const line = [...WORDS, ...WORDS, ...WORDS];
  const makeRow = (startIdx) => line.map((w, i) =>
    `<span class="${(i + startIdx) % 2 ? 'is-outline' : ''}">${w} <span class="arrow">▶</span></span>`
  ).join('');
  left.innerHTML = makeRow(0);
  right.innerHTML = makeRow(1);

  const update = () => {
    const r = section.getBoundingClientRect();
    const vh = window.innerHeight;
    // progress 0..1 while section crosses viewport
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    left.style.transform = `translateX(${-p * 40}%)`;
    right.style.transform = `translateX(${-40 + p * 40}%)`;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
};

window.initReel = function () {
  const section = document.getElementById('horizontal');
  const track = document.getElementById('reel-track');
  if (!section || !track) return;

  const update = () => {
    const r = section.getBoundingClientRect();
    const travel = Math.max(0, track.scrollWidth - window.innerWidth);
    const p = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
    track.style.transform = `translateX(${-p * travel}px)`;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
};

window.initWall = function () {
  const section = document.getElementById('vertical');
  const cols = section?.querySelectorAll('.wall__col');
  if (!section || !cols || !cols.length) return;
  const shifts = [90, -60, 120, -30];

  const update = () => {
    const r = section.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    cols.forEach((col, i) => {
      const shift = shifts[i % shifts.length];
      col.style.transform = `translateY(${shift * (0.5 - p) * 2}px)`;
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
};

window.initManifesto = function () {
  const root = document.getElementById('manifesto');
  if (!root) return;
  const text = 'Edição não é juntar cenas. É decidir o que o público sente em cada segundo. Eu cuido do ritmo, da cor e do som para que ninguém consiga parar de assistir.';
  const words = text.split(' ');
  root.innerHTML = words.map(w => `<span class="word">${w}</span>`).join('');
  const spans = root.querySelectorAll('.word');

  const update = () => {
    const r = root.getBoundingClientRect();
    const vh = window.innerHeight;
    // progress from when top enters 85% to when bottom exits 45%
    const start = vh * 0.85;
    const end = vh * 0.45 - r.height;
    const denom = start - end;
    const p = denom !== 0 ? Math.min(1, Math.max(0, (start - r.top) / denom)) : 0;
    spans.forEach((s, i) => {
      const wordP = Math.min(1, Math.max(0, (p * words.length) - i));
      s.style.opacity = String(0.15 + wordP * 0.85);
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
};

window.initAbout = function () {
  const list = document.getElementById('services');
  if (!list) return;
  const services = [
    { name: 'Montagem e ritmo',   detail: 'Do material bruto à história final.' },
    { name: 'Color grading',      detail: 'Cor com intenção, cena a cena.' },
    { name: 'Vídeos para redes sociais',  detail: 'Reels, Shorts e TikTok prontos para postar, com legenda e capa.' },
    { name: 'Áudio e trilha',       detail: 'Escolha de trilha, efeitos sonoros e ajuste do som para o vídeo ficar redondo.' },
  ];
  list.innerHTML = services.map((s, i) => `
    <li>
      <span class="about__num">0${i + 1}</span>
      <span class="about__name">${s.name}</span>
      <span class="about__detail">${s.detail}</span>
    </li>
  `).join('');

  const items = list.querySelectorAll('li');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  items.forEach((el) => io.observe(el));
};