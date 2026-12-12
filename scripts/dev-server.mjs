import express from 'express';
import { createServer as createViteServer } from 'vite';
import api from '../api/app.js';

const port = Number(process.env.PORT || 4173);
const vite = await createViteServer({ server: { middlewareMode: true } });
const server = express();

server.use(api);
server.use(vite.middlewares);
server.listen(port, '127.0.0.1', () => {
  console.log(`Portfolio with API listening at http://127.0.0.1:${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    await vite.close();
    server.close(() => process.exit(0));
  });
}
