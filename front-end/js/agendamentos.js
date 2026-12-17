// Painel 1.2 Agendamentos (HYGÉIA) — tudo lido/gravado no banco via /api/ubs/agendamentos
const API_UBS = "/api/ubs/agendamentos";

const STATUS_LABEL = {
  em_processo: "Em processo",
  agendada: "Agendada",
  pedido_cancelamento: "Pedido de cancelamento",
  cancelada: "Cancelada",
  concluida: "Concluída"
};
const STATUS_KEY = Object.fromEntries(Object.entries(STATUS_LABEL).map(([k, v]) => [v, k]));

// Dados vindos do banco (valores crus; o escape é feito ao montar o HTML)
let agendaData = [];        // só a semana atual, sem canceladas
let solicitacoesData = [];  // todas as consultas da UBS
let profissionaisUbs = [];  // profissionais da UBS

let filtroStatusSolicitacao = "Todas";

// Referências DOM
const tabelaAgendaBody = document.getElementById("tabelaAgendaBody");
const tabelaSolicitacoesBody = document.getElementById("tabelaSolicitacoesBody");
const filtroTexto = document.getElementById("filtroTexto");
const filtroMedico = document.getElementById("filtroMedico");
const filtroDia = document.getElementById("filtroDia");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");

// ---------- Utilitários ----------
function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function showToast(mensagem) {
  const toast = document.getElementById("toast");
  toast.textContent = mensagem;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 3200);
}

function getBadgeClass(status) {
  if (status === "Agendada") return "agendada";
  if (status === "Concluída") return "confirmada";
  if (status === "Em processo") return "processo";
  return "cancelamento"; // Cancelada e Pedido de cancelamento
}

function aplicarMascaraCpf(input) {
  let v = input.value.replace(/\D/g, "").slice(0, 11);
  v = v.replace(/(\d{3})(\d)/, "$1.$2");
  v = v.replace(/(\d{3})(\d)/, "$1.$2");
  v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  input.value = v;
}

function formatarCpf(v) {
  const d = String(v || "").replace(/\D/g, "");
  return d.length === 11 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") : "—";
}

function hojeISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function chamarApi(url, opcoes) {
  const res = await fetch(url, opcoes);
  if (res.status === 401) {
    window.location.href = "/html/index2.html"; // ajuste para a sua tela de login da UBS
    throw new Error("Sessão expirada.");
  }
  const dados = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(dados.erro || "Erro na requisição.");
  return dados;
}

// Opções de situação para edição. "Pedido de cancelamento" nunca é escolhível:
// só aparece (bloqueado) quando o paciente já pediu o cancelamento.
function opcoesSituacao(atual) {
  const escolhiveis = ["Em processo", "Agendada", "Cancelada"];
  let html = "";

  if (!escolhiveis.includes(atual)) {
    html += `<option value="${esc(atual)}" selected disabled>${esc(atual)}</option>`;
  }

  html += escolhiveis
    .map((s) => `<option value="${s}" ${atual === s ? "selected" : ""}>${s}</option>`)
    .join("");

  return html;
}

// ---------- Ajustes de texto sem mexer no HTML ----------
// "Confirmadas" agora é "Agendadas" e a aba separada de pedido de cancelamento some
// (os pedidos aparecem na aba "Canceladas").
(function ajustarTextos() {
  const kpi = document.getElementById("kpiConfirmadas");
  const rotulo = kpi && kpi.parentElement.querySelector(".kpi-label");
  if (rotulo) rotulo.textContent = "Agendadas";

  const abaPedido = document.querySelector('#tabsSolicitacoes [data-status="Pedido de cancelamento"]');
  if (abaPedido) abaPedido.style.display = "none";
})();

// Cabeçalho com a UBS e a matrícula de quem está logado
async function preencherCabecalho() {
  try {
    const f = await chamarApi("/api/funcionarios/me");
    const span = document.querySelector(".ubs-subtitle span");
    if (span) {
      span.innerHTML = `${esc(f.nome)} — Paço do Lumiar <strong>(usuário:${esc(f.matricula)})</strong>`;
    }
  } catch (err) {
    console.error(err);
  }
}

