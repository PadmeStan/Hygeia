// Cria um login de teste para cada UBS cadastrada na tabela "ubs"
// e gera os cards HTML da tela de login em src/scripts/usuarios-teste.html
// Uso (na pasta do app.js): node src/scripts/seedFuncionarios.js
// Pode rodar mais de uma vez: UBS que já têm login são mantidas como estão.
try { require('dotenv').config(); } catch (_) { /* dotenv não instalado: segue sem ele */ }

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const db = require('../config/db');

const SENHA_PADRAO = '123';
const ANO = '2026';

// Matrícula = HYGEIA + ano + UBS + id da unidade com 3 dígitos
const matriculaDaUbs = (id) => `HYGEIA${ANO}UBS${String(id).padStart(3, '0')}`;

const esc = (texto) =>
  String(texto).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

async function main() {
  const [listaUbs] = await db.execute('SELECT id, nome FROM ubs ORDER BY nome');

  if (!listaUbs.length) {
    console.log('A tabela "ubs" está vazia. Cadastre as UBS antes de rodar o seed.');
    return;
  }

  let criados = 0;

  for (const ubs of listaUbs) {
    const [existe] = await db.execute(
      'SELECT id FROM funcionarios WHERE ubs_id = ?',
      [ubs.id]
    );

    if (existe.length) continue;

    const hash = await bcrypt.hash(SENHA_PADRAO, 10);

    await db.execute(
      'INSERT INTO funcionarios (matricula, ubs_id, senha) VALUES (?, ?, ?)',
      [matriculaDaUbs(ubs.id), ubs.id, hash]
    );

    criados++;
  }

  // Gera os cards a partir do que realmente está gravado no banco
  const [logins] = await db.execute(
    `SELECT u.nome, f.matricula
     FROM funcionarios f
     INNER JOIN ubs u ON u.id = f.ubs_id
     ORDER BY u.nome`
  );

  const botoes = logins.map((l) =>
`        <button type="button" class="item-teste" onclick="preencherTeste('${l.matricula}', '${SENHA_PADRAO}')">
          <strong>${esc(l.nome)}</strong>
          <small>${l.matricula}</small>
        </button>`
  ).join('\n');

  const destino = path.join(__dirname, 'usuarios-teste.html');
  fs.writeFileSync(destino, botoes + '\n', 'utf8');

  console.log(`UBS encontradas: ${listaUbs.length} | logins criados agora: ${criados}`);
  console.log('UBS com login:');
  logins.forEach((l) => console.log(`  ${l.matricula}  ${l.nome}`));
  console.log(`\nCards HTML gerados em: ${destino}`);
}

main()
  .catch((err) => {
    console.error('Erro no seed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (typeof db.end === 'function') await db.end();
  });