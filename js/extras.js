addEventListener('load', () => {                           // espera a página montar
  if (!matchMedia('(max-width: 767px)').matches) return;   // só age no celular
  document.querySelectorAll('.marquee__row').forEach(row => { // cada fileira de palavras
    row.innerHTML += row.innerHTML;                        // duplica para o carrossel não ter buraco
  });                                                      // fim das fileiras
});                                                        // fim do carregamento