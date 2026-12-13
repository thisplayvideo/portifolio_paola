window.initCards = function (projects) {
  const horizontal = projects.filter(p => p.orientation === 'horizontal');
  const vertical   = projects.filter(p => p.orientation === 'vertical');

  const track = document.getElementById('reel-track');
  const wallGrid = document.getElementById('wall-grid');

  const makeCard = (project, index, layout) => {
    const vertical = project.orientation === 'vertical';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `card card--${vertical ? '9x16' : '16x9'}`;
    if (layout === 'reel') btn.classList.add('card--reel');
    btn.dataset.cursor = 'play';
    btn.dataset.projectId = project.id;
    btn.setAttribute('aria-label', `Assistir ${project.title}`);
    btn.innerHTML = `
      <img class="card__poster" src="${window.postPath(project.id)}" alt="${project.category}: ${project.title}" loading="lazy">
      <video class="card__video" src="${window.videoPath(project.id)}" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>
      <span class="card__glare" aria-hidden="true"></span>
      <span class="card__shade" aria-hidden="true"></span>
      <span class="card__num"><span class="card__dot"></span>${String(index + 1).padStart(2, '0')} / ${project.duration}</span>
      <span class="card__ratio">${vertical ? '9:16' : '16:9'}</span>
      <span class="card__meta">
        <span class="card__cat">${project.category} · ${project.year}</span>
        <span class="card__title">${project.title}</span>
      </span>
    `;

    const video = btn.querySelector('.card__video');
    const glare = btn.querySelector('.card__glare');
    let raf = null;

    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = btn.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * 16;
      const ry = (px - 0.5) * 16;
      btn.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      glare.style.setProperty('--gx', `${px * 100}%`);
      glare.style.setProperty('--gy', `${py * 100}%`);
    };

    const start = () => {
      btn.classList.add('is-previewing');
      video.play().catch(() => {});
    };
    const stop = () => {
      btn.classList.remove('is-previewing');
      btn.style.transform = '';
      video.pause();
    };

    btn.addEventListener('pointermove', onMove);
    btn.addEventListener('pointerenter', start);
    btn.addEventListener('pointerleave', stop);
    btn.addEventListener('focus', start);
    btn.addEventListener('blur', stop);
    btn.addEventListener('click', () => window.openLightbox(project));

    return btn;
  };

  // Reel horizontal
  if (track) {
    horizontal.forEach((p, i) => track.appendChild(makeCard(p, i, 'reel')));
    const end = document.createElement('div');
    end.className = 'reel__end';
    end.innerHTML = `Reels, Shorts <em>e TikTok</em> ↓`;
    track.appendChild(end);
  }

  // Wall vertical: 4 colunas com parallax
  if (wallGrid) {
    vertical.forEach((p, i) => {
      const col = document.createElement('div');
      col.className = 'wall__col';
      col.appendChild(makeCard(p, i));
      wallGrid.appendChild(col);
    });
  }
};

/* --- LIGHTBOX --- */
window.openLightbox = function (project) {
  const lb = document.getElementById('lightbox');
  const content = lb?.querySelector('.lightbox__content');
  const video = document.getElementById('lightbox-video');
  const title = document.getElementById('lightbox-title');
  const subtitle = document.getElementById('lightbox-subtitle');
  if (!lb || !video) return;

  const vertical = project.orientation === 'vertical';
  content.classList.toggle('is-vertical', vertical);
  video.src = window.videoPath(project.id);
  video.poster = window.postPath(project.id);
  title.textContent = project.title;
  subtitle.textContent = `${project.category} · ${project.year}`;

  lb.hidden = false;
  document.body.classList.add('is-locked');
  video.play().catch(() => {});
  video.focus?.();
};

window.initLightbox = function () {
  const lb = document.getElementById('lightbox');
  const video = document.getElementById('lightbox-video');
  if (!lb || !video) return;

  const close = () => {
    lb.hidden = true;
    document.body.classList.remove('is-locked');
    video.pause();
    video.removeAttribute('src');
  };

  lb.querySelectorAll('[data-lightbox-close]').forEach((el) => el.addEventListener('click', close));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lb.hidden) close();
  });
};