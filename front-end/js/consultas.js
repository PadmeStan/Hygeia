 // =====================================================
// CONSULTAS.JS — SISTEMA DE AGENDAMENTO HYGÉIA
// Compatível com o consultas.html / consultas.css atuais.
// Não gera nenhum estilo inline: toda a aparência vem do CSS.
// =====================================================


// ── ABAS (CONSULTAS / EXAMES) ───────────────────────

const tabs = document.querySelectorAll('.tab');
const track = document.querySelector('.tabs-track');
const indicator = document.querySelector('.tabs-indicator');

function updateIndicator(tab) {
  if (!tab || !indicator) return;
  indicator.style.width = `${tab.offsetWidth}px`;
  indicator.style.transform = `translateX(${tab.offsetLeft}px)`;
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    tabs.forEach((item) => item.classList.remove('active'));
    tab.classList.add('active');

    if (track) track.classList.toggle('show-exames', index === 1);

    updateIndicator(tab);
  });
});

updateIndicator(document.querySelector('.tab.active'));

window.addEventListener('resize', () => {
  updateIndicator(document.querySelector('.tab.active'));
});


// =====================================================
// ESTADO
// =====================================================

const API = '/api/consultas';

const estado = {
  especialidadeNome: null,
  especialidadeId: null,
  membroId: null,
  membroNome: null,
  ubsSelecionada: null,
  dataSelecionada: null,
  horarioSelecionado: null
};

let calData = new Date();
calData.setDate(1);

// Guarda o HTML original da etapa 3. Depois de um agendamento a tela de
// sucesso substitui esse conteúdo; ele é restaurado ao voltar ao início.
const ETAPA3_HTML = (document.getElementById('etapa-3') || {}).innerHTML || '';

const SVG_USER = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 -960 960 960" fill="currentColor"><path d="M383.48-531.32q-38.61-38.6-38.61-96.65 0-58.05 38.61-96.53 38.6-38.47 96.52-38.47 57.92 0 96.52 38.47 38.61 38.48 38.61 96.53 0 58.05-38.61 96.65-38.6 38.6-96.52 38.6-57.92 0-96.52-38.6ZM180-238.72v-29.23q0-31.28 16.71-55.58 16.7-24.29 43.8-37.34 61.88-28.41 121.07-42.74 59.19-14.34 118.42-14.34 59.23 0 118.22 14.54 58.98 14.54 120.86 42.54 27.51 13.05 44.21 37.34Q780-299.23 780-267.95v29.23q0 21.26-14.89 36.14-14.88 14.89-36.14 14.89H231.03q-21.26 0-36.14-14.89Q180-217.46 180-238.72Z"/></svg>`;


// =====================================================
// UTILITÁRIOS
// =====================================================

// Escapa texto vindo do banco/usuário antes de colocar em innerHTML
function esc(valor) {
  return String(valor === null || valor === undefined ? '' : valor).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );
}

function mostrarErro(msg) {
  const el = document.getElementById('msg-erro-agendamento');

  if (!el) return;

  el.textContent = msg;
  el.style.display = 'block';

  setTimeout(() => {
    el.style.display = 'none';
  }, 5000);
}

function formatarDataISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
}

