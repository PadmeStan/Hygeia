// =========================================================
// MÓDULO DE ATENDIMENTO / RECEPÇÃO - SISTEMA HYGÉIA
// =========================================================

let guicheAtual = 'Guichê 01';
let modoAtual = 'agendados';
let pacienteSelecionado = null;
let servicoSelecionado = 'escuta';
let prioridadeSelecionada = 'convencional';
let filtroSetorAtual = 'TODOS';

const contadoresSenha = {
  AGD: 4,
  ESC: 15,
  VAC: 9,
  CUR: 5,
  FAR: 12
};

const SERVICOS_CONFIG = {
  escuta:   { nome: 'Escuta Inicial / Acolhimento', prefixo: 'ESC', setor: 'TRIAGEM',  destino: 'Triagem / Acolhimento' },
  vacina:   { nome: 'Sala de Vacina',               prefixo: 'VAC', setor: 'VACINA',   destino: 'Sala de Vacinação' },
  curativo: { nome: 'Curativo',                     prefixo: 'CUR', setor: 'CURATIVO', destino: 'Sala de Curativos' },
  farmacia: { nome: 'Farmácia',                     prefixo: 'FAR', setor: 'FARMACIA', destino: 'Farmácia Básica' }
};

const PRIORIDADES_CONFIG = {
  convencional: { nome: 'Convencional',      peso: 1, classe: '' },
  prioritario:  { nome: 'Prioritário Legal', peso: 2, classe: 'prioritario' },
  especial80:   { nome: 'Especial 80+',      peso: 3, classe: 'prioritario' },
  urgencia:     { nome: 'Urgência',          peso: 4, classe: 'urgencia' }
};

// Base simulada de pacientes SUS
const basePacientes = [
  { cpf: '123.456.789-00', nome: 'Maria Aparecida da Silva', nascimento: '1994-05-14', idade: 32, cns: '700012345678901', condicao: 'Gestante (28 sem.)' },
  { cpf: '234.567.890-11', nome: 'João Carlos dos Santos',   nascimento: '1954-02-10', idade: 72, cns: '700098765432109', condicao: 'Idoso (72 anos)' },
  { cpf: '345.678.901-22', nome: 'Ana Beatriz Costa',        nascimento: '1988-11-22', idade: 38, cns: '700045612378905', condicao: '' },
  { cpf: '567.890.123-44', nome: 'Carlos Eduardo Mendes',    nascimento: '1961-08-03', idade: 65, cns: '700077788899900', condicao: 'Idoso (65 anos)' },
  { cpf: '678.901.234-55', nome: 'Fernanda Oliveira Lima',   nascimento: '1990-09-19', idade: 36, cns: '700033322211104', condicao: '' },
  { cpf: '789.012.345-66', nome: 'Antônia Ferreira Rocha',   nascimento: '1943-01-30', idade: 83, cns: '700055566677708', condicao: 'Idosa 80+' }
];

// Pacientes que agendaram pelo site
const agendamentosHoje = [
  {
    id: 'SITE-8841',
    horario: '16:30',
    cpf: '567.890.123-44',
    paciente: 'Carlos Eduardo Mendes',
    idade: 65,
    tipo: 'Exame Eletrocardiograma (ECG)',
    profissional: 'Sala de Exames 02',
    setor: 'EXAMES',
    prioridade: 'prioritario',
    checkinFeito: false
  },
  {
    id: 'SITE-8845',
    horario: '16:40',
    cpf: '678.901.234-55',
    paciente: 'Fernanda Oliveira Lima',
    idade: 36,
    tipo: 'Consulta Médica - Clínica Geral',
    profissional: 'Dr. Rafael Almeida • Cons. 01',
    setor: 'EXAMES',
    prioridade: 'convencional',
    checkinFeito: false
  },
  {
    id: 'SITE-8852',
    horario: '16:50',
    cpf: '789.012.345-66',
    paciente: 'Antônia Ferreira Rocha',
    idade: 83,
    tipo: 'Coleta de Exames Laboratoriais',
    profissional: 'Lab. Coleta • Sala 04',
    setor: 'EXAMES',
    prioridade: 'especial80',
    checkinFeito: false
  },
  {
    id: 'SITE-8860',
    horario: '17:05',
    cpf: '123.456.789-00',
    paciente: 'Maria Aparecida da Silva',
    idade: 32,
    tipo: 'Consulta Pré-Natal + Ultrassom',
    profissional: 'Dra. Camila Nogueira • Cons. 03',
    setor: 'EXAMES',
    prioridade: 'prioritario',
    checkinFeito: false
  }
];

