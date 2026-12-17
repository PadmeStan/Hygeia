// Consultas marcadas do usuário logado na Home (dashboard.html)
console.log('[consultasHome] carregado');

(() => {
  const API = '/api/consultas';

  function iniciar() {
    const lista = document.getElementById('lista-documentos');
    const contador = document.getElementById('dados-contador');

    if (!lista) {
      console.error('[consultasHome] #lista-documentos não encontrado');
      return;
    }

    const STATUS_VISUAL = {
      em_processo:         { classe: 'processo',  texto: 'Em processo' },
      agendada:            { classe: 'agendada',  texto: 'Agendada' },
      pedido_cancelamento: { classe: 'pendente',  texto: 'Cancelamento solicitado' },
      cancelada:           { classe: 'cancelada', texto: 'Cancelada' },
      concluida:           { classe: 'agendada',  texto: 'Concluída' },
    };

    const ACOES = {
      processo:  [['Detalhar', ''], ['Ver dados enviados', '']],
      agendada:  [['Detalhar', ''], ['Ver PDF', 'primary'], ['Baixar PDF', '']],
      cancelada: [['Detalhar', ''], ['Remarcar', 'primary']],
      pendente:  [['Detalhar', '']],
    };

    const esc = (v) =>
      String(v ?? '').replace(/[&<>"']/g, (c) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const dataBR = (v) => {
      const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || ''));
      return m ? `${m[3]}/${m[2]}/${m[1]}` : '--';
    };

    async function nomeTitular() {
      try {
        const r = await fetch('/api/perfil');
        if (!r.ok) return null;
        return (await r.json()).nome || null;
      } catch { return null; }
    }

    function card(c, titular) {
      const v = STATUS_VISUAL[c.status] || STATUS_VISUAL.em_processo;
      const el = document.createElement('article');
      el.className = 'doc-card';
      el.dataset.situacao = v.classe;
      el.dataset.id = c.id;
      el.innerHTML = `
        <div class="doc-info">
          <h4>${esc(c.membro_nome || titular || 'Titular')}</h4>
          <p>${esc(c.especialidade_nome)} • Data: ${dataBR(c.data)} • Horário: ${esc(String(c.hora || '').slice(0, 5) || '--')} • <span class="situacao-texto ${v.classe}">${v.texto}</span></p>
        </div>
        <div class="doc-acoes">
          ${(ACOES[v.classe] || [['Detalhar', '']])
            .map(([t, x]) => `<button type="button" class="btn-doc ${x}">${t}</button>`).join('')}
        </div>`;
      return el;
    }

    async function carregar(silencioso) {
      if (!silencioso) {
        lista.innerHTML = '<div class="estado-vazio"><p>Carregando consultas...</p></div>';
      }

      try {
        const res = await fetch(API);
        console.log('[consultasHome] GET', API, '->', res.status);

        if (res.status === 401) {
          lista.innerHTML = '<div class="estado-vazio"><h4>Sessão expirada</h4><p>Faça login novamente.</p></div>';
          return;
        }
        if (!res.ok) throw new Error('HTTP ' + res.status);

        const consultas = await res.json();
        const titular = consultas.some((c) => !c.membro_nome) ? await nomeTitular() : null;

        lista.innerHTML = '';

        if (!consultas.length) {
          lista.innerHTML = '<div class="estado-vazio"><h4>Sem consultas marcadas!</h4><p>Vá em Consultas e escolha uma especialidade.</p></div>';
        } else {
          consultas.forEach((c) => lista.appendChild(card(c, titular)));
        }

        if (contador) contador.textContent = `${consultas.length} consulta(s) encontrada(s)`;
      } catch (err) {
        console.error('[consultasHome]', err);
        if (silencioso) return;
        lista.innerHTML = `<div class="estado-vazio"><h4>Erro ao carregar consultas</h4><p>${esc(err.message)}</p></div>`;
      }
    }

    carregar();
    setInterval(() => { if (!document.hidden) carregar(true); }, 20000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();