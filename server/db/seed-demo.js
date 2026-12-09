import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pool } from '../src/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

try {
  const seed = await readFile(join(__dirname, 'seed-demo.sql'), 'utf8');
  await pool.query(seed);
  console.log('Tarefas fictícias de demonstração adicionadas.');
} catch (error) {
  console.error('Erro ao adicionar tarefas de demonstração:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
