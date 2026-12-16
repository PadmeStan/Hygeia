const express = require('express');
const router = express.Router();

const AuthController = require('../controllers/authController');
const { authRequired } = require('../middlewares/authMiddleware');
const db = require('../config/db');

router.post('/login', AuthController.login);

router.post('/register-step1', AuthController.registerStep1);

router.post('/register', AuthController.register);

router.get('/logout', AuthController.logout);

router.get('/perfil', authRequired, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT 
        id,
        nome,
        cpf,
        email,
        data_nascimento,
        genero,
        sus,
        telefone,
        cep,
        cidade,
        bairro,
        rua,
        numero,
        UNIX_TIMESTAMP(foto_atualizada_em) AS foto_versao
       FROM usuarios
       WHERE id = ?`,
      [req.session.usuario.id]
    );

    if (!rows.length) {
      return res.status(404).json({
        erro: 'Usuário não encontrado.'
      });
    }

    return res.status(200).json(rows[0]);

  } catch (erro) {
    console.error('[perfil]', erro);

    return res.status(500).json({
      erro: 'Erro ao buscar perfil.'
    });
  }
});

// ── FOTO DE PERFIL ───────────────────────────────────────────────────────────
// Recebe { imagem: "data:image/jpeg;base64,..." } (o navegador já envia
// recortada em quadrado e reduzida) e guarda no banco.
const PREFIXO_JPEG = 'data:image/jpeg;base64,';
const TAMANHO_MAXIMO = 100 * 1024; // 100 KB

router.put('/perfil/foto', authRequired, async (req, res) => {
  try {
    const { imagem } = req.body || {};

    if (typeof imagem !== 'string' || !imagem.startsWith(PREFIXO_JPEG)) {
      return res.status(400).json({ erro: 'Imagem inválida.' });
    }

    const buffer = Buffer.from(imagem.slice(PREFIXO_JPEG.length), 'base64');

    if (buffer.length > TAMANHO_MAXIMO) {
      return res.status(413).json({ erro: 'Imagem muito grande.' });
    }

    // Todo JPEG começa com os bytes FF D8 FF
    const ehJpeg = buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF;
    if (!ehJpeg) {
      return res.status(400).json({ erro: 'Imagem inválida.' });
    }

    await db.execute(
      'UPDATE usuarios SET foto = ?, foto_atualizada_em = NOW() WHERE id = ?',
      [buffer, req.session.usuario.id]
    );

    return res.status(200).json({
      sucesso: true,
      versao: Math.floor(Date.now() / 1000)
    });

  } catch (erro) {
    console.error('[perfil/foto PUT]', erro);
    return res.status(500).json({ erro: 'Erro ao salvar a foto.' });
  }
});

// Devolve a foto de quem está logado (ninguém vê a foto de outra conta)
router.get('/perfil/foto', authRequired, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT foto FROM usuarios WHERE id = ?',
      [req.session.usuario.id]
    );

    if (!rows.length || !rows[0].foto) {
      return res.status(404).end();
    }

    res.set({
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'private, no-cache',
      'X-Content-Type-Options': 'nosniff'
    });

    return res.send(rows[0].foto);

  } catch (erro) {
    console.error('[perfil/foto GET]', erro);
    return res.status(500).end();
  }
});

// ── EDITAR PERFIL ────────────────────────────────────────────────────────────
// O CPF não é aceito aqui de propósito: é o login da conta.
const GENEROS_VALIDOS = ['male', 'female', 'other'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const soDigitos = (v) => String(v || '').replace(/\D/g, '');

// Converte DD/MM/AAAA -> AAAA-MM-DD (devolve null se a data não existir ou for futura)
function dataBRParaSQL(texto) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(texto || '').trim());
  if (!m) return null;

  const dia = Number(m[1]);
  const mes = Number(m[2]);
  const ano = Number(m[3]);

  const d = new Date(ano, mes - 1, dia);
  const existe = d.getFullYear() === ano && d.getMonth() === mes - 1 && d.getDate() === dia;

  if (!existe || ano < 1900 || d > new Date()) return null;

  return `${m[3]}-${m[2]}-${m[1]}`;
}

router.put('/perfil', authRequired, async (req, res) => {
  try {
    const usuarioId = req.session.usuario.id;
    const b = req.body || {};

    // CPF e Cartão do SUS não são aceitos aqui: não podem ser alterados.
    const nome = String(b.nome || '').trim();
    const email = String(b.email || '').trim();
    const cidade = String(b.cidade || '').trim();
    const bairro = String(b.bairro || '').trim();
    const rua = String(b.rua || '').trim();
    const numero = String(b.numero || '').trim();
    const genero = String(b.genero || '').trim().toLowerCase();

    const telefone = soDigitos(b.telefone) || null;
    const cep = soDigitos(b.cep) || null;
    const dataNascimento = dataBRParaSQL(b.data_nascimento);

    // ── Validações ──
    if (!nome) return res.status(400).json({ erro: 'O nome é obrigatório.' });
    if (nome.length > 100) return res.status(400).json({ erro: 'Nome muito longo.' });

    if (!EMAIL_REGEX.test(email) || email.length > 150) {
      return res.status(400).json({ erro: 'Informe um e-mail válido.' });
    }

    if (!dataNascimento) {
      return res.status(400).json({ erro: 'Data de nascimento inválida. Use DD/MM/AAAA.' });
    }

    if (!GENEROS_VALIDOS.includes(genero)) {
      return res.status(400).json({ erro: 'Gênero inválido.' });
    }

    if (telefone && ![10, 11].includes(telefone.length)) {
      return res.status(400).json({ erro: 'Telefone inválido. Informe DDD + número.' });
    }

    if (cep && cep.length !== 8) {
      return res.status(400).json({ erro: 'O CEP deve ter 8 dígitos.' });
    }

    if (cidade.length > 100 || bairro.length > 100 || rua.length > 100 || numero.length > 10) {
      return res.status(400).json({ erro: 'Algum campo de endereço está longo demais.' });
    }

    // ── Duplicidade: o e-mail não pode ser o de outra conta ──
    const [emailEmUso] = await db.execute(
      'SELECT id FROM usuarios WHERE email = ? AND id <> ?',
      [email, usuarioId]
    );

    if (emailEmUso.length) {
      return res.status(409).json({ erro: 'E-mail já cadastrado.' });
    }

    await db.execute(
      `UPDATE usuarios
       SET nome = ?, email = ?, data_nascimento = ?, genero = ?,
           telefone = ?, cep = ?, cidade = ?, bairro = ?, rua = ?, numero = ?
       WHERE id = ?`,
      [nome, email, dataNascimento, genero, telefone, cep, cidade, bairro, rua, numero, usuarioId]
    );

    // Mantém o nome da sessão em dia
    req.session.usuario.nome = nome;

    return res.status(200).json({ sucesso: true });

  } catch (erro) {
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'E-mail já cadastrado.' });
    }

    console.error('[perfil PUT]', erro);
    return res.status(500).json({ erro: 'Erro ao salvar os dados.' });
  }
});

module.exports = router;