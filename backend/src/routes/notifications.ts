import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { supabase } from '../utils/supabase.js';
import { requireAuth } from '../utils/auth.js';

const readSchema = z.object({
  id: z.string().min(1),
});

export async function notificationRoutes(fastify: FastifyInstance) {
  fastify.get('/notifications/transfer', async (request, reply) => {
    const auth = await requireAuth(request, reply);

    const { data: notifications, error } = await supabase
      .from('transfer_notifications')
      .select('id,notification_type,message,is_read,read_at,created_at')
      .eq('recipient_user_id', auth.sub)
      .order('created_at', { ascending: false });

    if (error) {
      return reply.code(500).send({ error: 'Failed to load notifications' });
    }

    return reply.send({ notifications });
  });

  fastify.put('/notifications/transfer/:id/read', async (request, reply) => {
    await requireAuth(request, reply);
    const { id } = readSchema.parse(request.params as Record<string, unknown>);

    const { data, error } = await supabase
      .from('transfer_notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', id)
      .single();

    if (error || !data) {
      return reply.code(500).send({ error: 'Failed to mark notification as read' });
    }

    return reply.send({ success: true });
  });
}