// ---------- KPIs (calculados dos dados do banco) ----------
function atualizarKPIs() {
  const total = agendaData.length; // consultas da semana atual
  const emProcesso = solicitacoesData.filter((s) => s.status === "Em processo").length;
  const agendadas = solicitacoesData.filter((s) => s.status === "Agendada").length;
  const cancelamentos = solicitacoesData.filter(
    (s) => s.status === "Pedido de cancelamento" || s.status === "Cancelada"
  ).length;

  document.getElementById("kpiTotal").textContent = total;
  document.getElementById("kpiConfirmadas").textContent = agendadas;
  document.getElementById("kpiProcesso").textContent = emProcesso;
  document.getElementById("kpiCancelamentos").textContent = cancelamentos;
}

// ---------- Renderização da Agenda ----------
function renderAgenda() {
  const texto = filtroTexto.value.trim().toLowerCase();
  const medico = filtroMedico.value;
  const dia = filtroDia.value;

  const filtrados = agendaData.filter((item) => {
    const matchTexto =
      !texto ||
      item.paciente.toLowerCase().includes(texto) ||
      item.profissional.toLowerCase().includes(texto) ||
      item.cpf.includes(texto);
    const matchMedico = !medico || item.profissional === medico;
    const matchDia = !dia || item.data === dia;
    return matchTexto && matchMedico && matchDia;
  });

  atualizarKPIs();

  if (filtrados.length === 0) {
    tabelaAgendaBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; padding: 24px; color: #4b6593;">
          Nenhuma consulta na agenda desta semana para os filtros selecionados.
        </td>
      </tr>`;
    return;
  }

  tabelaAgendaBody.innerHTML = filtrados
    .map(
      (item) => `
      <tr>
        <td class="cell-strong">${esc(item.data)} &bull; ${esc(item.hora)}</td>
        <td>
          <span class="cell-strong">${esc(item.paciente)}</span>
          <span class="cell-sub">CPF: ${esc(item.cpf)}</span>
        </td>
        <td>${esc(item.profissional)}</td>
        <td>${esc(item.especialidade)}</td>
        <td><span class="code-chip">${esc(item.codigo)}</span></td>
        <td>
          <span class="badge ${getBadgeClass(item.status)}">
            <span class="badge-dot"></span>${esc(item.status)}
          </span>
        </td>
        <td class="text-right">
          <div class="action-group">
            <button type="button" class="icon-btn" title="Comprovante PDF (código 4 dígitos)" onclick="abrirComprovante(${item.id})">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </button>
            <button type="button" class="icon-btn whatsapp" title="Avisar mudança via WhatsApp (48h)" onclick="enviarWhatsApp(${item.id})">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
              </svg>
            </button>
            <button type="button" class="icon-btn" title="Editar status" onclick="abrirEdicaoAgenda(${item.id})">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
          </div>
        </td>
      </tr>`
    )
    .join("");
}

// ---------- Renderização das Solicitações ----------
function renderSolicitacoes() {
  // A aba "Canceladas" inclui os pedidos de cancelamento
  const filtradas =
    filtroStatusSolicitacao === "Todas"
      ? solicitacoesData
      : filtroStatusSolicitacao === "Cancelada"
        ? solicitacoesData.filter((s) => s.status === "Cancelada" || s.status === "Pedido de cancelamento")
        : solicitacoesData.filter((s) => s.status === filtroStatusSolicitacao);

  const badgeSol = document.getElementById("badgeSolicitacoes");
  if (badgeSol) {
    badgeSol.textContent = `${filtradas.length} ${filtradas.length === 1 ? "solicitação" : "solicitações"}`;
  }

  atualizarKPIs();

  if (filtradas.length === 0) {
    tabelaSolicitacoesBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center; padding: 20px; color: #4b6593;">
          Nenhuma solicitação nesta categoria.
        </td>
      </tr>`;
    return;
  }

  tabelaSolicitacoesBody.innerHTML = filtradas
    .map(
      (sol) => `
      <tr>
        <td class="cell-strong">${esc(sol.paciente)}</td>
        <td>${esc(sol.procedimento)}</td>
        <td>${esc(sol.dataPedido)}</td>
        <td>
          <span class="badge ${getBadgeClass(sol.status)}">
            <span class="badge-dot"></span>${esc(sol.status)}
          </span>
        </td>
        <td class="text-right">
          <div class="action-group">
            <button type="button" class="icon-btn whatsapp" title="Notificar paciente via WhatsApp" onclick="enviarWhatsAppSolicitacao(${sol.id})">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
              </svg>
            </button>
            <button type="button" class="icon-btn" title="Atualizar solicitação" onclick="abrirEdicaoSolicitacao(${sol.id})">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
          </div>
        </td>
      </tr>`
    )
    .join("");
}