// Fila inicial dos setores
let filaAtendimento = [
  {
    senha: 'AGD-003',
    paciente: 'Roberto Alves Pereira',
    setor: 'EXAMES',
    destino: 'Cons. 02 • Dr. Lucas',
    servico: 'Agendado 16:15 • Retorno',
    prioridade: 'convencional',
    horarioAgendado: '16:15',
    guiche: 'Guichê 01',
    horaRegistro: '16:05'
  },
  {
    senha: 'ESC-014',
    paciente: 'Sônia Maria Ribeiro',
    setor: 'TRIAGEM',
    destino: 'Triagem / Acolhimento',
    servico: 'Escuta Inicial / Acolhimento',
    prioridade: 'prioritario',
    horarioAgendado: null,
    guiche: 'Guichê 02',
    horaRegistro: '16:12'
  },
  {
    senha: 'VAC-008',
    paciente: 'Lucas Gabriel Souza',
    setor: 'VACINA',
    destino: 'Sala de Vacinação',
    servico: 'Sala de Vacina',
    prioridade: 'convencional',
    horarioAgendado: null,
    guiche: 'Guichê 01',
    horaRegistro: '16:18'
  }
];

// =========================================================
// INICIALIZAÇÃO E RELÓGIO SINCRONIZADO
// =========================================================
document.addEventListener('DOMContentLoaded', () => {
  atualizarRelogio();
  setInterval(atualizarRelogio, 1000);
  renderizarAgendados();
  renderizarFila();
  atualizarPreviewSenha();
});

function atualizarRelogio() {
  const agora = new Date();
  const opcoesData = {
    timeZone: 'America/Sao_Paulo',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  };
  const opcoesHora = {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  };

  const elData = document.getElementById('live-date');
  const elHora = document.getElementById('live-clock');
  if (elData) elData.textContent = agora.toLocaleDateString('pt-BR', opcoesData);
  if (elHora) elHora.textContent = agora.toLocaleTimeString('pt-BR', opcoesHora);
}

// =========================================================
// GUICHÊ E ABAS DE MODO
// =========================================================
function selecionarGuiche(nomeGuiche) {
  guicheAtual = nomeGuiche;
  document.getElementById('btn-guiche-1').classList.toggle('active', nomeGuiche === 'Guichê 01');
  document.getElementById('btn-guiche-2').classList.toggle('active', nomeGuiche === 'Guichê 02');
  mostrarToast(`Posto alterado para ${nomeGuiche}`);
}

function alternarModo(modo) {
  modoAtual = modo;
  document.getElementById('tab-agendados').classList.toggle('active', modo === 'agendados');
  document.getElementById('tab-espontanea').classList.toggle('active', modo === 'espontanea');
  document.getElementById('painel-agendados').classList.toggle('hidden', modo !== 'agendados');
  document.getElementById('painel-espontanea').classList.toggle('hidden', modo !== 'espontanea');
}

// =========================================================
// MODO A: AGENDADOS PELO SITE (CHECK-IN)
// =========================================================
function renderizarAgendados() {
  const termo = (document.getElementById('filtro-agendados')?.value || '').toLowerCase();
  const container = document.getElementById('lista-agendados');
  const pendentes = agendamentosHoje.filter(a => !a.checkinFeito);

  document.getElementById('badge-agendados-count').textContent = pendentes.length;

  const filtrados = agendamentosHoje.filter(item =>
    item.paciente.toLowerCase().includes(termo) ||
    item.cpf.includes(termo) ||
    item.tipo.toLowerCase().includes(termo)
  );

  if (filtrados.length === 0) {
    container.innerHTML = `<div class="patient-card empty">Nenhum agendamento encontrado para o filtro informado.</div>`;
    return;
  }

  container.innerHTML = filtrados.map(item => `
    <div class="agendado-card ${item.checkinFeito ? 'checked' : ''}">
      <div class="agendado-info">
        <div class="hora-box">
          <small>HORÁRIO</small>
          <strong>${item.horario}</strong>
        </div>
        <div class="agendado-detalhes">
          <h4>${item.paciente}</h4>
          <p>${item.tipo}</p>
          <span>CPF: ${item.cpf} • ${item.profissional} • Cód: ${item.id}</span>
        </div>
      </div>
      <div>
        ${item.checkinFeito
          ? `<span class="q-tag">Check-in realizado (${item.senhaGerada})</span>`
          : `<button type="button" class="btn-primary" onclick="confirmarCheckinAgendado('${item.id}')">Confirmar Chegada</button>`
        }
      </div>
    </div>
  `).join('');
}

