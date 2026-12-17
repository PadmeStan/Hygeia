const bcrypt = require('bcrypt');
const FuncionarioModel = require('../models/funcionarioModel');

// HYGEIA + ANO (4) + UBS + Nº da unidade (3) = 16 caracteres. Ex.: HYGEIA2026UBS001
const MATRICULA_REGEX = /^HYGEIA\d{4}UBS\d{3}$/;

// Texto exibido abaixo do nome na sidebar
const CARGO_PADRAO = 'Unidade Básica de Saúde';

// Se a matrícula não existir, ainda assim comparamos uma senha com este hash,
// para o tempo de resposta não revelar quais matrículas existem.
const HASH_FALSO = bcrypt.hashSync('hygeia-hash-falso', 10);

// ── Limite de tentativas (em memória) ────────────────────────────────────────
// 5 erros por matrícula + IP a cada 15 minutos.
const MAX_FALHAS = 5;
const JANELA_MS = 15 * 60 * 1000;
const falhas = new Map();

// Limpa registros antigos de tempos em tempos
setInterval(() => {
  const agora = Date.now();
  for (const [chave, r] of falhas) {
    if (agora - r.inicio > JANELA_MS) falhas.delete(chave);
  }
}, JANELA_MS).unref();

function bloqueado(chave) {
  const r = falhas.get(chave);
  if (!r) return false;

  if (Date.now() - r.inicio > JANELA_MS) {
    falhas.delete(chave);
    return false;
  }

  return r.total >= MAX_FALHAS;
}

function registrarFalha(chave) {
  const r = falhas.get(chave);

  if (!r || Date.now() - r.inicio > JANELA_MS) {
    falhas.set(chave, { total: 1, inicio: Date.now() });
  } else {
    r.total += 1;
  }
}

// Dados que podem ir para o navegador (sem o id interno)
function publico(f) {
  const { id, ...resto } = f;
  return resto;
}

class FuncionarioAuthController {

  // POST /api/funcionarios/login  { matricula, senha }
  static async login(req, res) {
    try {
      const matricula = String((req.body || {}).matricula || '').trim().toUpperCase();
      const senha = String((req.body || {}).senha || '');

      if (!matricula || !senha) {
        return res.status(400).json({ erro: 'Matrícula e senha são obrigatórias.' });
      }

      if (!MATRICULA_REGEX.test(matricula)) {
        return res.status(400).json({
          erro: 'Matrícula inválida. Use o padrão de 16 caracteres (Ex: HYGEIA2026UBS001).'
        });
      }

      const chave = `${req.ip}|${matricula}`;

      if (bloqueado(chave)) {
        return res.status(429).json({
          erro: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'
        });
      }

      const funcionario = await FuncionarioModel.findByMatricula(matricula);

      const senhaOk = await bcrypt.compare(
        senha,
        funcionario ? funcionario.senha : HASH_FALSO
      );

      // Mesma mensagem para matrícula inexistente, inativa ou senha errada
      if (!funcionario || !funcionario.ativo || !senhaOk) {
        registrarFalha(chave);
        return res.status(401).json({ erro: 'Matrícula ou senha incorretas.' });
      }

      falhas.delete(chave);

      const dadosSessao = {
        id: funcionario.id,
        matricula: funcionario.matricula,
        nome: funcionario.ubs_nome,
        cargo: CARGO_PADRAO,
        ubsId: funcionario.ubs_id,
      };

      // Nova sessão a cada login (evita fixação de sessão)
      req.session.regenerate((errRegen) => {
        if (errRegen) {
          console.error('[funcionarios/login] regenerate', errRegen);
          return res.status(500).json({ erro: 'Erro interno no servidor.' });
        }

        req.session.funcionario = dadosSessao;

        req.session.save((errSave) => {
          if (errSave) {
            console.error('[funcionarios/login] save', errSave);
            return res.status(500).json({ erro: 'Erro interno no servidor.' });
          }

          return res.status(200).json({
            sucesso: true,
            ...publico(dadosSessao),
          });
        });
      });

    } catch (err) {
      console.error('[funcionarios/login]', err);
      return res.status(500).json({ erro: 'Erro interno no servidor.' });
    }
  }

  // GET /api/funcionarios/me  (protegida por funcionarioRequired)
  static me(req, res) {
    return res.status(200).json(publico(req.session.funcionario));
  }

  // POST /api/funcionarios/logout
  static logout(req, res) {
    delete req.session.funcionario;

    req.session.save(() => {
      res.status(200).json({ sucesso: true });
    });
  }
}

module.exports = FuncionarioAuthController;