
/* ===== MAPA DAS UBS ===== */

const mapaElemento = document.querySelector('#mapaUBS');

const mapaBusca = document.querySelector('#mapaBusca');
const mapaEspecialidade = document.querySelector('#mapaEspecialidade');

const mapaBotaoBuscar = document.querySelector('#mapaBuscarUBS');
const mapaBotaoLocalizacao = document.querySelector('#mapaUsarLocalizacao');
const mapaBotaoLimpar = document.querySelector('#mapaLimparFiltros');
const mapaBotaoExpandir = document.querySelector('#mapaExpandir');

const mapaLista = document.querySelector('#mapaListaUBS');
const mapaQuantidade = document.querySelector('#mapaQuantidade');
const mapaStatus = document.querySelector('#mapaStatus');


/* ===== DADOS DAS UBS ===== */

/*
  Utilize sua lista existente.

  Cada UBS precisa possuir:
  nome
  endereco
  horario
  especialidades
  latitude
  longitude

  latitude e longitude devem ser números.
*/

const dadosUBS = typeof ubsList !== 'undefined'
  ? ubsList
  : window.ubsMapaData || [];


/* ===== NORMALIZAÇÃO ===== */

function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}


/* ===== COORDENADAS ===== */

function obterCoordenadas(ubs) {
  const latitude = Number(
    ubs.latitude ?? ubs.lat
  );

  const longitude = Number(
    ubs.longitude ?? ubs.lng
  );

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return null;
  }

  if (
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return {
    latitude,
    longitude
  };
}


/* ===== DISTÂNCIA ===== */