function confirmarCheckinAgendado(idAgendamento) {
  const agendamento = agendamentosHoje.find(a => a.id === idAgendamento);
  if (!agendamento || agendamento.checkinFeito) return;

  const numero = String(contadoresSenha.AGD++).padStart(3, '0');
  const senha = `AGD-${numero}`;

  agendamento.checkinFeito = true;
  agendamento.senhaGerada = senha;

  const novoRegistro = {
    senha,
    paciente: agendamento.paciente,
    setor: agendamento.setor,
    destino: agendamento.profissional,
    servico: `Agendado ${agendamento.horario} • ${agendamento.tipo}`,
    prioridade: agendamento.prioridade,
    horarioAgendado: agendamento.horario,
    guiche: guicheAtual,
    horaRegistro: obterHoraAtualCurta()
  };

  inserirOrdenadoNaFila(novoRegistro);
  renderizarAgendados();
  renderizarFila();
  exibirComprovanteTicket(novoRegistro);
  mostrarToast(`Check-in confirmado! Senha ${senha} emitida no ${guicheAtual}.`);
}

// =========================================================
// MODO B: DEMANDA ESPONTÂNEA (BALCÃO)
// =========================================================
function mascaraCPFInput(input) {
  let v = input.value.replace(/\D/g, '').slice(0, 11);
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  input.value = v;
}

function aoDigitarCPF(input) {
  mascaraCPFInput(input);
  if (input.value.length === 14) {
    buscarPorCPF();
  }
}

function preencherDemo(cpf) {
  const input = document.getElementById('cpf-input');
  input.value = cpf;
  buscarPorCPF();
}

function buscarPorCPF() {
  const cpf = document.getElementById('cpf-input').value.trim();
  const card = document.getElementById('card-paciente');
  const alertaAgd = document.getElementById('alerta-agendamento-cpf');

  alertaAgd.classList.add('hidden');
  alertaAgd.innerHTML = '';

  const encontrado = basePacientes.find(p => p.cpf === cpf);
  if (!encontrado) {
    pacienteSelecionado = null;
    card.className = 'patient-card empty';
    card.innerHTML = `CPF não localizado na base local. Clique em <strong>+ Cadastro Rápido</strong> para registrar.`;
    return;
  }

  pacienteSelecionado = encontrado;
  card.className = 'patient-card';
  card.innerHTML = `
    <div class="patient-card-top">
      <div>
        <h4>${encontrado.nome}</h4>
        <p>CPF: ${encontrado.cpf} • CNS: ${encontrado.cns} • ${encontrado.idade} anos</p>
      </div>
      ${encontrado.condicao ? `<span class="tag-condicao">${encontrado.condicao}</span>` : ''}
    </div>
  `;

  // Sugestão automática de prioridade legal
  if (encontrado.idade >= 80) {
    selecionarPrioridade('especial80');
  } else if (encontrado.idade >= 60 || encontrado.condicao) {
    selecionarPrioridade('prioritario');
  } else {
    selecionarPrioridade('convencional');
  }

  // Verifica se o paciente possui agendamento pendente pelo site hoje
  const agdPendente = agendamentosHoje.find(a => a.cpf === cpf && !a.checkinFeito);
  if (agdPendente) {
    alertaAgd.classList.remove('hidden');
    alertaAgd.innerHTML = `
      <div>
        <strong>Agendamento pelo site localizado às ${agdPendente.horario}!</strong><br>
        <span>${agdPendente.tipo} (${agdPendente.profissional})</span>
      </div>
      <button type="button" class="btn-primary" onclick="confirmarCheckinAgendado('${agdPendente.id}')">
        Fazer Check-in do Agendamento
      </button>
    `;
  }
}

