(function () {
  const projects = window.PROJECTS || [];

  window.initCards(projects);
  window.initLightbox();
  window.initCursor();
  window.initTimeline();
  window.initHeroScroll();
  window.initMagnetic();
  window.initMarquee();
  window.initReel();
  window.initWall();
  window.initManifesto();
  window.initAbout();
  window.initScene(projects);
})();