// =====================================================
// PERFIL.JS — dados da conta, edição, foto de perfil e sair da conta
// =====================================================

(() => {
  'use strict';

  const GENERO_MAP = { male: 'Masculino', female: 'Feminino', other: 'Outro' };

  const digitos = (v) => String(v || '').replace(/\D/g, '');

  // ── FORMATADORES (exibição) ───────────────────────
  // Se o valor não tiver o tamanho esperado, mostra como está no banco

  function formatarCPF(v) {
    const d = digitos(v);
    return d.length === 11 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : String(v || '');
  }

  function formatarSUS(v) {
    const d = digitos(v);
    return d.length === 15 ? d.replace(/(\d{3})(\d{4})(\d{4})(\d{4})/, '$1 $2 $3 $4') : String(v || '');
  }

  function formatarCEP(v) {
    const d = digitos(v);
    return d.length === 8 ? d.replace(/(\d{5})(\d{3})/, '$1-$2') : String(v || '');
  }

  function formatarTelefone(v) {
    const d = digitos(v);
    if (d.length === 11) return d.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    if (d.length === 10) return d.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    return String(v || '');
  }

  // Aceita "1989-10-03" ou "1989-10-03T03:00:00.000Z" e devolve DD/MM/AAAA
  function formatarDataBR(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || ''));
    return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
  }

  function formatarGenero(v) {
    const chave = String(v || '').toLowerCase();
    return GENERO_MAP[chave] || String(v || '');
  }

  // ── MÁSCARAS (digitação durante a edição) ─────────

  function maskCEP(v) {
    return digitos(v).slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2');
  }

  function maskSUS(v) {
    return digitos(v).slice(0, 15)
      .replace(/(\d{3})(\d)/, '$1 $2')
      .replace(/(\d{4})(\d)/, '$1 $2')
      .replace(/(\d{4})(\d)/, '$1 $2');
  }

  function maskData(v) {
    return digitos(v).slice(0, 8)
      .replace(/(\d{2})(\d)/, '$1/$2')
      .replace(/(\d{2})(\d)/, '$1/$2');
  }

  function maskTelefone(v) {
    const d = digitos(v).slice(0, 11);

    if (d.length === 0) return '';
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;

    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  // Rótulo exibido na página -> como obter o valor
  const CAMPOS = {
    'CPF':                (u) => formatarCPF(u.cpf),
    'Gênero':             (u) => formatarGenero(u.genero),
    'CEP':                (u) => formatarCEP(u.cep),
    'Avenida/Rua':        (u) => u.rua,
    'Data de Nascimento': (u) => formatarDataBR(u.data_nascimento),
    'Cartão de SUS':      (u) => formatarSUS(u.sus),
    'Cidade':             (u) => u.cidade,
    'Número da casa':     (u) => u.numero,
    'E-mail':             (u) => u.email,
    'Telefone':           (u) => formatarTelefone(u.telefone),
    'Bairro':             (u) => u.bairro,
  };

  // Campos que podem ser editados. O CPF fica de fora de propósito (é o login).
  const EDITAVEIS = {
    'Gênero':             { chave: 'genero', tipo: 'select' },
    'CEP':                { chave: 'cep', mascara: maskCEP, maxlength: 9, modo: 'numeric' },
    'Avenida/Rua':        { chave: 'rua', maxlength: 100 },
    'Data de Nascimento': { chave: 'data_nascimento', mascara: maskData, maxlength: 10, modo: 'numeric', placeholder: 'DD/MM/AAAA' },
    'Cidade':             { chave: 'cidade', maxlength: 100 },
    'Número da casa':     { chave: 'numero', maxlength: 10 },
    'E-mail':             { chave: 'email', tipo: 'email', maxlength: 150 },
    'Telefone':           { chave: 'telefone', mascara: maskTelefone, maxlength: 15, modo: 'tel' },
    'Bairro':             { chave: 'bairro', maxlength: 100 },
  };

  const CHAVES_FORMULARIO = [
    'nome', 'email', 'data_nascimento', 'genero',
    'telefone', 'cep', 'cidade', 'bairro', 'rua', 'numero',
  ];

  let usuarioAtual = null;   // últimos dados carregados do back-end
  let editando = false;
  let salvando = false;
  let btnEditar = null;

  function tituloDoCampo(campo) {
    const el = campo.querySelector('.titulo');
    return el ? el.textContent.trim() : '';
  }

  // Apaga os dados de exemplo enquanto a resposta não chega
  function limparExemplo() {
    document.querySelectorAll('.perfil-box .campo .valor').forEach((v) => {
      v.textContent = '—';
    });

    const nomeBox = document.querySelector('.perfil-box .nome');
    const nomeCard = document.querySelector('.card-visual .user-name h2');

    if (nomeBox) nomeBox.textContent = '';
    if (nomeCard) nomeCard.textContent = '';
  }

  function urlFoto(versao) {
    return `/api/perfil/foto?v=${versao}`;
  }

  function preencher(u) {
    const nomeCompleto = String(u.nome || '').trim();
    const partes = nomeCompleto.split(/\s+/);
    // No cartão do topo: primeiro + último nome. No quadro de dados: nome completo.
    const nomeCurto = partes.length > 1
      ? `${partes[0]} ${partes[partes.length - 1]}`
      : nomeCompleto;

    const nomeBox = document.querySelector('.perfil-box .nome');
    const nomeCard = document.querySelector('.card-visual .user-name h2');

    if (nomeBox) nomeBox.textContent = nomeCompleto;
    if (nomeCard) nomeCard.textContent = nomeCurto;

    document.querySelectorAll('.perfil-box .campo').forEach((campo) => {
      const obter = CAMPOS[tituloDoCampo(campo)];
      const valor = campo.querySelector('.valor');

      if (!obter || !valor) return;

      valor.textContent = obter(u) || '—';
    });

    // Foto de perfil (se a conta tiver uma)
    const foto = document.querySelector('.user-foto img');

    if (foto && u.foto_versao) {
      foto.src = urlFoto(u.foto_versao);
    }
  }

  // Devolve os dados da conta (ou null se a sessão expirou)
  async function buscarPerfil() {
    const res = await fetch('/api/perfil');

    if (res.status === 401) {
      window.location.href = '/html/index2.html';
      return null;
    }

    if (!res.ok) {
      throw new Error(`GET /api/perfil retornou ${res.status}`);
    }

    return res.json();
  }

  async function carregarPerfil() {
    limparExemplo();

    try {
      const u = await buscarPerfil();

      if (!u) return;

      usuarioAtual = u;
      preencher(u);

    } catch (err) {
      console.error('[perfil] Erro ao carregar dados:', err);
    }
  }


  // ── EDITAR DADOS ──────────────────────────────────

  // Troca só o texto do botão, preservando o ícone
  function definirRotulo(btn, texto) {
    const textNode = [...btn.childNodes].reverse().find(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()
    );

    if (textNode) textNode.textContent = ` ${texto} `;
  }

  function criarInput(cfg, valorInicial, rotulo) {
    const el = document.createElement('input');

    el.type = cfg.tipo || 'text';
    el.name = cfg.chave;
    el.className = 'perfil-input';
    el.value = valorInicial;
    el.autocomplete = 'off';

    if (rotulo) el.setAttribute('aria-label', rotulo);
    if (cfg.maxlength) el.maxLength = cfg.maxlength;
    if (cfg.modo) el.inputMode = cfg.modo;
    if (cfg.placeholder) el.placeholder = cfg.placeholder;

    if (cfg.mascara) {
      el.addEventListener('input', () => {
        el.value = cfg.mascara(el.value);
      });
    }

    // Enter salva
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        salvar();
      }
    });

    return el;
  }

  function criarSelectGenero(cfg, u, rotulo) {
    const el = document.createElement('select');

    el.name = cfg.chave;
    el.className = 'perfil-input';
    el.setAttribute('aria-label', rotulo);

    [
      ['', 'Selecione'],
      ['female', 'Feminino'],
      ['male', 'Masculino'],
      ['other', 'Outro'],
    ].forEach(([valor, texto]) => {
      const op = document.createElement('option');
      op.value = valor;
      op.textContent = texto;
      el.appendChild(op);
    });

    const atual = String(u.genero || '').toLowerCase();
    el.value = GENERO_MAP[atual] ? atual : '';

    return el;
  }

  function mostrarBarraDeEdicao() {
    const box = document.querySelector('.perfil-box');

    if (!box || box.querySelector('.perfil-acoes-edicao')) return;

    const barra = document.createElement('div');
    barra.className = 'perfil-acoes-edicao';

    const cancelar = document.createElement('button');
    cancelar.type = 'button';
    cancelar.className = 'btn-cancelar-edicao';
    cancelar.textContent = 'Cancelar';
    cancelar.addEventListener('click', cancelarEdicao);

    barra.appendChild(cancelar);
    box.appendChild(barra);
  }

  function entrarModoEdicao() {
    if (!usuarioAtual || editando || !btnEditar) return;

    editando = true;

    const nomeBox = document.querySelector('.perfil-box .nome');

    if (nomeBox) {
      const campoNome = criarInput({ chave: 'nome', maxlength: 100 }, usuarioAtual.nome || '', 'Nome');
      campoNome.classList.add('perfil-input-nome');

      nomeBox.textContent = '';
      nomeBox.appendChild(campoNome);
    }

    document.querySelectorAll('.perfil-box .campo').forEach((campo) => {
      const titulo = tituloDoCampo(campo);
      const valor = campo.querySelector('.valor');
      const cfg = EDITAVEIS[titulo];

      if (!valor) return;

      // Campos sem edição (CPF) ficam esmaecidos
      if (!cfg) {
        campo.classList.add('campo-bloqueado');
        return;
      }

      const entrada = cfg.tipo === 'select'
        ? criarSelectGenero(cfg, usuarioAtual, titulo)
        : criarInput(cfg, (CAMPOS[titulo](usuarioAtual) || ''), titulo);

      valor.textContent = '';
      valor.appendChild(entrada);
    });

    mostrarBarraDeEdicao();
    definirRotulo(btnEditar, 'Salvar');

    const primeiro = document.querySelector('.perfil-box [name="nome"]');
    if (primeiro) primeiro.focus();
  }

  function sairModoEdicao() {
    editando = false;

    document.querySelector('.perfil-acoes-edicao')?.remove();

    document.querySelectorAll('.perfil-box .campo-bloqueado').forEach((c) => {
      c.classList.remove('campo-bloqueado');
    });

    if (btnEditar) {
      definirRotulo(btnEditar, 'Editar');
      btnEditar.disabled = false;
    }

    // Volta a mostrar os dados como texto
    if (usuarioAtual) preencher(usuarioAtual);
  }

  function cancelarEdicao() {
    if (!editando || salvando) return;
    sairModoEdicao();
  }

  function valorDoCampo(chave) {
    const el = document.querySelector(`.perfil-box [name="${chave}"]`);
    return el ? el.value.trim() : '';
  }

  function coletarFormulario() {
    const dados = {};

    CHAVES_FORMULARIO.forEach((chave) => {
      dados[chave] = valorDoCampo(chave);
    });

    return dados;
  }

  function dataBRvalida(v) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v || '');

    if (!m) return false;

    const [, d, mes, a] = m.map(Number);
    const dt = new Date(a, mes - 1, d);

    return (
      dt.getFullYear() === a &&
      dt.getMonth() === mes - 1 &&
      dt.getDate() === d &&
      dt <= new Date() &&
      a >= 1900
    );
  }

  // Devolve a mensagem do primeiro erro, ou null se estiver tudo certo
  function validar(d) {
    if (!d.nome) return 'O nome é obrigatório.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return 'Informe um e-mail válido.';
    if (!dataBRvalida(d.data_nascimento)) return 'Data de nascimento inválida. Use DD/MM/AAAA.';
    if (!d.genero) return 'Selecione o gênero.';
    if (d.telefone && ![10, 11].includes(digitos(d.telefone).length)) return 'Telefone inválido. Informe DDD + número.';
    if (d.cep && digitos(d.cep).length !== 8) return 'O CEP deve ter 8 dígitos.';

    return null;
  }

  // Atualiza nome e e-mail que aparecem na sidebar
  function atualizarSidebar(u) {
    const nomeEl = document.querySelector('.sidebar .user-name span');
    const emailEl = document.querySelector('.sidebar .user-email');

    if (nomeEl && u.nome) nomeEl.textContent = u.nome;
    if (emailEl && u.email) emailEl.textContent = u.email;
  }

  async function salvar() {
    if (!editando || salvando) return;

    const dados = coletarFormulario();
    const erro = validar(dados);

    if (erro) {
      alert(erro);
      return;
    }

    salvando = true;
    btnEditar.disabled = true;

    try {
      const res = await fetch('/api/perfil', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
      });

      if (res.status === 401) {
        window.location.href = '/html/index2.html';
        return;
      }

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json.erro || 'Erro ao salvar os dados.');
      }

      // Recarrega do banco para mostrar exatamente o que foi salvo
      const atualizado = await buscarPerfil();

      if (!atualizado) return;

      usuarioAtual = atualizado;
      sairModoEdicao();
      atualizarSidebar(atualizado);

    } catch (err) {
      console.error('[perfil] Erro ao salvar:', err);

      // Continua no modo de edição para o usuário corrigir
      alert(err instanceof TypeError
        ? 'Erro de conexão com o servidor.'
        : err.message || 'Erro ao salvar os dados.');

    } finally {
      salvando = false;
      if (btnEditar) btnEditar.disabled = false;
    }
  }

  function iniciarEdicao() {
    btnEditar = document.querySelector('.btn-editar');

    if (!btnEditar) return;

    btnEditar.addEventListener('click', () => {
      if (editando) {
        salvar();
      } else {
        entrarModoEdicao();
      }
    });

    // Esc cancela a edição
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') cancelarEdicao();
    });
  }


  // ── SAIR DA CONTA ─────────────────────────────────

  function iniciarSair() {
    const btn = document.querySelector('.troca-de-conta');

    if (!btn) return;

    btn.addEventListener('click', async () => {
      btn.disabled = true;

      try {
        const res = await fetch('/api/logout');

        if (!res.ok) {
          throw new Error(`GET /api/logout retornou ${res.status}`);
        }

        window.location.href = '/html/index2.html';

      } catch (err) {
        console.error('[perfil] Erro ao sair da conta:', err);
        btn.disabled = false;
        alert('Não foi possível sair da conta. Tente novamente.');
      }
    });
  }


  // ── TROCAR FOTO DE PERFIL ─────────────────────────

  const LADO_FOTO = 256;              // a foto é reduzida para 256x256
  const LIMITE_DATAURL = 90000;       // cabe no limite padrão de 100 KB do back-end
  const TAMANHO_MAX_ORIGINAL = 10 * 1024 * 1024; // 10 MB

  // Recorta em quadrado (centro), reduz e converte para JPEG
  function prepararImagem(arquivo) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(arquivo);
      const img = new Image();

      img.onload = () => {
        URL.revokeObjectURL(url);

        const menor = Math.min(img.width, img.height);
        const sx = (img.width - menor) / 2;
        const sy = (img.height - menor) / 2;

        const canvas = document.createElement('canvas');
        canvas.width = LADO_FOTO;
        canvas.height = LADO_FOTO;

        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';  // fundo branco para PNG com transparência
        ctx.fillRect(0, 0, LADO_FOTO, LADO_FOTO);
        ctx.drawImage(img, sx, sy, menor, menor, 0, 0, LADO_FOTO, LADO_FOTO);

        for (const qualidade of [0.85, 0.7, 0.55, 0.4]) {
          const dataUrl = canvas.toDataURL('image/jpeg', qualidade);

          if (dataUrl.length <= LIMITE_DATAURL) {
            resolve(dataUrl);
            return;
          }
        }

        reject(new Error('A imagem é complexa demais. Tente outra foto.'));
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Não foi possível ler essa imagem. Use um arquivo JPG ou PNG.'));
      };

      img.src = url;
    });
  }

  async function enviarFoto(dataUrl) {
    const res = await fetch('/api/perfil/foto', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imagem: dataUrl }),
    });

    if (res.status === 401) {
      window.location.href = '/html/index2.html';
      return null;
    }

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(json.erro || 'Erro ao enviar a foto.');
    }

    return json;
  }

  function iniciarTrocaDeFoto() {
    const btn = document.querySelector('.button-foto');
    const foto = document.querySelector('.user-foto img');

    if (!btn) return;

    // Seletor de arquivo criado por aqui, sem precisar mexer no HTML
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.hidden = true;
    document.body.appendChild(input);

    btn.addEventListener('click', () => input.click());

    input.addEventListener('change', async () => {
      const arquivo = input.files && input.files[0];
      input.value = ''; // permite escolher o mesmo arquivo de novo depois

      if (!arquivo) return;

      if (!arquivo.type.startsWith('image/')) {
        alert('Escolha um arquivo de imagem.');
        return;
      }

      if (arquivo.size > TAMANHO_MAX_ORIGINAL) {
        alert('A imagem é muito grande. Escolha uma de até 10 MB.');
        return;
      }

      btn.disabled = true;

      try {
        const dataUrl = await prepararImagem(arquivo);
        const resposta = await enviarFoto(dataUrl);

        if (!resposta) return;

        // Mostra a nova foto na hora, na página e na sidebar
        if (foto) foto.src = urlFoto(resposta.versao);
        if (window.atualizarFotoSidebar) window.atualizarFotoSidebar(resposta.versao);

      } catch (err) {
        console.error('[perfil] Erro ao trocar a foto:', err);
        alert(err.message || 'Erro ao trocar a foto.');
      } finally {
        btn.disabled = false;
      }
    });
  }


  carregarPerfil();
  iniciarEdicao();
  iniciarSair();
  iniciarTrocaDeFoto();
})();