/* ==========================================================
   MENU DO CELULAR
   Abre/fecha o painel em tela cheia (#mobile-menu) pelo botão
   hambúrguer (#menu-toggle). Fecha ao tocar num link, ao apertar
   Esc ou se a janela voltar ao tamanho de computador.
   O visual está em css/responsivo.css.
   ========================================================== */
(() => {
  'use strict';

  const btn = document.getElementById('menu-toggle');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;

  const isOpen = () => menu.classList.contains('is-open');

  function set(open) {
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    document.body.classList.toggle('is-locked', open); // trava a rolagem do fundo
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }

  btn.addEventListener('click', () => set(!isOpen()));

  // Toca num link: fecha (a rolagem até a seção acontece normalmente)
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false)));

  addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) { set(false); btn.focus(); }
  });

  matchMedia('(min-width: 768px)').addEventListener('change', e => {
    if (e.matches) set(false);
  });
})();