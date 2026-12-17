
const especialidades = [
  {
    nome: "Clínica Geral",
    resumo: "Atendimento inicial e acompanhamento da saúde.",
    descricao: "A Clínica Geral realiza avaliações de saúde, acompanha condições comuns e auxilia na prevenção, diagnóstico inicial e tratamento de diferentes problemas de saúde.",
    imagem: "../IMG/especialidade-clinica-geral.png",
    servicos: [
      "Consultas médicas gerais",
      "Avaliação de sintomas",
      "Acompanhamento de condições crônicas",
      "Orientações de prevenção"
    ],
    exames: [
      "Hemograma, quando indicado",
      "Exames de glicemia",
      "Exames de urina",
      "Outros exames conforme avaliação"
    ],
    encaminhamentos: [
      "Cardiologia",
      "Dermatologia",
      "Ortopedia",
      "Outras especialidades conforme necessidade"
    ]
  },

  {
    nome: "Pediatria",
    resumo: "Cuidado e acompanhamento da saúde infantil.",
    descricao: "A Pediatria acompanha a saúde de crianças e adolescentes, avaliando o crescimento, o desenvolvimento e a prevenção de doenças.",
    imagem: "../IMG/especialidade-pediatria.png",
    servicos: [
      "Consultas de acompanhamento infantil",
      "Avaliação do crescimento",
      "Orientações sobre alimentação",
      "Acompanhamento do desenvolvimento"
    ],
    exames: [
      "Exames laboratoriais quando indicados",
      "Exames de imagem conforme avaliação",
      "Exames específicos conforme necessidade"
    ],
    encaminhamentos: [
      "Neuropediatria",
      "Cardiologia pediátrica",
      "Endocrinologia pediátrica"
    ]
  },

  {
    nome: "Cardiologia",
    resumo: "Avaliação e cuidado com a saúde do coração.",
    descricao: "A Cardiologia é voltada à avaliação, prevenção e acompanhamento de doenças do coração e do sistema circulatório.",
    imagem: "../IMG/especialidade-cardiologia.png",
    servicos: [
      "Avaliação cardiovascular",
      "Acompanhamento da pressão arterial",
      "Orientações para prevenção",
      "Avaliação de sintomas cardíacos"
    ],
    exames: [
      "Eletrocardiograma, quando disponível e indicado",
      "Exames laboratoriais",
      "Ecocardiograma, conforme indicação"
    ],
    encaminhamentos: [
      "Cardiologia especializada",
      "Cirurgia cardiovascular, quando necessária",
      "Outros serviços conforme avaliação"
    ]
  },

  {
    nome: "Odontologia",
    resumo: "Cuidados com a saúde bucal.",
    descricao: "A Odontologia promove a saúde da boca, dos dentes e das gengivas, atuando na prevenção e no tratamento de problemas bucais.",
    imagem: "../IMG/especialidade-odontologia.png",
    servicos: [
      "Avaliação odontológica",
      "Orientação de higiene bucal",
      "Prevenção de cáries",
      "Tratamentos odontológicos disponíveis na unidade"
    ],
    exames: [
      "Avaliação clínica bucal",
      "Radiografias odontológicas, quando indicadas"
    ],
    encaminhamentos: [
      "Endodontia",
      "Cirurgia bucomaxilofacial",
      "Periodontia, conforme a rede disponível"
    ]
  },

  {
    nome: "Dermatologia",
    resumo: "Cuidados com a pele, cabelos e unhas.",
    descricao: "A Dermatologia avalia e acompanha condições que afetam a pele, os cabelos e as unhas.",
    imagem: "../IMG/especialidade-dermatologia.png",
    servicos: [
      "Avaliação de alterações na pele",
      "Acompanhamento de doenças dermatológicas",
      "Orientações sobre proteção solar",
      "Avaliação de lesões cutâneas"
    ],
    exames: [
      "Exame clínico dermatológico",
      "Dermatoscopia, quando disponível",
      "Biópsia, quando indicada"
    ],
    encaminhamentos: [
      "Dermatologia especializada",
      "Cirurgia dermatológica, conforme indicação"
    ]
  },

  {
    nome: "Ginecologia",
    resumo: "Acompanhamento da saúde ginecológica.",
    descricao: "A Ginecologia cuida da saúde do sistema reprodutor feminino e oferece acompanhamento, prevenção e avaliação de alterações ginecológicas.",
    imagem: "../IMG/especialidade-ginecologia.png",
    servicos: [
      "Consultas ginecológicas",
      "Orientações sobre saúde reprodutiva",
      "Prevenção e acompanhamento",
      "Avaliação de sintomas ginecológicos"
    ],
    exames: [
      "Citologia cervical, conforme indicação",
      "Exames laboratoriais",
      "Ultrassonografia, quando indicada"
    ],
    encaminhamentos: [
      "Ginecologia especializada",
      "Mastologia, conforme avaliação",
      "Pré-natal de alto risco, quando necessário"
    ]
  },

  {
    nome: "Oftalmologia",
    resumo: "Avaliação e cuidado com a saúde dos olhos.",
    descricao: "A Oftalmologia avalia a visão e as estruturas dos olhos, auxiliando na identificação e no acompanhamento de alterações visuais.",
    imagem: "../IMG/especialidade-oftalmologia.png",
    servicos: [
      "Avaliação da visão",
      "Investigação de sintomas oculares",
      "Acompanhamento de doenças dos olhos",
      "Orientações sobre saúde ocular"
    ],
    exames: [
      "Teste de acuidade visual",
      "Exame oftalmológico",
      "Exames específicos conforme avaliação"
    ],
    encaminhamentos: [
      "Oftalmologia especializada",
      "Serviços de cirurgia ocular, quando indicados"
    ]
  },

  {
    nome: "Ortopedia",
    resumo: "Cuidados com ossos, articulações e músculos.",
    descricao: "A Ortopedia avalia condições do sistema musculoesquelético, incluindo ossos, articulações, músculos e estruturas relacionadas.",
    imagem: "../IMG/especialidade-ortopedia.png",
    servicos: [
      "Avaliação de dores musculoesqueléticas",
      "Acompanhamento de lesões",
      "Orientações sobre mobilidade",
      "Avaliação de alterações articulares"
    ],
    exames: [
      "Radiografia, quando indicada",
      "Exames de imagem conforme avaliação",
      "Exames laboratoriais em situações específicas"
    ],
    encaminhamentos: [
      "Ortopedia especializada",
      "Fisioterapia",
      "Serviços de traumatologia, conforme necessidade"
    ]
  },

  {
    nome: "Psicologia",
    resumo: "Acolhimento e cuidado com a saúde mental.",
    descricao: "A Psicologia oferece acolhimento e acompanhamento psicológico, contribuindo para o cuidado emocional e a saúde mental.",
    imagem: "../IMG/especialidade-psicologia.png",
    servicos: [
      "Acolhimento psicológico",
      "Atendimento individual",
      "Orientações de saúde mental",
      "Acompanhamento psicológico"
    ],
    exames: [
      "Não realiza exames laboratoriais de rotina",
      "Pode utilizar instrumentos de avaliação psicológica apropriados"
    ],
    encaminhamentos: [
      "Psiquiatria, quando indicada",
      "CAPS ou outros serviços de saúde mental",
      "Rede de apoio psicossocial"
    ]
  },

  {
    nome: "Enfermagem",
    resumo: "Cuidados, orientações e acompanhamento em saúde.",
    descricao: "A Enfermagem participa da promoção, prevenção e recuperação da saúde, oferecendo cuidados e acompanhamento conforme suas atribuições.",
    imagem: "../IMG/especialidade-enfermagem.png",
    servicos: [
      "Aferição de sinais vitais",
      "Curativos conforme protocolo",
      "Orientações de saúde",
      "Acompanhamento de pacientes"
    ],
    exames: [
      "Testes e procedimentos previstos nos protocolos",
      "Coleta de materiais, conforme serviço disponível"
    ],
    encaminhamentos: [
      "Consulta médica, quando necessária",
      "Serviços de vacinação",
      "Outros setores da unidade conforme avaliação"
    ]
  },

  {
    nome: "Nutrição",
    resumo: "Orientações e acompanhamento alimentar.",
    descricao: "A Nutrição auxilia na promoção de hábitos alimentares adequados e no acompanhamento nutricional de diferentes necessidades de saúde.",
    imagem: "../IMG/especialidade-nutricao.png",
    servicos: [
      "Avaliação nutricional",
      "Orientações alimentares",
      "Acompanhamento nutricional",
      "Educação alimentar"
    ],
    exames: [
      "Avaliação antropométrica",
      "Exames laboratoriais podem ser considerados pelo profissional responsável"
    ],
    encaminhamentos: [
      "Endocrinologia, quando indicada",
      "Outros serviços de nutrição especializada"
    ]
  },

  {
    nome: "Fisioterapia",
    resumo: "Reabilitação e melhora da funcionalidade.",
    descricao: "A Fisioterapia atua na prevenção e reabilitação de alterações do movimento e da funcionalidade, buscando melhorar a autonomia e a qualidade de vida.",
    imagem: "../IMG/especialidade-fisioterapia.png",
    servicos: [
      "Avaliação funcional",
      "Exercícios terapêuticos",
      "Reabilitação física",
      "Orientações de movimento"
    ],
    exames: [
      "Avaliação fisioterapêutica",
      "Exames de imagem podem ser considerados pela equipe assistente"
    ],
    encaminhamentos: [
      "Fisioterapia especializada",
      "Ortopedia ou neurologia, conforme avaliação"
    ]
  },

  {
    nome: "Vacinação",
    resumo: "Prevenção de doenças por meio de vacinas.",
    descricao: "A vacinação ajuda a proteger pessoas e comunidades contra doenças preveníveis por imunização, conforme o calendário e as recomendações oficiais.",
    imagem: "../IMG/especialidade-vacinacao.png",
    servicos: [
      "Verificação da situação vacinal",
      "Orientações sobre vacinas",
      "Administração de vacinas disponíveis",
      "Registro de doses aplicadas"
    ],
    exames: [
      "Não costuma exigir exames antes da vacinação",
      "A avaliação depende da vacina e da situação individual"
    ],
    encaminhamentos: [
      "Sala de vacinação",
      "Serviços de imunização especial, quando necessários"
    ]
  },

  {
    nome: "Exames",
    resumo: "Informações sobre exames e procedimentos de diagnóstico.",
    descricao: "Os exames complementares auxiliam os profissionais de saúde na investigação, confirmação ou acompanhamento de condições clínicas.",
    imagem: "../IMG/especialidade-exames.png",
    servicos: [
      "Orientações sobre exames solicitados",
      "Informações sobre preparo",
      "Acompanhamento de solicitações",
      "Orientações sobre resultados"
    ],
    exames: [
      "Exames laboratoriais",
      "Exames de imagem",
      "Exames específicos conforme solicitação"
    ],
    encaminhamentos: [
      "Laboratórios da rede",
      "Serviços de diagnóstico por imagem",
      "Unidades de referência conforme regulação"
    ]
  },

  {
    nome: "Saúde da Família",
    resumo: "Acompanhamento integral da saúde da comunidade.",
    descricao: "A Saúde da Família organiza o cuidado contínuo e próximo da população, considerando a prevenção, o acompanhamento e as necessidades de cada comunidade.",
    imagem: "../IMG/especialidade-saude-familia.png",
    servicos: [
      "Acompanhamento familiar",
      "Ações de prevenção",
      "Orientações de saúde",
      "Acompanhamento de condições crônicas"
    ],
    exames: [
      "Exames de rotina conforme avaliação",
      "Exames preventivos conforme protocolos"
    ],
    encaminhamentos: [
      "Especialidades da rede",
      "Serviços de assistência social, quando pertinentes",
      "Unidades de referência conforme necessidade"
    ]
  }
];




