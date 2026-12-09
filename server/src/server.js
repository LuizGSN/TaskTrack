import 'dotenv/config';
import app from './app.js';

const port = process.env.PORT ?? 3333;
const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || Buffer.byteLength(jwtSecret) < 32) {
  throw new Error('Configure JWT_SECRET com pelo menos 32 bytes aleatórios.');
}

app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`);
});
