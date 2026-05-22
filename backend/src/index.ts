import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { authRoutes } from './routes/auth.js';
import { transferRoutes } from './routes/transfers.js';
import { userRoutes } from './routes/users.js';
import { notificationRoutes } from './routes/notifications.js';
import { qrRoutes } from './routes/qr.js';

const server = Fastify({ logger: true });

await server.register(cors, {
  origin: true,
});

await authRoutes(server);
await userRoutes(server);
await transferRoutes(server);
await notificationRoutes(server);
await qrRoutes(server);

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || '0.0.0.0';

try {
  await server.listen({ port, host });
  server.log.info(`Audsie backend running at http://${host}:${port}`);
} catch (error) {
  server.log.error(error);
  process.exit(1);
}