function selecionarServico(chave) {
  servicoSelecionado = chave;
  document.querySelectorAll('.service-option').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.service === chave);
  });
  atualizarPreviewSenha();
}

function selecionarPrioridade(chave) {
  prioridadeSelecionada = chave;
  document.querySelectorAll('.priority-option').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.priority === chave);
  });
}

function atualizarPreviewSenha() {
  const cfg = SERVICOS_CONFIG[servicoSelecionado];
  const num = String(contadoresSenha[cfg.prefixo]).padStart(3, '0');
  document.getElementById('preview-senha').textContent = `${cfg.prefixo}-${num}`;
  document.getElementById('preview-destino').textContent = cfg.destino;
}

function registrarDemandaEspontanea() {
  if (!pacienteSelecionado) {
    mostrarToast('Busque ou cadastre um paciente por CPF antes de gerar a senha.');
    document.getElementById('cpf-input').focus();
    return;
  }

  const cfg = SERVICOS_CONFIG[servicoSelecionado];
  const numero = String(contadoresSenha[cfg.prefixo]++).padStart(3, '0');
  const senha = `${cfg.prefixo}-${numero}`;
  const obs = document.getElementById('queixa-input').value.trim();

  const novoRegistro = {
    senha,
    paciente: pacienteSelecionado.nome,
    setor: cfg.setor,
    destino: cfg.destino,
    servico: obs ? `${cfg.nome} • ${obs}` : cfg.nome,
    prioridade: prioridadeSelecionada,
    horarioAgendado: null,
    guiche: guicheAtual,
    horaRegistro: obterHoraAtualCurta()
  };

  inserirOrdenadoNaFila(novoRegistro);
  renderizarFila();
  atualizarPreviewSenha();
  exibirComprovanteTicket(novoRegistro);

  // Limpa formulário para o próximo cidadão
  document.getElementById('cpf-input').value = '';
  document.getElementById('queixa-input').value = '';
  document.getElementById('alerta-agendamento-cpf').classList.add('hidden');
  pacienteSelecionado = null;
  const card = document.getElementById('card-paciente');
  card.className = 'patient-card empty';
  card.innerHTML = 'Busque um CPF acima para identificar o cidadão e liberar o atendimento.';
  selecionarPrioridade('convencional');

  mostrarToast(`Senha ${senha} direcionada para ${cfg.destino}!`);
}

// =========================================================
// FILA EM TEMPO REAL E PAINEL DE CHAMADA
// =========================================================
function inserirOrdenadoNaFila(registro) {
  filaAtendimento.push(registro);
  filaAtendimento.sort((a, b) => {
    const pesoA = PRIORIDADES_CONFIG[a.prioridade]?.peso || 1;
    const pesoB = PRIORIDADES_CONFIG[b.prioridade]?.peso || 1;
    return pesoB - pesoA;
  });
}

function filtrarFila(setor) {
  filtroSetorAtual = setor;
  document.querySelectorAll('.filter-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === setor);
  });
  renderizarFila();
}

function renderizarFila() {
  const lista = document.getElementById('lista-fila');
  document.getElementById('total-aguardando').textContent = filaAtendimento.length;

  const itens = filtroSetorAtual === 'TODOS'
    ? filaAtendimento
    : filaAtendimento.filter(item => item.setor === filtroSetorAtual);

  if (itens.length === 0) {
    lista.innerHTML = `<div class="patient-card empty">Nenhum paciente aguardando neste setor.</div>`;
    return;
  }

  lista.innerHTML = itens.map(item => {
    const prio = PRIORIDADES_CONFIG[item.prioridade];
    return `
      <div class="queue-item">
        <div class="queue-item-left">
          <div class="ticket-badge">${item.senha}</div>
          <div>
            <div class="queue-tags">
              <span class="q-tag">${item.setor}</span>
              ${item.horarioAgendado ? `<span class="q-tag">HORA MARCADA • ${item.horarioAgendado}</span>` : ''}
              ${item.prioridade !== 'convencional' ? `<span class="q-tag ${prio.classe}">${prio.nome}</span>` : ''}
            </div>
            <h4>${item.paciente}</h4>
            <p>${item.servico} • ${item.guiche} (${item.horaRegistro})</p>
          </div>
        </div>
        <button type="button" class="btn-call" onclick="chamarPaciente('${item.senha}')">Chamar</button>
      </div>
    `;
  }).join('');
}