function formatarDataExtenso(data) {
  return data.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function estadoMsg(html, erro) {
  return `<p class="estado-msg${erro ? ' erro' : ''}">${html}</p>`;
}

function horariosMsg(icone, texto) {
  return `
    <div class="horarios-vazio">
      <i class="${icone}" aria-hidden="true"></i>
      <p>${texto}</p>
    </div>
  `;
}

function atualizarResumos() {
  const pillUbs = document.getElementById('resumo-ubs');

  if (pillUbs) {
    const ok = !!estado.ubsSelecionada;
    pillUbs.textContent = ok ? estado.ubsSelecionada.nome : 'Aguardando UBS';
    pillUbs.classList.toggle('completa', ok);
  }

  const pillData = document.getElementById('resumo-data-horario');

  if (pillData) {
    const { dataSelecionada: d, horarioSelecionado: h } = estado;

    if (d && h) {
      pillData.textContent = `${d.toLocaleDateString('pt-BR')} às ${h}`;
      pillData.classList.add('completa');
    } else if (d) {
      pillData.textContent = `${d.toLocaleDateString('pt-BR')} — escolha o horário`;
      pillData.classList.remove('completa');
    } else {
      pillData.textContent = 'Aguardando data e horário';
      pillData.classList.remove('completa');
    }
  }
}


// =====================================================
// MODAL DE MEMBROS
// =====================================================

async function abrirModal(especialidade, idEspecialidade) {
  estado.especialidadeNome = especialidade;
  estado.especialidadeId = idEspecialidade;

  estado.membroId = null;
  estado.membroNome = null;

  const grid = document.getElementById('membros-grid');
  const btnContinuar = document.getElementById('btn-continuar');

  if (!grid || !btnContinuar) return;

  grid.innerHTML = estadoMsg('Carregando membros...');

  btnContinuar.disabled = true;

  document.getElementById('modal-overlay')?.classList.add('aberto');

  try {
    const res = await fetch(`${API}/membros`);

    if (res.status === 401) {
      window.location.href = '/html/index2.html';
      return;
    }

    if (!res.ok) {
      throw new Error('Erro ao carregar membros.');
    }

    const membros = await res.json();

    grid.innerHTML = '';

    if (!membros.length) {
      grid.innerHTML = estadoMsg(
        'Nenhum membro cadastrado. <a href="/html/membros.html">Adicionar membros</a>'
      );
      return;
    }

    membros.forEach((m) => {
      const partesNome = String(m.nome || '').trim().split(/\s+/);

      const item = document.createElement('div');

      item.className = 'membro-item';
      item.dataset.id = m.id;

      item.innerHTML = `
        <div class="membro-avatar"><i>${SVG_USER}</i></div>
        <div class="membro-nome"></div>
        <div class="membro-sobrenome"></div>
      `;

      item.querySelector('.membro-nome').textContent = partesNome[0] || '';
      item.querySelector('.membro-sobrenome').textContent = partesNome.slice(1).join(' ');

      item.addEventListener('click', () => {
        document.querySelectorAll('.membro-item').forEach((el) => {
          el.classList.remove('selecionado');
        });

        item.classList.add('selecionado');

        estado.membroId = m.id;
        estado.membroNome = m.nome;

        btnContinuar.disabled = false;
      });

      grid.appendChild(item);
    });

  } catch (err) {
    grid.innerHTML = estadoMsg('Erro ao carregar membros.', true);
  }
}

function fecharModal() {
  document.getElementById('modal-overlay')?.classList.remove('aberto');
}

function confirmarMembro() {
  if (!estado.membroId) return;

  fecharModal();
  mostrarAgendamento();
}


// =====================================================
// TELAS E NAVEGAÇÃO
// =====================================================

function mostrarAgendamento() {
  document.getElementById('tela-inicio').style.display = 'none';
  document.getElementById('tela-agendamento').style.display = '';

  irParaEtapa(1);
}

function restaurarEtapa3() {
  const etapa3 = document.getElementById('etapa-3');

  if (!etapa3) return;

  etapa3.innerHTML = ETAPA3_HTML;
  etapa3.style.display = 'none';
}

function voltarInicio() {
  document.getElementById('tela-inicio').style.display = '';
  document.getElementById('tela-agendamento').style.display = 'none';

  estado.ubsSelecionada = null;
  estado.dataSelecionada = null;
  estado.horarioSelecionado = null;

  restaurarEtapa3();

  const header = document.getElementById('steps-header');

  if (header) {
    header.dataset.progress = '1';
  }

  document.querySelectorAll('.step-tab').forEach((tab) => {
    const n = Number(tab.dataset.step);

    tab.classList.toggle('done', n === 0);
    tab.classList.remove('active');
  });

  const btnContinuarUBS = document.getElementById('btn-continuar-ubs');

  if (btnContinuarUBS) {
    btnContinuarUBS.disabled = true;
  }

  const btnContinuarEtapa2 = document.querySelector('#etapa-2 #btn-ir-etapa3');

  if (btnContinuarEtapa2) {
    btnContinuarEtapa2.disabled = true;
  }

  atualizarResumos();
}

function irParaEtapa(num) {
  const etapa = document.getElementById(`etapa-${num}`);

  if (!etapa) return;

  if (num === 2 && !estado.ubsSelecionada) {
    mostrarErro('Selecione e confirme uma UBS para continuar.');
    return;
  }

  if (num === 3) {
    if (!estado.ubsSelecionada) {
      mostrarErro('Selecione uma UBS.');
      return;
    }

    if (!estado.dataSelecionada || !estado.horarioSelecionado) {
      mostrarErro('Selecione uma data e um horário.');
      return;
    }
  }

  const header = document.getElementById('steps-header');

  if (header) {
    header.dataset.progress = String(num + 1);
  }

  document.querySelectorAll('.step-tab').forEach((tab) => {
    const n = Number(tab.dataset.step);

    tab.classList.toggle('active', n === num);
    tab.classList.toggle('done', n < num);
  });

  document.querySelectorAll('.etapa').forEach((e) => {
    e.style.display = 'none';
  });

  etapa.style.display = '';

  if (num === 1) renderUBS();
  if (num === 2) renderEtapa2();
  if (num === 3) renderConfirmacao();
}

function marcarAgendamentoConcluido() {
  const header = document.getElementById('steps-header');

  if (header) {
    header.dataset.progress = '4';
  }

  document.querySelectorAll('.step-tab').forEach((tab) => {
    tab.classList.remove('active');
    tab.classList.add('done');
  });
}


// =====================================================
// ETAPA 1 — SELECIONAR UBS
// =====================================================

async function renderUBS() {
  const grid = document.getElementById('ubs-grid');
  const btnContinuar = document.getElementById('btn-continuar-ubs');

  if (!grid) return;

  if (btnContinuar) {
    btnContinuar.disabled = !estado.ubsSelecionada;
  }

  atualizarResumos();

  grid.innerHTML = estadoMsg('Carregando UBS...');

  try {
    const res = await fetch(`${API}/ubs?especialidade_id=${estado.especialidadeId}`);

    if (!res.ok) {
      throw new Error('Erro ao carregar UBS.');
    }

    const lista = await res.json();

    grid.innerHTML = '';

    if (!lista.length) {
      grid.innerHTML = estadoMsg('Nenhuma UBS encontrada para essa especialidade.');
      return;
    }

    lista.forEach((ubs, idx) => {
      const card = document.createElement('div');

      card.className = 'ubs-card';

      if (estado.ubsSelecionada?.id === ubs.id) {
        card.classList.add('selecionada');
      }

      card.innerHTML = `
        <div class="ubs-card-header">
          <span class="ubs-nome">${esc(ubs.nome)}</span>

          ${idx === 0 ? '<span class="badge-proxima">MAIS PRÓXIMA</span>' : ''}
        </div>

        <p class="ubs-endereco">
          ${esc(ubs.endereco || 'Endereço não informado')}
        </p>

        <div class="ubs-actions">
          <button type="button" class="btn-mapa">
            <i class="fa-solid fa-location-dot"></i>
            Ver no mapa
          </button>

          <button type="button" class="btn-confirmar-ubs">
            Confirmar
          </button>
        </div>
      `;

      card.querySelector('.btn-confirmar-ubs').addEventListener('click', () => {
        estado.ubsSelecionada = ubs;
        estado.dataSelecionada = null;
        estado.horarioSelecionado = null;

        document.querySelectorAll('.ubs-card').forEach((c) => {
          c.classList.remove('selecionada');
        });

        card.classList.add('selecionada');

        if (btnContinuar) {
          btnContinuar.disabled = false;
        }

        atualizarResumos();
      });

      card.querySelector('.btn-mapa').addEventListener('click', () => {
        const q = encodeURIComponent(ubs.endereco || ubs.nome);

        window.open(
          `https://www.google.com/maps/search/?api=1&query=${q}`,
          '_blank'
        );
      });

      grid.appendChild(card);
    });

  } catch (err) {
    grid.innerHTML = estadoMsg('Erro ao carregar UBS.', true);
  }
}


// =====================================================
// ETAPA 2 — DATA E HORÁRIO
// =====================================================

function renderEtapa2() {
  const ubs = estado.ubsSelecionada;

  if (!ubs) {
    irParaEtapa(1);
    return;
  }

  document.getElementById('ubs-detalhe').innerHTML = `
    <div class="ubs-foto ubs-foto--vazia">
      <i class="fa-solid fa-hospital" aria-hidden="true"></i>
    </div>

    <div>
      <div class="ubs-info-titulo">${esc(ubs.nome)}</div>

      <div class="ubs-info-label">Endereço</div>
      <div class="ubs-info-val">${esc(ubs.endereco || '—')}</div>

      <div class="ubs-info-label">Horário de funcionamento</div>
      <div class="ubs-info-val">${esc(ubs.funcionamento || '—')}</div>
    </div>
  `;

  atualizarResumos();
  renderCalendario();
  carregarHorarios();
}

async function carregarHorarios() {
  const lista = document.getElementById('horarios-lista');

  if (!lista) return;

  if (!estado.dataSelecionada) {
    lista.innerHTML = horariosMsg(
      'fa-regular fa-calendar',
      'Selecione uma data para visualizar os horários.'
    );

    atualizarBtnEtapa3();
    return;
  }

  lista.innerHTML = horariosMsg('fa-regular fa-clock', 'Carregando horários...');

  const dataISO = formatarDataISO(estado.dataSelecionada);

  try {
    const res = await fetch(
      `${API}/horarios?ubs_id=${estado.ubsSelecionada.id}&especialidade_id=${estado.especialidadeId}&data=${dataISO}`
    );

    if (!res.ok) {
      throw new Error('Erro ao carregar horários.');
    }

    const horarios = await res.json();

    lista.innerHTML = '';

    if (!horarios.length) {
      lista.innerHTML = horariosMsg(
        'fa-regular fa-calendar-xmark',
        'Nenhum horário disponível nesta data.'
      );

      estado.horarioSelecionado = null;
      atualizarBtnEtapa3();
      return;
    }

    if (!horarios.includes(estado.horarioSelecionado)) {
      estado.horarioSelecionado = null;
    }

    horarios.forEach((h) => {
      const btn = document.createElement('button');

      btn.type = 'button';
      btn.className = 'btn-horario';
      btn.textContent = h;

      if (estado.horarioSelecionado === h) {
        btn.classList.add('selecionado');
      }

      btn.addEventListener('click', () => {
        estado.horarioSelecionado = h;

        document.querySelectorAll('.btn-horario').forEach((b) => {
          b.classList.remove('selecionado');
        });

        btn.classList.add('selecionado');

        atualizarBtnEtapa3();
      });

      lista.appendChild(btn);
    });

  } catch (err) {
    lista.innerHTML = horariosMsg(
      'fa-solid fa-triangle-exclamation',
      'Erro ao carregar horários.'
    );

    estado.horarioSelecionado = null;
  }

  atualizarBtnEtapa3();
}


// =====================================================
// BOTÃO DE AVANÇAR PARA CONFIRMAÇÃO
// =====================================================

function atualizarBtnEtapa3() {
  const btn = document.querySelector('#etapa-2 #btn-ir-etapa3');

  if (btn) {
    btn.disabled = !(
      estado.ubsSelecionada &&
      estado.dataSelecionada &&
      estado.horarioSelecionado
    );
  }

  atualizarResumos();
}


// =====================================================
// CALENDÁRIO
// =====================================================

function renderCalendario() {
  const meses = [
    'Janeiro', 'Fevereiro', 'Março',
    'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro',
    'Outubro', 'Novembro', 'Dezembro'
  ];

  const titulo = document.getElementById('cal-mes-ano');
  const container = document.getElementById('cal-dias');

  if (!titulo || !container) return;

  titulo.textContent = `${meses[calData.getMonth()]} ${calData.getFullYear()}`;

  container.innerHTML = '';

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const primeiroDia = new Date(calData.getFullYear(), calData.getMonth(), 1).getDay();
  const totalDias = new Date(calData.getFullYear(), calData.getMonth() + 1, 0).getDate();

  for (let i = 0; i < primeiroDia; i++) {
    const vazio = document.createElement('div');

    vazio.className = 'cal-dia vazio';

    container.appendChild(vazio);
  }

  for (let d = 1; d <= totalDias; d++) {
    const data = new Date(calData.getFullYear(), calData.getMonth(), d);

    const btn = document.createElement('div');

    btn.className = 'cal-dia';
    btn.textContent = d;

    const diaSemana = data.getDay();

    const passado = data < hoje;
    const fimSemana = diaSemana === 0 || diaSemana === 6;

    if (passado || fimSemana) {
      btn.classList.add('passado');
    } else {
      if (data.toDateString() === hoje.toDateString()) {
        btn.classList.add('hoje');
      }

      if (estado.dataSelecionada?.toDateString() === data.toDateString()) {
        btn.classList.add('selecionado');
      }

      btn.addEventListener('click', () => {
        estado.dataSelecionada = data;
        estado.horarioSelecionado = null;

        atualizarBtnEtapa3();

        renderCalendario();
        carregarHorarios();
      });
    }

    container.appendChild(btn);
  }
}

document.getElementById('cal-prev')?.addEventListener('click', () => {
  calData.setMonth(calData.getMonth() - 1);
  renderCalendario();
});

document.getElementById('cal-next')?.addEventListener('click', () => {
  calData.setMonth(calData.getMonth() + 1);
  renderCalendario();
});


// =====================================================
// ETAPA 3 — REVISÃO DO AGENDAMENTO
// =====================================================

function detalhesConsultaHTML() {
  const d = estado.dataSelecionada;

  return `
    <h3>
      <i class="fa-regular fa-calendar-check" aria-hidden="true"></i>
      Detalhes da consulta
    </h3>

    <div class="detalhe-item">
      <div class="detalhe-label">Paciente</div>
      <div class="detalhe-valor">${esc(estado.membroNome || '—')}</div>
    </div>

    <div class="detalhe-item">
      <div class="detalhe-label">Unidade</div>
      <div class="detalhe-valor">${esc(estado.ubsSelecionada?.nome || '—')}</div>
    </div>

    <div class="detalhe-item">
      <div class="detalhe-label">Especialidade</div>
      <div class="detalhe-valor">${esc(estado.especialidadeNome || '—')}</div>
    </div>

    <div class="detalhe-item">
      <div class="detalhe-label">Data</div>
      <div class="detalhe-valor">${d ? formatarDataExtenso(d) : '—'}</div>
    </div>

    <div class="detalhe-item">
      <div class="detalhe-label">Horário</div>
      <div class="detalhe-valor">${esc(estado.horarioSelecionado || '—')}</div>
    </div>
  `;
}

function renderConfirmacao() {
  const alvo = document.getElementById('confirmacao-detalhes');

  if (alvo) {
    alvo.innerHTML = detalhesConsultaHTML();
  }

  const btnConfirmar = document.getElementById('btn-confirmar-agendamento');

  if (btnConfirmar) {
    btnConfirmar.disabled = false;
    btnConfirmar.textContent = 'Confirmar agendamento';
    btnConfirmar.onclick = confirmarAgendamento;
  }
}


// =====================================================
// FINALIZAR AGENDAMENTO
// =====================================================

async function confirmarAgendamento() {
  const btn = document.getElementById('btn-confirmar-agendamento');

  if (
    !estado.membroId ||
    !estado.ubsSelecionada ||
    !estado.dataSelecionada ||
    !estado.horarioSelecionado
  ) {
    mostrarErro('Confira os dados antes de confirmar o agendamento.');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Aguarde...';

  const dataISO = formatarDataISO(estado.dataSelecionada);

  try {
    const res = await fetch(API, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },

      body: JSON.stringify({
        membro_id: estado.membroId,
        ubs_id: estado.ubsSelecionada.id,
        especialidade_id: estado.especialidadeId,
        data: dataISO,
        hora: estado.horarioSelecionado
      })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.erro || 'Erro ao realizar agendamento.');
    }

    marcarAgendamentoConcluido();
    carregarConsultas();

    document.getElementById('etapa-3').innerHTML = `
      <div class="confirmacao-box">

        <div class="confirmacao-sucesso">
          <h2>
            Confirmação recebida!
            <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
          </h2>

          <p>
            Estamos felizes em atendê-lo(a) e aguardamos você
            na data e horário agendados. Caso precise de alguma
            informação adicional ou queira reagendar, entre em
            contato com nossa equipe.
          </p>
        </div>

        <div class="confirmacao-bottom">

          <div class="confirmacao-detalhes">
            ${detalhesConsultaHTML()}
          </div>

          <aside class="proximos-passos">
            <h4>
              <i class="ti ti-bell" aria-hidden="true"></i>
              Próximos passos
            </h4>

            <ul>
              <li>
                <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                <span>Chegue com 15 minutos de antecedência.</span>
              </li>

              <li>
                <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                <span>Leve seu RG ou documento com foto.</span>
              </li>

              <li>
                <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                <span>Leve laudos anteriores, se possuir.</span>
              </li>

              <li>
                <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                <span>Caso não possa comparecer, entre em contato para cancelar.</span>
              </li>
            </ul>
          </aside>

        </div>
      </div>

      <div class="step-actions">
        <button type="button" class="btn-voltar" onclick="voltarInicio()">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
          Voltar ao início
        </button>
      </div>
    `;

  } catch (err) {
    btn.disabled = false;
    btn.textContent = 'Confirmar agendamento';

    mostrarErro(err.message || 'Erro de conexão com o servidor.');
  }
}


