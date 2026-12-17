/* =========================================
   ELEMENTOS
========================================= */

const input =
  document.getElementById('ubsInput');

const suggestions =
  document.querySelector('.search-suggestions');

const button =
  document.getElementById('searchButton');

const popover =
  document.getElementById('ubsPopover');

const popoverContent =
  document.querySelector('.popover-content');

const closePopover =
  document.getElementById('closePopover');


/* =========================================
   CONTROLE DA ROLAGEM DA PÁGINA
========================================= */

/*function bloquearRolagemPagina(){

  document.documentElement.style.overflow =
    'hidden';

  document.body.style.overflow =
    'hidden';

}


function liberarRolagemPagina(){

  document.documentElement.style.overflow =
    '';

  document.body.style.overflow =
    '';

}*/

/*let posicaoScroll = 0;

function bloquearRolagemPagina(){

  posicaoScroll =
    window.scrollY;

  document.body.style.position =
    'fixed';

  document.body.style.top =
    `-${posicaoScroll}px`;

  document.body.style.left =
    '0';

  document.body.style.right =
    '0';

  document.body.style.width =
    '100%';

}


function liberarRolagemPagina(){

  document.body.style.position =
    '';

  document.body.style.top =
    '';

  document.body.style.left =
    '';

  document.body.style.right =
    '';

  document.body.style.width =
    '';

  window.scrollTo(
    0,
    posicaoScroll
  );

}*/


let scrollBloqueado = false;

function bloquearRolagemPagina(){

  if(scrollBloqueado){
    return;
  }

  scrollBloqueado = true;

  document.documentElement.style.overflow =
    'hidden';

  document.body.style.overflow =
    'hidden';

}


function liberarRolagemPagina(){

  scrollBloqueado = false;

  document.documentElement.style.overflow =
    '';

  document.body.style.overflow =
    '';

}


/* =========================================
   BOTÃO
========================================= */

atualizarBotao();

function atualizarBotao(){

  button.disabled =
    input.value.trim() === '';

}


/* =========================================
   CRIAR ESTRUTURA DA LISTA
========================================= */

function criarEstruturaSugestoes(){

  suggestions.innerHTML = `

    <div class="search-suggestions-content"></div>

    <div class="custom-scrollbar">

      <div class="custom-scrollbar-thumb"></div>

    </div>

  `;

}


/* =========================================
   BARRA PERSONALIZADA
========================================= */