// ---------- Carregar do banco ----------
function preencherSelect(sel, valores, rotuloTodos) {
  const atual = sel.value;
  sel.innerHTML =
    `<option value="">${rotuloTodos}</option>` +
    valores.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join("");
  sel.value = valores.includes(atual) ? atual : "";
}

async function carregarAgendamentos() {
  try {
    if (!profissionaisUbs.length) {
      profissionaisUbs = await chamarApi(`${API_UBS}/profissionais`);
    }

    const lista = await chamarApi(API_UBS);

    const todas = lista.map((c) => ({
      id: c.id,
      dataISO: c.data_iso,
      data: c.data_br,
      hora: c.hora_hm,
      paciente: c.paciente_nome,
      cpf: formatarCpf(c.paciente_cpf),
      profissional: c.profissional_nome || "A definir",
      profissionalId: c.profissional_id,
      especialidade: c.especialidade_nome,
      especialidadeId: c.especialidade_id,
      procedimento: "Consulta — " + c.especialidade_nome,
      dataPedido: c.criado_br,
      status: STATUS_LABEL[c.status] || "Em processo",
      codigo: c.codigo || "----",
      naSemana: Number(c.na_semana) === 1
    }));

    // Agenda da semana: só semana atual e sem canceladas (já vêm ordenadas por data/hora)
    agendaData = todas.filter((c) => c.naSemana && c.status !== "Cancelada");
    solicitacoesData = todas;

    preencherSelect(filtroMedico, [...new Set(agendaData.map((a) => a.profissional))], "Todos os médicos");
    preencherSelect(filtroDia, [...new Set(agendaData.map((a) => a.data))], "Todos os dias");

    renderAgenda();
    renderSolicitacoes();
  } catch (err) {
    console.error(err);
  }
}

