// =====================================================
// UBSLOGIN.JS — login das UBS
// A autenticação acontece no servidor: POST /api/funcionarios/login
// =====================================================

// Página para onde TODOS vão depois do login
const PAGINA_DESTINO = '/html/agendamentos.html';

// Matrícula: HYGEIA + ANO (4) + UBS + Nº da unidade (3) = 16 caracteres
const FORMATO_PADRAO = 'Formato: HYGEIA + ANO + UBS + Nº DA UNIDADE (16 caracteres)';
const REGEX_MATRICULA = /^HYGEIA\d{4}UBS\d{3}$/;

const inputUsuario = document.getElementById('usuario');
const inputSenha = document.getElementById('senha');
const previewMatricula = document.getElementById('previewMatricula');
const msgErro = document.getElementById('msgErro');
const boxUsuario = document.getElementById('boxUsuario');
const boxSenha = document.getElementById('boxSenha');

// Ajusta os textos de ajuda para o novo formato (sem mexer no HTML)
inputUsuario.placeholder = 'Ex: HYGEIA2026UBS001';
previewMatricula.innerHTML = FORMATO_PADRAO;

// LEITURA EM TEMPO REAL DA MATRÍCULA (16 CARACTERES)
inputUsuario.addEventListener('input', () => {
  inputUsuario.value = inputUsuario.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  atualizarPreview(inputUsuario.value);
  limparErro();
});

function atualizarPreview(valor) {
  if (!valor) {
    previewMatricula.innerHTML = FORMATO_PADRAO;
    return;
  }

  const prefixo = valor.slice(0, 6);
  const ano = valor.slice(6, 10);
  const tipo = valor.slice(10, 13);
  const numero = valor.slice(13, 16);

  let tipoInfo = '...';
  if (tipo === 'UBS') {
    tipoInfo = '<span>UBS</span>';
  } else if (tipo.length === 3) {
    tipoInfo = '<span style="color:#ff4d4d;">Inválido</span>';
  }

  previewMatricula.innerHTML =
    `Sistema: <span>${prefixo || '...'}</span> | ` +
    `Ano: <span>${ano || '...'}</span> | ` +
    `Tipo: ${tipoInfo} | ` +
    `Unidade nº: <span>${numero || '...'}</span>`;
}

// PREENCHER AUTOMATICAMENTE AO CLICAR NOS CARDS DE TESTE
function preencherTeste(matricula, senha) {
  inputUsuario.value = matricula;
  inputSenha.value = senha;
  atualizarPreview(matricula);
  limparErro();
}

// MOSTRAR / OCULTAR SENHA
document.getElementById('toggleSenha').addEventListener('click', () => {
  inputSenha.type = inputSenha.type === 'password' ? 'text' : 'password';
});

function mostrarErro(texto) {
  msgErro.textContent = texto;
  msgErro.style.display = 'block';
  boxUsuario.classList.add('erro-borda');
  boxSenha.classList.add('erro-borda');
}

function limparErro() {
  msgErro.style.display = 'none';
  boxUsuario.classList.remove('erro-borda');
  boxSenha.classList.remove('erro-borda');
}

// LOGIN: valida o formato, confere no servidor e vai para agendamentos.html
document.getElementById('formLogin').addEventListener('submit', async (e) => {
  e.preventDefault();
  limparErro();

  const matriculaDigitada = inputUsuario.value.trim().toUpperCase();
  const senhaDigitada = inputSenha.value;

  if (!REGEX_MATRICULA.test(matriculaDigitada)) {
    mostrarErro('Matrícula inválida. Use o padrão de 16 caracteres (Ex: HYGEIA2026UBS001).');
    return;
  }

  if (!senhaDigitada) {
    mostrarErro('Digite a senha.');
    return;
  }

  const btnEntrar = document.querySelector('.btn-entrar');
  btnEntrar.disabled = true;

  try {
    const res = await fetch('/api/funcionarios/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ matricula: matriculaDigitada, senha: senhaDigitada })
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      mostrarErro(json.erro || 'Não foi possível entrar. Tente novamente.');
      return;
    }

    // Guardado só para as páginas exibirem o nome da UBS.
    // Quem garante o acesso é a sessão do servidor, não este dado.
    sessionStorage.setItem('hygeia_usuario_logado', JSON.stringify({
      matricula: json.matricula,
      nome: json.nome,
      cargo: json.cargo,
      ubsId: json.ubsId
    }));

    window.location.href = PAGINA_DESTINO;

  } catch (err) {
    mostrarErro('Não foi possível conectar ao servidor.');
  } finally {
    btnEntrar.disabled = false;
  }
});