function configurarScrollbar(elemento){

  const content =
    elemento.querySelector(
      '.search-suggestions-content'
    );

  const scrollbar =
    elemento.querySelector(
      '.custom-scrollbar'
    );

  const thumb =
    elemento.querySelector(
      '.custom-scrollbar-thumb'
    );

  if(
    !content ||
    !scrollbar ||
    !thumb
  ){

    return;

  }


  let scrollTop = 0;

  let inicioY = 0;

  let inicioScroll = 0;


  /* -----------------------------------------
     ATUALIZAR
  ----------------------------------------- */

  function atualizar(){

    const alturaVisivel =
      elemento.clientHeight;

    const alturaConteudo =
      content.scrollHeight;

    const alturaBarra =
      scrollbar.clientHeight;


    if(
      alturaConteudo <= alturaVisivel
    ){

      scrollbar.style.display =
        'none';

      content.style.transform =
        'translateY(0px)';

      return;

    }


    scrollbar.style.display =
      'block';


    const alturaThumb =
      thumb.offsetHeight;

    const distanciaThumb =
      alturaBarra -
      alturaThumb;

    const distanciaConteudo =
      alturaConteudo -
      alturaVisivel;


    let porcentagem = 0;


    if(
      distanciaConteudo > 0
    ){

      porcentagem =
        scrollTop /
        distanciaConteudo;

    }


    thumb.style.transform =
      `translateY(${
        distanciaThumb *
        porcentagem
      }px)`;


    content.style.transform =
      `translateY(-${scrollTop}px)`;

  }


  /* -----------------------------------------
     ROLAGEM COM MOUSE
  ----------------------------------------- */

  elemento.addEventListener(
    'wheel',
    function(e){

      const alturaVisivel =
        elemento.clientHeight;

      const alturaConteudo =
        content.scrollHeight;


      if(
        alturaConteudo <= alturaVisivel
      ){

        return;

      }


      e.preventDefault();


      scrollTop +=
        e.deltaY;


      const limite =
        alturaConteudo -
        alturaVisivel;


      scrollTop =
        Math.max(
          0,
          Math.min(
            scrollTop,
            limite
          )
        );


      atualizar();

    },
    {
      passive: false
    }
  );


  /* -----------------------------------------
     ARRASTAR THUMB
  ----------------------------------------- */

  thumb.addEventListener(
    'pointerdown',
    function(e){

      e.preventDefault();


      inicioY =
        e.clientY;


      inicioScroll =
        scrollTop;


      thumb.setPointerCapture(
        e.pointerId
      );

    }
  );


  thumb.addEventListener(
    'pointermove',
    function(e){

      if(
        !thumb.hasPointerCapture(
          e.pointerId
        )
      ){

        return;

      }


      const alturaVisivel =
        elemento.clientHeight;

      const alturaConteudo =
        content.scrollHeight;

      const alturaBarra =
        scrollbar.clientHeight;

      const alturaThumb =
        thumb.offsetHeight;


      const distanciaThumb =
        alturaBarra -
        alturaThumb;


      if(
        distanciaThumb <= 0
      ){

        return;

      }


      const movimento =
        e.clientY -
        inicioY;


      const proporcao =
        (
          alturaConteudo -
          alturaVisivel
        ) /
        distanciaThumb;


      scrollTop =
        inicioScroll +
        movimento *
        proporcao;


      const limite =
        alturaConteudo -
        alturaVisivel;


      scrollTop =
        Math.max(
          0,
          Math.min(
            scrollTop,
            limite
          )
        );


      atualizar();

    }
  );


  thumb.addEventListener(
    'pointerup',
    function(e){

      if(
        thumb.hasPointerCapture(
          e.pointerId
        )
      ){

        thumb.releasePointerCapture(
          e.pointerId
        );

      }

    }
  );


  /* -----------------------------------------
     TOUCH / CELULAR
  ----------------------------------------- */

  let toqueInicialY = 0;

  let scrollInicial = 0;


  elemento.addEventListener(
    'touchstart',
    function(e){

      if(
        e.target.closest(
          '.custom-scrollbar-thumb'
        )
      ){

        return;

      }


      toqueInicialY =
        e.touches[0].clientY;


      scrollInicial =
        scrollTop;

    },
    {
      passive: true
    }
  );


  elemento.addEventListener(
    'touchmove',
    function(e){

      if(
        e.target.closest(
          '.custom-scrollbar-thumb'
        )
      ){

        return;

      }


      const atualY =
        e.touches[0].clientY;


      const movimento =
        toqueInicialY -
        atualY;


      scrollTop =
        scrollInicial +
        movimento;


      const limite =
        content.scrollHeight -
        elemento.clientHeight;


      scrollTop =
        Math.max(
          0,
          Math.min(
            scrollTop,
            limite
          )
        );


      atualizar();


      e.preventDefault();

    },
    {
      passive: false
    }
  );


  /* -----------------------------------------
     REDIMENSIONAMENTO
  ----------------------------------------- */

  window.addEventListener(
    'resize',
    atualizar
  );


  /* -----------------------------------------
     PRIMEIRA ATUALIZAÇÃO
  ----------------------------------------- */

  atualizar();

}


/* =========================================
   AUTOCOMPLETE
========================================= */

input.addEventListener(
  'input',
  function(){

    atualizarBotao();


    const value =
      input.value
        .trim()
        .toLowerCase();


    suggestions.innerHTML =
      '';


    /* -----------------------------------------
       CAMPO VAZIO
    ----------------------------------------- */

    if(
      value === ''
    ){

      suggestions.style.display =
        'none';

      return;

    }


    /* -----------------------------------------
       FILTRAR
    ----------------------------------------- */

    const filtered =
      ubsList.filter(

        ubs => {

          const nome =
            ubs.nome.toLowerCase();


          const nomeSemUBS =
            nome.replace(
              /^ubs\s+/,
              ''
            );


          const pesquisaSemUBS =
            value.replace(
              /^ubs\s+/,
              ''
            );


          return (

            nome.includes(
              value
            )

            ||

            nomeSemUBS.includes(
              pesquisaSemUBS
            )

          );

        }

      );


    /* -----------------------------------------
       NENHUMA SUGESTÃO
    ----------------------------------------- */

    if(
      filtered.length === 0
    ){

      suggestions.style.display =
        'none';

      return;

    }


    /* -----------------------------------------
       CRIAR ESTRUTURA
    ----------------------------------------- */

    criarEstruturaSugestoes();


    const content =
      suggestions.querySelector(
        '.search-suggestions-content'
      );


    /* -----------------------------------------
       CRIAR RESULTADOS
    ----------------------------------------- */

    filtered.forEach(
      function(ubs){

        const item =
          document.createElement(
            'div'
          );


        item.classList.add(
          'suggestion-item'
        );


        /* Destaca pesquisa */

        const regex =
          new RegExp(
            value.replace(
              /[.*+?^${}()|[\]\\]/g,
              '\\$&'
            ),
            'gi'
          );


        item.innerHTML =
          ubs.nome.replace(

            regex,

            function(match){

              return `<span class="highlight">${match}</span>`;

            }

          );


        /* -----------------------------------------
           CLIQUE
        ----------------------------------------- */

        item.addEventListener(
          'click',
          function(){

            input.value =
              ubs.nome;


            suggestions.style.display =
              'none';


            atualizarBotao();


            verificarUBS();

          }
        );


        content.appendChild(
          item
        );

      }
    );


    /* -----------------------------------------
       MOSTRAR
    ----------------------------------------- */

    suggestions.style.display =
      'block';


    /* -----------------------------------------
       CONFIGURAR BARRA
    ----------------------------------------- */

    configurarScrollbar(
      suggestions
    );

  }
);


