/* ==========================================================
   LIGHTBOX COM YOUTUBE
   O antigo <video id="lightbox-video"> virou um <iframe> com o
   mesmo id. Este arquivo faz duas coisas para o resto do site
   continuar funcionando sem mudanças:

   1) Dá ao iframe os métodos play(), pause() e load() (vazios),
      já que o código antigo os chamava no <video> e num iframe
      eles não existem (daria erro).
   2) Ao fechar o lightbox (botão ×, fundo, tecla Esc ou atributo
      hidden), esvazia o iframe. Sem isso o vídeo do YouTube
      continuaria tocando som por trás.
   ========================================================== */
(() => {
  const box = document.getElementById('lightbox');
  const frame = document.getElementById('lightbox-video');
  if (!box || !frame) return;

  ['play', 'pause', 'load'].forEach(name => { frame[name] = () => {}; });

  const stop = () => {
    if (frame.getAttribute('src') !== 'about:blank') frame.setAttribute('src', 'about:blank');
  };

  new MutationObserver(() => { if (box.hasAttribute('hidden')) stop(); })
    .observe(box, { attributes: true, attributeFilter: ['hidden'] });

  box.querySelectorAll('[data-lightbox-close]').forEach(el => el.addEventListener('click', stop));
  addEventListener('keydown', e => { if (e.key === 'Escape') stop(); });
})();