const grid = document.querySelector("#especialidadesGrid");
const busca = document.querySelector("#buscaEspecialidade");

const nome = document.querySelector("#especialidadeNome");
const resumo = document.querySelector("#especialidadeResumo");
const imagem = document.querySelector("#especialidadeImagem");
const descricao = document.querySelector("#especialidadeDescricao");

const servicos = document.querySelector("#especialidadeServicos");
const exames = document.querySelector("#especialidadeExames");
const encaminhamentos = document.querySelector("#especialidadeEncaminhamentos");

let especialidadeAtual = 0;

function criarLista(elemento, itens) {
  elemento.innerHTML = "";

  itens.forEach(item => {
    const li = document.createElement("li");

    li.textContent = item;

    elemento.appendChild(li);
  });
}

function mostrarEspecialidade(index) {
  const especialidade = especialidades[index];

  if (!especialidade) return;

  especialidadeAtual = index;

  nome.textContent = especialidade.nome;
  resumo.textContent = especialidade.resumo;
  descricao.textContent = especialidade.descricao;

  imagem.src = especialidade.imagem;
  imagem.alt = `Ilustração de ${especialidade.nome}`;

  criarLista(servicos, especialidade.servicos);
  criarLista(exames, especialidade.exames);
  criarLista(
    encaminhamentos,
    especialidade.encaminhamentos
  );

  document.querySelectorAll(".especialidade-card")
    .forEach((card, i) => {
      card.classList.toggle("ativo", i === index);

      card.setAttribute(
        "aria-pressed",
        i === index ? "true" : "false"
      );
    });

  const conteudo = document.querySelector(
    "#especialidadeConteudo"
  );

  conteudo.style.animation = "none";

  void conteudo.offsetWidth;

  conteudo.style.animation = "";
}