/* =========================================
   LUPA
========================================= */

button.addEventListener(
  'click',
  function(){

    if(
      input.value.trim() === ''
    ){

      return;

    }


    suggestions.style.display =
      'none';


    verificarUBS();

  }
);


/* =========================================
   ENTER
========================================= */

input.addEventListener(
  'keydown',
  function(e){

    if(
      e.key === 'Enter'
    ){

      if(
        input.value.trim() === ''
      ){

        return;

      }


      suggestions.style.display =
        'none';


      verificarUBS();

    }

  }
);


/* =========================================
   FECHAR SUGESTÕES
========================================= */

document.addEventListener(
  'click',
  function(e){

    if(
      !e.target.closest(
        '.seach-ubs'
      )
    ){

      suggestions.style.display =
        'none';

    }

  }
);


/* =========================================
   FECHAR POPOVER
========================================= */

function fecharPopover(){

  if(
    popover.matches(
      ':popover-open'
    )
  ){

    popover.hidePopover();


    liberarRolagemPagina();


    input.value =
      '';


    suggestions.style.display =
      'none';


    atualizarBotao();

  }

}


/* =========================================
   X
========================================= */

if(
  closePopover
){

  closePopover.addEventListener(
    'click',
    fecharPopover
  );

}


/* =========================================
   ESC
========================================= */

document.addEventListener(
  'keydown',
  function(e){

    if(
      e.key === 'Escape'
    ){

      fecharPopover();

    }

  }
);


/* =========================================
   CARD UBS
========================================= */

function abrirPopoverUBS(ubs){

  /*window.scrollTo(0, 0);*/


  popoverContent.innerHTML = `

    <div class="popover-header">

      <h2>
        ${ubs.nome}
      </h2>

    </div>


    <div class="popover-body">

      <div class="ubs-image">

        <img
          src="${ubs.imagem}"
          alt="${ubs.nome}"
        >

        <span class="shadow">
        </span>


        <button class="fullscreen-btn">

          <img src="IMG/buttons/HYGEIA-fullscreen.png">

        </button>

      </div>


      <div class="ubs-info">

        <div class="info-item">

          <h3>
            ENDEREÇO:
          </h3>


          <div class="address-row">

            <p>
              ${ubs.endereco}
            </p>

          </div>

        </div>


        <div class="info-item">

          <h3>
            HORÁRIO DE FUNCIONAMENTO:
          </h3>


          <p>
            ${ubs.horario}
          </p>

        </div>


        <div class="info-item">

          <h3>
            ESPECIALIDADES:
          </h3>


          <ul>

            ${
              ubs.especialidades

              ?

              ubs.especialidades
                .map(
                  especialidade => `
                    <li>
                      ${especialidade}
                    </li>
                  `
                )
                .join('')

              :

              '<li>Não informado</li>'
            }

          </ul>

        </div>

      </div>

    </div>


    <div class="popover-footer">

      <button class="map-btn" type="button" onclick="window.open('${ubs.mapa}','_blank')">

        VER NO MAPA

        <span>

          <img src="IMG/buttons/HYGEIA-seta-ponta.png">

        </span>

      </button>

    </div>

  `;


  /* -----------------------------------------
     FULLSCREEN
  ----------------------------------------- */

  const botao =
    popoverContent.querySelector(
      '.fullscreen-btn'
    );


  const imagem =
    popoverContent.querySelector(
      '.ubs-image img'
    );


  botao.addEventListener(
    'click',
    function(){

      const viewer =
        document.createElement(
          'dialog'
        );


      viewer.className =
        'image-viewer-dialog';


      viewer.innerHTML = `

        <div class="viewer-content">

          <button
            class="viewer-close">

            &times;

          </button>


          <img
            class="viewer-image"
            src="${imagem.src}"
            alt="${imagem.alt}"
          >

        </div>

      `;


      document.body.appendChild(
        viewer
      );


      viewer.showModal();


      const fechar =
        function(){

          viewer.close();

        };


      viewer
        .querySelector(
          '.viewer-close'
        )
        .addEventListener(
          'click',
          fechar
        );


      viewer.addEventListener(
        'click',
        function(e){

          const rect =
            viewer.getBoundingClientRect();


          const dentro =

            e.clientX >= rect.left &&

            e.clientX <= rect.right &&

            e.clientY >= rect.top &&

            e.clientY <= rect.bottom;


          if(
            !dentro
          ){

            fechar();

          }

        }
      );


      viewer.addEventListener(
        'close',
        function(){

          viewer.remove();

        }
      );

    }
  );


  /* -----------------------------------------
     ABRIR POPOVER
  ----------------------------------------- */

  popover.showPopover();

  animarEntradaPopover();

bloquearRolagemPagina();

}