// =====================================================
// EVENTOS INICIAIS
// =====================================================

document.getElementById('modal-overlay')?.addEventListener('click', (e) => {
  if (e.target === document.getElementById('modal-overlay')) {
    fecharModal();
  }
});

document.querySelectorAll('.specialty-item').forEach((item) => {
  item.addEventListener('click', () => {
    abrirModal(item.dataset.especialidade, item.dataset.id);
  });
});


// =====================================================
// CONSULTAS MARCADAS (lista da conta logada)
// =====================================================

// Status do banco -> como aparece na tela (classe do CSS + texto)
const STATUS_VISUAL = {
  em_processo:         { classe: 'processo',  texto: 'Em processo' },
  agendada:            { classe: 'agendada',  texto: 'Agendada' },
  pedido_cancelamento: { classe: 'pendente',  texto: 'Cancelamento solicitado' },
  cancelada:           { classe: 'cancelada', texto: 'Cancelada' },
  concluida:           { classe: 'agendada',  texto: 'Concluída' },
};

// Botões de cada situação
const ACOES_POR_SITUACAO = {
  processo:  [['Detalhar', ''], ['Ver dados enviados', '']],
  agendada:  [['Detalhar', ''], ['Ver PDF', 'primary'], ['Baixar PDF', '']],
  cancelada: [['Detalhar', ''], ['Remarcar', 'primary']],
  pendente:  [['Detalhar', '']],
};

