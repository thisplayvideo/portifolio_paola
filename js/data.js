/* Vídeos hospedados no YouTube (nada de .mp4 dentro do projeto).
   `yt` é o código do vídeo: a parte depois de "youtu.be/", "watch?v=" ou "shorts/".
   As capas (assets/work/ID.jpg) continuam locais. */
window.PROJECTS = [
  { id:'h1', yt:'tBIC4OVMjiU', title:'Edição com música',          category:'Edição de vídeo',    year:'2026', duration:'01:59', orientation:'horizontal' },
  { id:'h2', yt:'AtQenH-XYa8', title:'Intro Eletrônica I',         category:'Intro e motion',     year:'2026', duration:'11:43', orientation:'horizontal' },
  { id:'h3', yt:'Ogu5_rfoCNg', title:'Intro Eletrônica II',        category:'Intro e motion',     year:'2025', duration:'20:25', orientation:'horizontal' },
  { id:'h4', yt:'_94xYezb1oU', title:'Edição meme debate divertida', category:'Edição humorística', year:'2025', duration:'02:42', orientation:'horizontal' },
  { id:'v1', yt:'SwFZlW1BwU4', title:'Edição com IA',              category:'Reel com IA',        year:'2026', duration:'00:25', orientation:'vertical'   },
  { id:'v2', yt:'lrIh2RgrGzM', title:'Edição divertida com IA',    category:'Reel com IA',        year:'2026', duration:'00:43', orientation:'vertical'   },
  { id:'v3', yt:'u72sZXIwdLo', title:'Festa junina na Helena',     category:'Reel de moda',       year:'2025', duration:'00:18', orientation:'vertical'   },
  { id:'v4', yt:'ixwbS1KaCEk', title:'Festa junina Helena',        category:'Reel de moda',       year:'2025', duration:'00:38', orientation:'vertical'   },
];

window.postPath = (id) => `assets/work/${id}.jpg`;

/* Link de incorporação do YouTube (usa o domínio "nocookie", que não
   instala cookies de rastreio até a pessoa dar play).
   Funciona igual para vídeos horizontais e Shorts. */
window.videoEmbed = (yt, autoplay = true) =>
  `https://www.youtube-nocookie.com/embed/${yt}?rel=0&modestbranding=1&playsinline=1${autoplay ? '&autoplay=1' : ''}`;

/* Atalho: recebe o id do projeto (ex.: 'h1') e devolve o link de incorporação */
window.videoPath = (id, autoplay = true) => {
  const p = window.PROJECTS.find(x => x.id === id);
  return p ? window.videoEmbed(p.yt, autoplay) : '';
};