/* =========================================
   ESCOLHER UBS
========================================= */

function abrirEscolhaUBS(
  resultados
){

  popoverContent.innerHTML = `

    <div class="popover-header">

      <h2>

        MAIS DE UMA UBS
        ENCONTRADA

      </h2>

    </div>


    <p class="choose-text">

      Escolha a unidade desejada.

    </p>


    <div class="multiple-ubs-list">

      ${resultados.map(

        (ubs,index)=>`

          <button
            class="multiple-ubs-btn"
            data-index="${index}">

            ${ubs.nome}

          </button>

        `

      ).join('')}

    </div>

  `;


  /* -----------------------------------------
     ABRIR POPOVER
  ----------------------------------------- */

  popover.showPopover();

  animarEntradaPopover();

bloquearRolagemPagina();


  /* -----------------------------------------
     BOTÕES
  ----------------------------------------- */

  document
    .querySelectorAll(
      '.multiple-ubs-btn'
    )
    .forEach(

      function(btn){

        btn.addEventListener(
          'click',
          function(){

            const index =
              btn.dataset.index;


            abrirPopoverUBS(
              resultados[index]
            );

          }
        );

      }

    );

}

/*ANIMAR POPOVER*/

function animarEntradaPopover(){

  popover.animate(
    [
      {
        opacity: 0,
        transform:
          'translate(-50%, -50%) scale(.90)'
      },

      {
        opacity: 1,
        transform:
          'translate(-50%, -50%) scale(1)'
      }
    ],
    {
      duration: 280,
      easing: 'ease',
      fill: 'both'
    }
  );

}


/* =========================================
   ERRO
========================================= */

function abrirErro(){

  popoverContent.innerHTML = `

    <div class="popover-header">

      <h2>
        UBS NÃO ENCONTRADA
      </h2>

    </div>


    <div class="ubs-info02">

      <div class="info-item">

        <h3>

          Não encontramos uma unidade correspondente<br>
          à sua busca, verifique se:

        </h3>


        <ul class="informacao">

          <li>
            1. você está digitando o nome da UBS corretamente.
          </li>

          <li>
            2. Tente buscar pelo nome do município ou por parte do nome da UBS.
          </li>

          <li>
            3. Entre em contato com a UBS para saber se eles usam nosso sistema.
          </li>

          <li>
            4. Caso não ache, verifique nossa lista de UBS clicando no botão abaixo.
          </li>

        </ul>

      </div>

    </div>


    <div class="popover-footer">

      <button
        class="map-btn"
        type="button">

        VER LISTA

        <span>

          <img
            src="IMG/HYGEIA-seta-ponta.png">

        </span>

      </button>

    </div>

  `;


  /* -----------------------------------------
     ABRIR POPOVER
  ----------------------------------------- */

  popover.showPopover();

animarEntradaPopover();
  
bloquearRolagemPagina();

}


/* =========================================
   BUSCA
========================================= */

function verificarUBS(){

  const pesquisa =

    input.value
      .trim()
      .toLowerCase()
      .replace(
        /^ubs\s+/,
        ''
      )
      .trim();


  const resultados =

    ubsList.filter(

      ubs =>

        ubs.nome
          .toLowerCase()
          .replace(
            /^ubs\s+/,
            ''
          )
          .includes(
            pesquisa
          )

    );


  if(
    resultados.length === 0
  ){

    abrirErro();

    return;

  }


  if(
    resultados.length === 1
  ){

    abrirPopoverUBS(
      resultados[0]
    );

    return;

  }


  abrirEscolhaUBS(
    resultados
  );

}