function calcularDistancia(lat1, lon1, lat2, lon2) {
  const raioTerra = 6371;

  const diferencaLatitude =
    (lat2 - lat1) * Math.PI / 180;

  const diferencaLongitude =
    (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(diferencaLatitude / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(diferencaLongitude / 2) ** 2;

  const c = 2 * Math.atan2(
    Math.sqrt(a),
    Math.sqrt(1 - a)
  );

  return raioTerra * c;
}


function formatarDistancia(distancia) {
  if (distancia < 1) {
    return `${Math.round(distancia * 1000)} m`;
  }

  return `${distancia.toFixed(1).replace('.', ',')} km`;
}


/* ===== MAPA ===== */

const mapaUBS = L.map('mapaUBS').setView(
  [-2.5307, -44.3068],
  11
);


/* OpenStreetMap */

L.tileLayer(
  'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',

    maxZoom: 19
  }
).addTo(mapaUBS);


/* ===== MARCADORES ===== */

const grupoMarcadores = L.featureGroup().addTo(mapaUBS);

let marcadorUsuario = null;

let coordenadasUsuario = null;

let unidadesFiltradas = [];


/* ===== ÍCONE UBS ===== */

const iconeUBS = L.divIcon({
  className: 'mapa-ubs-marker-wrapper',

  html: `
    <div class="mapa-ubs-marker">
      <span></span>
    </div>
  `,

  iconSize: [30, 38],
  iconAnchor: [15, 38],
  popupAnchor: [0, -35]
});


/* ===== ÍCONE USUÁRIO ===== */

const iconeUsuario = L.divIcon({
  className: 'mapa-usuario-marker-wrapper',

  html: `
    <div class="mapa-usuario-marker">
      <span></span>
    </div>
  `,

  iconSize: [24, 24],
  iconAnchor: [12, 12]
});


/* ===== CRIAR MARCADORES ===== */

function criarMarcadores(lista) {
  grupoMarcadores.clearLayers();

  lista.forEach(ubs => {
    const coordenadas = obterCoordenadas(ubs);

    if (!coordenadas) return;

    const marcador = L.marker(
      [
        coordenadas.latitude,
        coordenadas.longitude
      ],
      {
        icon: iconeUBS
      }
    );

    const especialidades = Array.isArray(
      ubs.especialidades
    )
      ? ubs.especialidades.join(', ')
      : ubs.especialidades || 'Consulte os serviços';

    const rota = gerarLinkRota(ubs);

    marcador.bindPopup(`
      <div class="mapa-ubs-popup">

        <h3>${escaparHTML(ubs.nome)}</h3>

        <p>
          ${escaparHTML(ubs.endereco)}
        </p>

        <p>
          <strong>Funcionamento:</strong>
          ${escaparHTML(ubs.horario)}
        </p>

        <p>
          <strong>Especialidades:</strong>
          ${escaparHTML(especialidades)}
        </p>

        <a href="${rota}" target="_blank" rel="noopener">
          VER ROTA
        </a>

      </div>
    `);

    marcador.on('click', () => {
      destacarCard(ubs.id);
    });

    marcador.addTo(grupoMarcadores);

    ubs.marcador = marcador;
  });
}


/* ===== SEGURANÇA HTML ===== */

function escaparHTML(texto) {
  return String(texto || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}


/* ===== LINK DE ROTA ===== */

function gerarLinkRota(ubs) {
  const coordenadas = obterCoordenadas(ubs);

  if (!coordenadas) {
    return ubs.mapa || '#';
  }

  return (
    'https://www.google.com/maps/dir/?api=1' +
    `&destination=${coordenadas.latitude},${coordenadas.longitude}`
  );
}


/* ===== FILTRAR UBS ===== */

function filtrarUBS() {
  const pesquisa = normalizarTexto(
    mapaBusca.value
  );

  const especialidadeSelecionada =
    normalizarTexto(
      mapaEspecialidade.value
    );

  unidadesFiltradas = dadosUBS.filter(ubs => {
    const nome = normalizarTexto(ubs.nome);
    const endereco = normalizarTexto(ubs.endereco);

    const especialidades = normalizarTexto(
      Array.isArray(ubs.especialidades)
        ? ubs.especialidades.join(' ')
        : ubs.especialidades
    );

    const correspondePesquisa =
      !pesquisa ||
      nome.includes(pesquisa) ||
      endereco.includes(pesquisa);

    const correspondeEspecialidade =
      !especialidadeSelecionada ||
      especialidades.includes(
        especialidadeSelecionada
      );

    return (
      correspondePesquisa &&
      correspondeEspecialidade
    );
  });


  /* CALCULAR DISTÂNCIA */

  unidadesFiltradas = unidadesFiltradas.map(ubs => {
    const coordenadas = obterCoordenadas(ubs);

    let distancia = null;

    if (
      coordenadas &&
      coordenadasUsuario
    ) {
      distancia = calcularDistancia(
        coordenadasUsuario.latitude,
        coordenadasUsuario.longitude,
        coordenadas.latitude,
        coordenadas.longitude
      );
    }

    return {
      ...ubs,
      distancia
    };
  });


  /* ORDENAR POR DISTÂNCIA */

  if (coordenadasUsuario) {
    unidadesFiltradas.sort((a, b) => {
      if (a.distancia === null) return 1;
      if (b.distancia === null) return -1;

      return a.distancia - b.distancia;
    });
  }


  criarMarcadores(unidadesFiltradas);

  renderizarCards(unidadesFiltradas);

  atualizarQuantidade(unidadesFiltradas.length);

  ajustarMapa(unidadesFiltradas);
}


/* ===== RENDERIZAR CARDS ===== */

function renderizarCards(lista) {
  mapaLista.innerHTML = '';

  if (lista.length === 0) {
    mapaLista.innerHTML = `
      <div class="mapa-ubs-vazio">
        <strong>
          Nenhuma UBS encontrada.
        </strong>

        <br>

        Tente pesquisar por outro bairro,
        município ou especialidade.
      </div>
    `;

    return;
  }


  lista.forEach((ubs, index) => {
    const card = document.createElement('article');

    card.className = 'mapa-ubs-card';

    card.dataset.id = ubs.id;


    const distancia = ubs.distancia !== null
      ? formatarDistancia(ubs.distancia)
      : 'Distância indisponível';


    const especialidades = Array.isArray(
      ubs.especialidades
    )
      ? ubs.especialidades
      : String(ubs.especialidades || '')
        .split(',')
        .map(item => item.trim())
        .filter(Boolean);


    const tags = especialidades
      .slice(0, 4)
      .map(especialidade => `
        <span class="mapa-ubs-tag">
          ${escaparHTML(especialidade)}
        </span>
      `)
      .join('');


    const linkDetalhes =
      `../HTML/ubsDetalhes.html?id=${encodeURIComponent(ubs.id)}`;


    const linkRota = gerarLinkRota(ubs);


    card.innerHTML = `
      <div class="mapa-ubs-card-topo">

        <div>
          <h3>
            ${escaparHTML(ubs.nome)}
          </h3>

          <p class="mapa-ubs-card-endereco">
            ${escaparHTML(ubs.endereco)}
          </p>
        </div>

        <span class="mapa-ubs-distancia">
          ${distancia}
        </span>

      </div>


      <div class="mapa-ubs-card-especialidades">
        ${tags}
      </div>


      <p class="mapa-ubs-card-horario">
        Funcionamento:
        ${escaparHTML(ubs.horario)}
      </p>


      <div class="mapa-ubs-card-acoes">

        <a
          href="${linkDetalhes}"
          class="mapa-ubs-link-detalhes"
        >
          VER DETALHES
        </a>

        <a
          href="${linkRota}"
          class="mapa-ubs-link-rota"
          target="_blank"
          rel="noopener"
        >
          VER ROTA
        </a>

      </div>
    `;


    card.addEventListener('click', event => {
      if (event.target.closest('a')) return;

      const coordenadas = obterCoordenadas(ubs);

      if (!coordenadas) return;

      mapaUBS.setView(
        [
          coordenadas.latitude,
          coordenadas.longitude
        ],
        16
      );

      if (ubs.marcador) {
        ubs.marcador.openPopup();
      }

      destacarCard(ubs.id);
    });


    mapaLista.appendChild(card);
  });
}


/* ===== QUANTIDADE ===== */

function atualizarQuantidade(quantidade) {
  mapaQuantidade.textContent =
    quantidade === 1
      ? '1 unidade encontrada'
      : `${quantidade} unidades encontradas`;
}


/* ===== DESTACAR CARD ===== */

function destacarCard(id) {
  document.querySelectorAll(
    '.mapa-ubs-card'
  ).forEach(card => {
    card.classList.remove('ativo');
  });

  const cardSelecionado = document.querySelector(
    `.mapa-ubs-card[data-id="${CSS.escape(String(id))}"]`
  );

  if (cardSelecionado) {
    cardSelecionado.classList.add('ativo');
  }
}


/* ===== AJUSTAR MAPA ===== */

function ajustarMapa(lista) {
  const pontos = [];

  lista.forEach(ubs => {
    const coordenadas = obterCoordenadas(ubs);

    if (coordenadas) {
      pontos.push([
        coordenadas.latitude,
        coordenadas.longitude
      ]);
    }
  });


  if (coordenadasUsuario) {
    pontos.push([
      coordenadasUsuario.latitude,
      coordenadasUsuario.longitude
    ]);
  }


  if (pontos.length > 0) {
    mapaUBS.fitBounds(pontos, {
      padding: [40, 40],
      maxZoom: 14
    });
  }
}


/* ===== LOCALIZAÇÃO DO USUÁRIO ===== */

function usarLocalizacao() {
  if (!navigator.geolocation) {
    mapaStatus.textContent =
      'Seu navegador não permite acessar a localização.';

    return;
  }

  mapaStatus.textContent =
    'Identificando sua localização...';


  navigator.geolocation.getCurrentPosition(
    posicao => {
      coordenadasUsuario = {
        latitude: posicao.coords.latitude,
        longitude: posicao.coords.longitude
      };


      if (marcadorUsuario) {
        mapaUBS.removeLayer(marcadorUsuario);
      }


      marcadorUsuario = L.marker(
        [
          coordenadasUsuario.latitude,
          coordenadasUsuario.longitude
        ],
        {
          icon: iconeUsuario
        }
      )
      .bindPopup('Você está aqui!')
      .addTo(mapaUBS);


      mapaStatus.textContent =
        'Sua localização foi identificada!';


      filtrarUBS();
    },

    erro => {
      mapaStatus.textContent =
        'Não foi possível acessar sua localização. Você pode pesquisar manualmente.';

      console.error(
        'Erro ao obter localização:',
        erro.message
      );
    },

    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000
    }
  );
}


/* ===== EVENTOS ===== */

mapaBotaoBuscar.addEventListener(
  'click',
  filtrarUBS
);


mapaBotaoLocalizacao.addEventListener(
  'click',
  usarLocalizacao
);


mapaEspecialidade.addEventListener(
  'change',
  filtrarUBS
);


mapaBusca.addEventListener(
  'keydown',
  event => {
    if (event.key === 'Enter') {
      filtrarUBS();
    }
  }
);


mapaBotaoLimpar.addEventListener(
  'click',
  () => {
    mapaBusca.value = '';
    mapaEspecialidade.value = '';

    filtrarUBS();

    mapaStatus.textContent =
      'Filtros removidos.';
  }
);


/* ===== EXPANDIR MAPA ===== */

mapaBotaoExpandir.addEventListener(
  'click',
  () => {
    const container = document.querySelector(
      '.mapa-ubs-mapa-container'
    );

    container.classList.toggle('expandido');

    setTimeout(() => {
      mapaUBS.invalidateSize();
    }, 250);
  }
);


/* ===== INICIALIZAÇÃO ===== */

filtrarUBS();