function criarCards(lista) {
  grid.innerHTML = "";

  lista.forEach(especialidade => {
    const index = especialidades.indexOf(especialidade);

    const card = document.createElement("button");

    card.type = "button";
    card.className = "especialidade-card";

    card.innerHTML = `
      <span class="especialidade-card-titulo"></span>

      <span class="especialidade-card-descricao">
        Conheça os serviços
      </span>
    `;

    card.querySelector(
      ".especialidade-card-titulo"
    ).textContent = especialidade.nome;

    card.addEventListener("click", () => {
      mostrarEspecialidade(index);
    });

    grid.appendChild(card);
  });

  const semResultados = document.querySelector(
    "#especialidadesSemResultado"
  );

  if (semResultados) {
    semResultados.remove();
  }

  if (lista.length === 0) {
    const mensagem = document.createElement("p");

    mensagem.id = "especialidadesSemResultado";
    mensagem.className = "especialidades-sem-resultado";
    mensagem.textContent =
      "Nenhuma especialidade encontrada.";

    grid.appendChild(mensagem);
  }
}

function normalizarTexto(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

busca.addEventListener("input", () => {
  const termo = normalizarTexto(busca.value);

  const filtradas = especialidades.filter(item =>
    normalizarTexto(item.nome).includes(termo)
  );

  criarCards(filtradas);
});

criarCards(especialidades);

mostrarEspecialidade(especialidadeAtual);
