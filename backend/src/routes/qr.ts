import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { parseQrString } from '../utils/qr.js';

const scanSchema = z.object({
  qrData: z.string().min(1),
});

export async function qrRoutes(fastify: FastifyInstance) {
  fastify.post('/transfers/scan-qr', async (request, reply) => {
    const { qrData } = scanSchema.parse(request.body);
    const parsed = parseQrString(qrData);
    return reply.send(parsed);
  });
}
