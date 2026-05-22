import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { supabase } from '../utils/supabase.js';

const lookupSchema = z.object({
  email: z.string().email(),
});

export async function userRoutes(fastify: FastifyInstance) {
  fastify.get('/users/lookup', async (request, reply) => {
    const query = lookupSchema.safeParse(request.query);
    if (!query.success) {
      return reply.code(400).send({ error: 'Email query parameter is required' });
    }

    const { email } = query.data;
    const { data: user, error } = await supabase
      .from('users')
      .select('id,display_name,stellar_public_key')
      .eq('email', email)
      .single();

    if (error || !user) {
      return reply.code(404).send({ error: 'User not found' });
    }

    return reply.send({ userId: user.id, displayName: user.display_name, publicKey: user.stellar_public_key });
  });
}