// Grava no banco; o paciente vê a mudança em consultas.html
async function salvarAlteracao(id, corpo) {
  try {
    await chamarApi(`${API_UBS}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo)
    });
    await carregarAgendamentos();
    return true;
  } catch (err) {
    showToast(err.message);
    return false;
  }
}

// ---------- Modais ----------
function abrirModal(titulo, html) {
  modalTitle.textContent = titulo;
  modalBody.innerHTML = html;
  modalBackdrop.classList.add("open");
}

function fecharModal() {
  modalBackdrop.classList.remove("open");
}

document.getElementById("btnFecharModal").addEventListener("click", fecharModal);
modalBackdrop.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) fecharModal();
});

// ---------- Novo agendamento (grava no banco como "Agendada") ----------
document.getElementById("btnNovoAgendamento").addEventListener("click", async () => {
  try {
    profissionaisUbs = await chamarApi(`${API_UBS}/profissionais`);
  } catch (err) {
    showToast(err.message);
    return;
  }

  if (!profissionaisUbs.length) {
    showToast("Nenhum profissional cadastrado nesta UBS.");
    return;
  }

  abrirModal(
    "Novo Agendamento",
    `
    <form class="modal-form" id="formNovoAgendamento">
      <div class="form-group">
        <label>CPF do paciente (titular ou membro cadastrado)</label>
        <input type="text" id="novoCpf" maxlength="14" placeholder="000.000.000-00" required />
      </div>
      <div class="form-group">
        <label>Profissional</label>
        <select id="novoMedico">
          ${profissionaisUbs
            .map((p) => `<option value="${p.id}">${esc(p.nome)} — ${esc(p.especialidade_nome)}</option>`)
            .join("")}
        </select>
      </div>
      <div class="form-group">
        <label>Data e Horário</label>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <input type="date" id="novoData" min="${hojeISO()}" value="${hojeISO()}" required />
          <input type="time" id="novoHora" value="11:00" required />
        </div>
      </div>
      <button type="submit" class="btn btn-primary btn-block">Salvar e gerar código</button>
    </form>`
  );

  const novoCpfInput = document.getElementById("novoCpf");
  novoCpfInput.addEventListener("input", () => aplicarMascaraCpf(novoCpfInput));

  document.getElementById("formNovoAgendamento").addEventListener("submit", async (e) => {
    e.preventDefault();

    try {
      const r = await chamarApi(API_UBS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cpf: novoCpfInput.value,
          profissional_id: document.getElementById("novoMedico").value,
          data: document.getElementById("novoData").value,
          hora: document.getElementById("novoHora").value
        })
      });

      fecharModal();
      await carregarAgendamentos();
      showToast(`Consulta de ${r.pacienteNome} agendada! Código do comprovante: ${r.codigo}`);
    } catch (err) {
      showToast(err.message);
    }
  });
});

// ---------- Comprovante PDF ----------
window.abrirComprovante = function (id) {
  const item = agendaData.find((a) => a.id === id);
  if (!item) return;
  abrirModal(
    "Comprovante de Agendamento (PDF)",
    `
    <div class="receipt-box">
      <div><strong>Unidade:</strong> UBS HYGÉIA</div>
      <div><strong>Paciente:</strong> ${esc(item.paciente)}</div>
      <div><strong>CPF:</strong> ${esc(item.cpf)}</div>
      <div><strong>Profissional:</strong> ${esc(item.profissional)} (${esc(item.especialidade)})</div>
      <div><strong>Data / Hora:</strong> ${esc(item.data)} às ${esc(item.hora)}</div>
      <div><strong>Código para o dia da consulta:</strong> <span style="color:#0a58e6;font-weight:700;font-size:1.05rem;">${esc(item.codigo)}</span></div>
      <small style="color:#4b6593;">Apresente este comprovante e o CPF na recepção (setor de Atendimento) no dia da consulta.</small>
    </div>
    <button type="button" class="btn btn-primary btn-block" onclick="window.print()">Imprimir / Salvar PDF</button>`
  );
};

// ---------- WhatsApp (aviso visual; sem integração real) ----------
window.enviarWhatsApp = function (id) {
  const item = agendaData.find((a) => a.id === id);
  if (!item) return;
  showToast(`Aviso de mudança via WhatsApp (48h) enviado para ${item.paciente}.`);
};

window.enviarWhatsAppSolicitacao = function (id) {
  const sol = solicitacoesData.find((s) => s.id === id);
  if (!sol) return;
  showToast(`Retorno via WhatsApp enviado para ${sol.paciente} (${sol.status}).`);
};

// ---------- Edição na Agenda (status + profissional) ----------
window.abrirEdicaoAgenda = function (id) {
  const item = agendaData.find((a) => a.id === id);
  if (!item) return;

  const doEspecialidade = profissionaisUbs.filter((p) => p.especialidade_id === item.especialidadeId);
  const opcoesProf =
    `<option value="">A definir</option>` +
    doEspecialidade
      .map((p) => `<option value="${p.id}" ${item.profissionalId === p.id ? "selected" : ""}>${esc(p.nome)}</option>`)
      .join("");

  abrirModal(
    `Editar Agendamento — ${item.paciente}`,
    `
    <form class="modal-form" id="formEditarAgenda">
      <div class="form-group">
        <label>Status do Agendamento</label>
        <select id="selectStatusAgenda">${opcoesSituacao(item.status)}</select>
      </div>
      <div class="form-group">
        <label>Profissional</label>
        <select id="selectProfAgenda">${opcoesProf}</select>
      </div>
      <div class="checkbox-row">
        <input type="checkbox" id="chkWhatsApp" checked />
        <label for="chkWhatsApp">Enviar aviso via WhatsApp (48h de antecedência)</label>
      </div>
      <button type="submit" class="btn btn-primary btn-block">Atualizar e notificar</button>
    </form>`
  );

  document.getElementById("formEditarAgenda").addEventListener("submit", async (e) => {
    e.preventDefault();
    const avisar = document.getElementById("chkWhatsApp").checked;
    const prof = document.getElementById("selectProfAgenda").value;
    const novoStatus = document.getElementById("selectStatusAgenda").value;

    const corpo = { profissional_id: prof ? Number(prof) : null };
    // Só envia o status se mudou (evita regravar "Pedido de cancelamento")
    if (novoStatus !== item.status) corpo.status = STATUS_KEY[novoStatus];

    const ok = await salvarAlteracao(item.id, corpo);
    if (!ok) return;

    fecharModal();
    showToast(
      avisar
        ? `Status atualizado! Aviso via WhatsApp (48h) enviado para ${item.paciente}.`
        : "Status da consulta atualizado."
    );
  });
};

// ---------- Edição de Solicitação (status) ----------
window.abrirEdicaoSolicitacao = function (id) {
  const sol = solicitacoesData.find((s) => s.id === id);
  if (!sol) return;

  abrirModal(
    `Solicitação — ${sol.paciente}`,
    `
    <form class="modal-form" id="formEditarSol">
      <div class="form-group">
        <label>Situação do Pedido</label>
        <select id="selectStatusSol">${opcoesSituacao(sol.status)}</select>
      </div>
      <div class="checkbox-row">
        <input type="checkbox" id="chkWhatsAppSol" checked />
        <label for="chkWhatsAppSol">Notificar paciente via WhatsApp sobre o retorno</label>
      </div>
      <button type="submit" class="btn btn-primary btn-block">Salvar alteração</button>
    </form>`
  );

  document.getElementById("formEditarSol").addEventListener("submit", async (e) => {
    e.preventDefault();
    const avisar = document.getElementById("chkWhatsAppSol").checked;
    const novoStatus = document.getElementById("selectStatusSol").value;

    if (novoStatus === sol.status) {
      fecharModal();
      showToast("Nenhuma alteração feita.");
      return;
    }

    const ok = await salvarAlteracao(sol.id, { status: STATUS_KEY[novoStatus] });
    if (!ok) return;

    fecharModal();
    showToast(
      avisar
        ? `Solicitação atualizada e aviso enviado para ${sol.paciente}.`
        : "Solicitação atualizada."
    );
  });
};

// ---------- Filtros e navegação entre dias da semana ----------
filtroTexto.addEventListener("input", renderAgenda);
filtroMedico.addEventListener("change", renderAgenda);
filtroDia.addEventListener("change", renderAgenda);

function moverDia(delta) {
  const dias = [...filtroDia.options].map((o) => o.value).filter(Boolean);
  if (!dias.length) return;
  const i = dias.indexOf(filtroDia.value);
  const j = i === -1 ? (delta > 0 ? 0 : dias.length - 1) : i + delta;
  filtroDia.value = dias[j] || "";
  renderAgenda();
}

document.getElementById("btnHoje").addEventListener("click", () => {
  filtroDia.value = new Date().toLocaleDateString("pt-BR");
  if (!filtroDia.value) showToast("Nenhuma consulta na agenda de hoje.");
  renderAgenda();
});
document.getElementById("btnPrevDay").addEventListener("click", () => moverDia(-1));
document.getElementById("btnNextDay").addEventListener("click", () => moverDia(1));

document.querySelectorAll("#tabsSolicitacoes .tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#tabsSolicitacoes .tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filtroStatusSolicitacao = btn.dataset.status;
    renderSolicitacoes();
  });
});

// ---------- Inicialização ----------
preencherCabecalho();
carregarAgendamentos();
// Novos pedidos dos pacientes aparecem sozinhos
setInterval(() => {
  if (!document.hidden && !modalBackdrop.classList.contains("open")) carregarAgendamentos();
}, 15000);