// Em quais status o paciente ainda pode cancelar
const PODE_CANCELAR = ['em_processo', 'agendada'];

// Aceita "2026-12-25" ou "2026-12-25T03:00:00.000Z" e devolve DD/MM/AAAA
function formatarDataBR(valor) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(valor || ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '--';
}

// Consultas do titular vêm sem nome de membro; busca o nome no perfil
async function buscarNomeTitular() {
  try {
    const res = await fetch('/api/perfil');
    if (!res.ok) return null;
    const u = await res.json();
    return u.nome || null;
  } catch {
    return null;
  }
}

function criarCardConsulta(c, nomeTitular) {
  const visual = STATUS_VISUAL[c.status] || STATUS_VISUAL.em_processo;
  const paciente = c.membro_nome || nomeTitular || 'Titular';
  const hora = String(c.hora || '').slice(0, 5) || '--';

  const acoes = [...ACOES_POR_SITUACAO[visual.classe]];
  if (PODE_CANCELAR.includes(c.status)) {
    acoes.push(['Cancelar consulta', 'btn-cancelar-consulta']);
  }

  const card = document.createElement('article');
  card.className = 'doc-card';
  card.dataset.situacao = visual.classe;
  card.dataset.id = c.id;

  card.innerHTML = `
    <div class="doc-info">
      <h4>${esc(paciente)}</h4>
      <p>${esc(c.especialidade_nome)} • Data: ${formatarDataBR(c.data)} • Horário: ${hora} • <span class="situacao-texto ${visual.classe}">${visual.texto}</span></p>
    </div>
    <div class="doc-acoes">
      ${acoes.map(([texto, extra]) => `<button type="button" class="btn-doc ${extra}">${texto}</button>`).join('')}
    </div>
  `;

  return card;
}

