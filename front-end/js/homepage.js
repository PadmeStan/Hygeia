

/*ESSA PARTE CUIDA DO CARROSEL SLIDER DA SEÇÃO "CAMPANHAS"*/

const secaoCampanhas = document.querySelector('.campanhas-secao');

if (secaoCampanhas) {
  // Repare no "secaoCampanhas." em vez de "document."
  const sliderCamp = secaoCampanhas.querySelector('.carrosel-slider');
  const cardsCamp = secaoCampanhas.querySelectorAll('.card');
  const marcadoresCamp = secaoCampanhas.querySelectorAll('.marcador');
  const botaoLeftCamp = secaoCampanhas.querySelector('.left');
  const botaoRightCamp = secaoCampanhas.querySelector('.right');
  
  let indexAtualCamp = 0;
  let autoplayCamp;

  function atualizarMarcadoresCamp(){
    marcadoresCamp.forEach((marcador)=>{
      marcador.classList.remove('ativo');
    });
    if(marcadoresCamp[indexAtualCamp]) marcadoresCamp[indexAtualCamp].classList.add('ativo');
  }

  function moverCarrosselCamp(){
    const larguraCard = cardsCamp[0].offsetWidth + 21;
    sliderCamp.scrollTo({
      left: larguraCard * indexAtualCamp,
      behavior: 'smooth'
    });
    
    /*aqui o cidigo mexe com os items do .card*/
    cardsCamp.forEach((card)=>{
      card.classList.remove('ativo');
    });
    if(cardsCamp[indexAtualCamp]) cardsCamp[indexAtualCamp].classList.add('ativo');

    atualizarMarcadoresCamp();
  }

  function iniciarAutoplayCamp(){
    autoplayCamp = setInterval(()=>{
      if(indexAtualCamp < cardsCamp.length - 1){
        indexAtualCamp++;
      }else{
        indexAtualCamp = 0;
      }
      moverCarrosselCamp();
    }, 4000);
  }

  function resetarAutoplayCamp(){
    clearInterval(autoplayCamp);
    iniciarAutoplayCamp();
  }

  botaoRightCamp.addEventListener('click', ()=>{
    if(indexAtualCamp < cardsCamp.length - 1){
      indexAtualCamp++;
    }else{
      indexAtualCamp = 0;
    }
    moverCarrosselCamp();
    resetarAutoplayCamp();
  });

  botaoLeftCamp.addEventListener('click', ()=>{
    if(indexAtualCamp > 0){
      indexAtualCamp--;
    }else{
      indexAtualCamp = cardsCamp.length - 1;
    }
    moverCarrosselCamp();
    resetarAutoplayCamp();
  });

  marcadoresCamp.forEach((marcador, index)=>{
    marcador.addEventListener('click', ()=>{
      indexAtualCamp = index;
      moverCarrosselCamp();
      resetarAutoplayCamp();
    });
  });

  sliderCamp.addEventListener('mouseenter', ()=>{
    clearInterval(autoplayCamp);
  });

  sliderCamp.addEventListener('mouseleave', ()=>{
    iniciarAutoplayCamp();
  });

  /*impede que os cars deslizem quando diminuir a tela*/
  window.addEventListener('resize', () => {
    moverCarrosselCamp();
  });

  atualizarMarcadoresCamp();
  iniciarAutoplayCamp();
}




/* ESSA PARTE CUIDA DO CARROSEL SLIDER DA SEÇÃO "CONSULTAS" */

/*const slider = document.querySelector('.carrosel-slider-cons');
const cards = document.querySelectorAll('.card-cons');
const marcadores = document.querySelectorAll('.marcador-cons');
const botaoLeft = document.querySelector('.left-cons');
const botaoRight = document.querySelector('.right-cons');

let indexAtual = 0;
let autoplay;

// Atualiza as bolinhas/marcadores indicadores
function atualizarMarcadores() {
  marcadores.forEach((marcador) => {
    marcador.classList.remove('ativo');
  });
  marcadores[indexAtual].classList.add('ativo');
}

// Move o carrossel para o card correto
function moverCarrossel() {
  const larguraCard = cards[0].offsetWidth + 21;
  slider.scrollTo({
    left: larguraCard * indexAtual,
    behavior: 'smooth'
  });
  atualizarMarcadores();
}

// Inicia o temporizador de 4 segundos
function iniciarAutoplay() {
  autoplay = setInterval(() => {
    if (indexAtual < cards.length - 1) {
      indexAtual++;
    } else {
      indexAtual = 0;
    }
    moverCarrossel();
  }, 4000);
}

// Reseta o temporizador para evitar pulos erráticos ao clicar nos botões
function resetarAutoplay() {
  clearInterval(autoplay);
  iniciarAutoplay();
}

// --- EVENTOS DE CLIQUE --- 

botaoRight.addEventListener('click', () => {
  if (indexAtual < cards.length - 1) {
    indexAtual++;
  } else {
    indexAtual = 0;
  }
  moverCarrossel();
  resetarAutoplay();
});

botaoLeft.addEventListener('click', () => {
  if (indexAtual > 0) {
    indexAtual--;
  } else {
    indexAtual = cards.length - 1;
  }
  moverCarrossel();
  resetarAutoplay();
});

marcadores.forEach((marcador, index) => {
  marcador.addEventListener('click', () => {
    indexAtual = index;
    moverCarrossel();
    resetarAutoplay();
  });
});

// --- EVENTOS DO MOUSE E REDIMENSIONAMENTO --- 

// Pausa o autoplay quando o mouse entra
slider.addEventListener('mouseenter', () => {
  clearInterval(autoplay);
});

// Retoma o autoplay quando o mouse sai
slider.addEventListener('mouseleave', () => {
  iniciarAutoplay();
});

// Impede que os cards fiquem desalinhados ao diminuir/aumentar a tela
window.addEventListener('resize', () => {
  moverCarrossel();
});

// --- INICIALIZAÇÃO ---
atualizarMarcadores();
iniciarAutoplay();*/


