import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { supabase } from '../utils/supabase.js';
import { requireAuth } from '../utils/auth.js';

const sendSchema = z.object({
  recipientEmail: z.string().email().optional(),
  recipientAddress: z.string().optional(),
  amountXlm: z.number().positive(),
  memo: z.string().max(64).optional(),
});

export async function transferRoutes(fastify: FastifyInstance) {
  fastify.post('/transfers/send', async (request, reply) => {
    const auth = await requireAuth(request, reply);
    const { recipientEmail, recipientAddress, amountXlm, memo } = sendSchema.parse(request.body);

    let resolvedAddress = recipientAddress;
    let recipientUserId: string | null = null;

    if (!resolvedAddress && recipientEmail) {
      const { data: recipient, error } = await supabase
        .from('users')
        .select('id,stellar_public_key')
        .eq('email', recipientEmail)
        .single();

      if (error || !recipient) {
        return reply.code(404).send({ error: 'Recipient email is not registered on Audsie' });
      }

      recipientUserId = recipient.id;
      resolvedAddress = recipient.stellar_public_key;
    }

    if (!resolvedAddress) {
      return reply.code(400).send({ error: 'Recipient address or email is required' });
    }

    const transferPayload = {
      sender_user_id: auth.sub,
      recipient_user_id: recipientUserId,
      recipient_address: resolvedAddress,
      recipient_email: recipientEmail || null,
      amount_xlm: amountXlm,
      fee_xlm: 0.01,
      status: 'pending',
      memo: memo || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data: createdTransfer, error } = await supabase
      .from('transfers')
      .insert(transferPayload)
      .select('id,recipient_address,recipient_email,status,amount_xlm,created_at')
      .single();

    if (error || !createdTransfer) {
      return reply.code(500).send({ error: 'Failed to create transfer record' });
    }

    return reply.send({
      transferId: createdTransfer.id,
      status: createdTransfer.status,
      estimatedTime: '5 seconds',
      recipientAddress: createdTransfer.recipient_address,
      recipientEmail: createdTransfer.recipient_email,
    });
  });

  fastify.get('/transfers/history', async (request, reply) => {
    const auth = await requireAuth(request, reply);

    const { data: transfers, error } = await supabase
      .from('transfers')
      .select('id,recipient_address,recipient_email,amount_xlm,memo,status,created_at')
      .eq('sender_user_id', auth.sub)
      .order('created_at', { ascending: false });

    if (error) {
      return reply.code(500).send({ error: 'Failed to load transfer history' });
    }

    return reply.send({ transfers });
  });

  fastify.get('/transfers/:id', async (request, reply) => {
    const auth = await requireAuth(request, reply);
    const transferId = (request.params as { id: string }).id;

    const { data: transfer, error } = await supabase
      .from('transfers')
      .select('id,recipient_address,recipient_email,amount_xlm,memo,status,stellar_tx_hash,created_at')
      .eq('id', transferId)
      .eq('sender_user_id', auth.sub)
      .single();

    if (error || !transfer) {
      return reply.code(404).send({ error: 'Transfer not found' });
    }

    return reply.send({ transfer });
  });

  fastify.post('/transfers/:id/retry', async (request, reply) => {
    const auth = await requireAuth(request, reply);
    const transferId = (request.params as { id: string }).id;

    const { data: transfer, error: fetchError } = await supabase
      .from('transfers')
      .select('id,status')
      .eq('id', transferId)
      .eq('sender_user_id', auth.sub)
      .single();

    if (fetchError || !transfer) {
      return reply.code(404).send({ error: 'Transfer not found' });
    }

    const { data: updatedTransferArray, error: updateError } = await supabase
      .from('transfers')
      .update({ status: 'pending', updated_at: new Date().toISOString() })
      .eq('id', transferId)
      .select('status')
      .single();

    if (updateError || !updatedTransferArray) {
      return reply.code(500).send({ error: 'Unable to retry transfer' });
    }

    return reply.send({ status: updatedTransferArray.status });
  });
}