// silencioso = true: atualização automática (não pisca "Carregando" e
// não apaga a lista se a rede falhar)
async function carregarConsultas(silencioso) {
  const lista = document.getElementById('lista-documentos');
  const contador = document.getElementById('dados-contador');

  if (!lista) return;

  if (!silencioso) {
    lista.innerHTML = `
      <div class="estado-vazio"><p>Carregando consultas...</p></div>
    `;
  }

  try {
    const res = await fetch(API);

    if (res.status === 401) {
      window.location.href = '/html/index2.html';
      return;
    }

    if (!res.ok) {
      throw new Error('Erro ao carregar consultas.');
    }

    const consultas = await res.json();

    const nomeTitular = consultas.some((c) => !c.membro_nome)
      ? await buscarNomeTitular()
      : null;

    lista.innerHTML = '';

    if (!consultas.length) {
      lista.innerHTML = `
        <div class="estado-vazio">
          <h4>Sem consultas marcadas!</h4>
          <p>Escolha uma especialidade acima para agendar sua primeira consulta.</p>
        </div>
      `;
    } else {
      consultas.forEach((c) => lista.appendChild(criarCardConsulta(c, nomeTitular)));
    }

    if (contador) {
      contador.textContent = `${consultas.length} consulta(s) encontrada(s)`;
    }

  } catch (err) {
    if (silencioso) return;

    lista.innerHTML = `
      <div class="estado-vazio">
        <h4>Erro ao carregar consultas</h4>
        <p>Tente recarregar a página.</p>
      </div>
    `;

    if (contador) {
      contador.textContent = '0 consulta(s) encontrada(s)';
    }
  }
}

// Cancelar consulta (delegação: funciona mesmo com a lista recriada)
document.getElementById('lista-documentos')?.addEventListener('click', async (e) => {
  const btn = e.target.closest('.btn-cancelar-consulta');
  if (!btn) return;

  const id = btn.closest('.doc-card')?.dataset.id;
  if (!id || !confirm('Deseja cancelar esta consulta?')) return;

  btn.disabled = true;

  try {
    const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) throw new Error(data.erro || 'Erro ao cancelar consulta.');

    await carregarConsultas(true);
  } catch (err) {
    alert(err.message);
    btn.disabled = false;
  }
});

carregarConsultas();

// Mudanças feitas pela UBS aparecem sozinhas
setInterval(() => {
  if (!document.hidden) carregarConsultas(true);
}, 20000);