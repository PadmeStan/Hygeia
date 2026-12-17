console.log('[membrosHome] carregado');

(() => {
  function iniciar() {
    const grid = document.querySelector('.card-membros .membros-grid');
    if (!grid) {
      console.error('[membrosHome] .card-membros .membros-grid não encontrado');
      return;
    }

    // Botão "+" do card leva para a tela de membros
    const btnAdd = document.querySelector('.card-membros .btn-add-circle');
    if (btnAdd) {
      btnAdd.addEventListener('click', () => {
        window.location.href = '/html/membros.html';
      });
    }

    // "Maria da Silva Souza" -> "MS"
    function iniciais(nome) {
      const partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
      if (!partes.length) return '?';
      const primeira = partes[0][0];
      const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
      return (primeira + ultima).toUpperCase();
    }

    function criarItem(m) {
      const partes = String(m.nome || '').trim().split(/\s+/).filter(Boolean);

      const item = document.createElement('div');
      item.className = 'membro-item';
      item.dataset.id = m.id;

      const avatar = document.createElement('div');
      avatar.className = 'membro-avatar';
      avatar.textContent = iniciais(m.nome);

      // textContent: nomes com < > & não viram HTML
      const nome = document.createElement('span');
      nome.className = 'membro-nome';
      nome.appendChild(document.createTextNode(partes[0] || ''));
      if (partes.length > 1) {
        nome.appendChild(document.createElement('br'));
        nome.appendChild(document.createTextNode(partes.slice(1).join(' ')));
      }

      item.append(avatar, nome);
      return item;
    }

    async function carregar() {
      try {
        const res = await fetch('/api/consultas/membros');
        console.log('[membrosHome] GET /api/consultas/membros ->', res.status);

        if (res.status === 401) {
          window.location.href = '/html/index2.html';
          return;
        }
        if (!res.ok) throw new Error('HTTP ' + res.status);

        const lista = await res.json();

        // Evita duplicar o titular caso exista também em membros_familia
        const temTitular = lista.some((m) => String(m.id).startsWith('u_'));
        const membros = lista.filter(
          (m) => !(temTitular && m.tipo === 'Titular' && !String(m.id).startsWith('u_'))
        );

        grid.innerHTML = '';

        if (!membros.length) {
          const vazio = document.createElement('p');
          vazio.textContent = 'Nenhum membro cadastrado.';
          grid.appendChild(vazio);
          return;
        }

        membros.forEach((m) => grid.appendChild(criarItem(m)));
      } catch (err) {
        console.error('[membrosHome]', err);
      }
    }

    carregar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();