/* ESSA PARTE CUIDA DO CARROSSEL SLIDER DA SEÇÃO "CONSULTAS" */

const slider = document.querySelector('.carrosel-slider-cons');
const cards = document.querySelectorAll('.card-cons');
const marcadores = document.querySelectorAll('.marcador-cons');
const botaoLeft = document.querySelector('.left-cons');
const botaoRight = document.querySelector('.right-cons');

let indexAtual = 0;
let autoplay;

// Atualiza as bolinhas/marcadores indicadores
function atualizarMarcadores() {
  marcadores.forEach((marcador) => {
    marcador.classList.remove('ativo');
  });

  marcadores[indexAtual]?.classList.add('ativo');
}

// Move o carrossel para o card correto
function moverCarrossel() {
  const cardAtual = cards[indexAtual];

  const larguraSlider = slider.clientWidth;
  const larguraCard = cardAtual.offsetWidth;

  const posicaoCard =
    cardAtual.getBoundingClientRect().left -
    slider.getBoundingClientRect().left +
    slider.scrollLeft;

  const deslocamento =
    posicaoCard - (larguraSlider - larguraCard) / 2;

  const limiteMaximo =
    slider.scrollWidth - slider.clientWidth;

  const posicaoFinal = Math.max(
    0,
    Math.min(deslocamento, limiteMaximo)
  );

  slider.scrollTo({
    left: posicaoFinal,
    behavior: 'smooth'
  });

  atualizarMarcadores();
}

// Inicia o temporizador de 4 segundos
function iniciarAutoplay() {
  clearInterval(autoplay);

  autoplay = setInterval(() => {
    if (indexAtual < cards.length - 1) {
      indexAtual++;
    } else {
      indexAtual = 0;
    }

    moverCarrossel();
  }, 4000);
}

// Reseta o temporizador
function resetarAutoplay() {
  clearInterval(autoplay);
  iniciarAutoplay();
}

/* --- EVENTOS DE CLIQUE --- */

botaoRight.addEventListener('click', () => {
  if (indexAtual < cards.length - 1) {
    indexAtual++;
  } else {
    indexAtual = 0;
  }

  moverCarrossel();
  resetarAutoplay();
});

botaoLeft.addEventListener('click', () => {
  if (indexAtual > 0) {
    indexAtual--;
  } else {
    indexAtual = cards.length - 1;
  }

  moverCarrossel();
  resetarAutoplay();
});

marcadores.forEach((marcador, index) => {
  marcador.addEventListener('click', () => {
    indexAtual = index;

    moverCarrossel();
    resetarAutoplay();
  });
});

/* --- EVENTOS DO MOUSE E REDIMENSIONAMENTO --- */

// Pausa o autoplay quando o mouse entra
slider.addEventListener('mouseenter', () => {
  clearInterval(autoplay);
});

// Retoma o autoplay quando o mouse sai
slider.addEventListener('mouseleave', () => {
  iniciarAutoplay();
});

// Reposiciona os cards ao redimensionar a tela
window.addEventListener('resize', () => {
  moverCarrossel();
});

/* --- INICIALIZAÇÃO --- */

moverCarrossel();
iniciarAutoplay();








/* ESSA PARTE CUIDA DOS CARDS, GARANTINDO QUE UM ABRE E OUTRO FECHE*/

  const cardsDuvidas = document.querySelectorAll(".duvida-card");

cardsDuvidas.forEach(card => {
    
    card.addEventListener("click", () => {

  /*const button = card.querySelector(".arrow-button");

  button.addEventListener("click", () => {
*/

    const cardJaAtivo = card.classList.contains("ativo");

    /* FECHA TODOS */
    cardsDuvidas.forEach(item => {
      item.classList.remove("ativo");
    });

    /* ABRE SOMENTE O CLICADO */
    if(!cardJaAtivo){
      card.classList.add("ativo");
    }

  });

});
  
  function ajustarTitulosMobile() {

  const titulos = document.querySelectorAll(".pergunta-title");

  titulos.forEach(titulo => {

    if(window.innerWidth <= 700){

      titulo.innerHTML = titulo.innerHTML.replace(/<br\s*\/?>/gi, " ");

    }

  });

}

ajustarTitulosMobile();
  
  /*highlight desativada*/
  
  const isTouchDevice =
  'ontouchstart' in window ||
  navigator.maxTouchPoints > 0;

if (isTouchDevice) {

  const style = document.createElement("style");

  style.innerHTML = `
    .arrow-button{
      -webkit-tap-highlight-color: transparent;
      outline: none !important;
      -webkit-focus-ring-color: transparent !important;
      touch-action: manipulation;
    }
  `;

  document.head.appendChild(style);

}
  

console.log(cards.length);