function chamarPaciente(senha) {
  const idx = filaAtendimento.findIndex(item => item.senha === senha);
  if (idx === -1) return;

  const [chamado] = filaAtendimento.splice(idx, 1);
  renderizarFila();

  document.getElementById('call-ticket').textContent = chamado.senha;
  document.getElementById('call-patient').textContent = chamado.paciente;
  document.getElementById('call-sector').textContent = `${chamado.destino} • Emitido no ${chamado.guiche}`;
  document.getElementById('call-banner').classList.remove('hidden');

  reproduzirCampainha();
}

function fecharBannerChamada() {
  document.getElementById('call-banner').classList.add('hidden');
}

function reproduzirCampainha() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notas = [659.25, 523.25];
    notas.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.22);
      gain.gain.setValueAtTime(0.18, ctx.currentTime + i * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.22 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.22);
      osc.stop(ctx.currentTime + i * 0.22 + 0.45);
    });
  } catch (e) {
    // Fallback silencioso caso o navegador bloqueie áudio automático
  }
}

// =========================================================
// MODAIS (CADASTRO RÁPIDO E COMPROVANTE)
// =========================================================
function abrirModalCadastro() {
  document.getElementById('cad-cpf').value = document.getElementById('cpf-input').value;
  document.getElementById('modal-cadastro').classList.remove('hidden');
}

function fecharModalCadastro() {
  document.getElementById('modal-cadastro').classList.add('hidden');
}

function salvarCadastroRapido(event) {
  event.preventDefault();
  const nome = document.getElementById('cad-nome').value.trim();
  const cpf = document.getElementById('cad-cpf').value.trim();
  const nasc = document.getElementById('cad-nasc').value;
  const cns = document.getElementById('cad-cns').value.trim() || '7000' + Math.floor(10000000000 + Math.random() * 89999999999);
  const condicao = document.getElementById('cad-condicao').value;

  const anoNasc = nasc ? new Date(nasc).getFullYear() : 1990;
  const idade = Math.max(0, new Date().getFullYear() - anoNasc);

  const novoPaciente = { cpf, nome, nascimento: nasc, idade, cns, condicao };
  basePacientes.push(novoPaciente);

  fecharModalCadastro();
  document.getElementById('form-cadastro').reset();
  document.getElementById('cpf-input').value = cpf;
  buscarPorCPF();
  mostrarToast(`Cidadão ${nome} cadastrado e selecionado!`);
}

function exibirComprovanteTicket(registro) {
  const prio = PRIORIDADES_CONFIG[registro.prioridade];
  document.getElementById('ticket-conteudo').innerHTML = `
    <strong style="color:#168cff; font-size:13px;">HYGÉIA • UBS JARDIM ESPERANÇA</strong>
    <div style="font-size:11px; color:#52647a; margin-top:2px;">${registro.guiche} • ${registro.horaRegistro}</div>
    <div class="t-code">${registro.senha}</div>
    <div style="font-weight:700; font-size:14px;">${registro.paciente}</div>
    <div style="font-size:12px; color:#168cff; font-weight:700; margin-top:4px;">${registro.destino}</div>
    <div style="font-size:11px; color:#52647a; margin-top:4px;">${registro.servico} • ${prio.nome}</div>
  `;
  document.getElementById('modal-ticket').classList.remove('hidden');
}

function fecharModalTicket() {
  document.getElementById('modal-ticket').classList.add('hidden');
}

// =========================================================
// UTILITÁRIOS
// =========================================================
function obterHoraAtualCurta() {
  return new Date().toLocaleTimeString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function mostrarToast(mensagem) {
  const toast = document.getElementById('toast-hygeia');
  toast.textContent = mensagem;
  toast.classList.remove('hidden');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.add('hidden'), 3200);
}