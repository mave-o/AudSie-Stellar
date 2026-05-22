import jwt from 'jsonwebtoken';
import { FastifyReply, FastifyRequest } from 'fastify';
import { supabase } from './supabase.js';

const JWT_SECRET = process.env.SUPABASE_JWT_SECRET || process.env.JWT_SECRET || 'audsie-default-jwt-secret';

export type AuthPayload = {
  sub: string;
  email: string;
  displayName: string;
  exp: number;
};

export function signAuthToken(payload: Omit<AuthPayload, 'exp'>, expirySeconds = 86400): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: expirySeconds });
}

export async function requireAuth(request: FastifyRequest, reply: FastifyReply): Promise<AuthPayload> {
  const authorization = (request.headers.authorization as string | undefined) ?? '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';

  if (!token) {
    void reply.code(401).send({ error: 'Missing auth token' });
    throw new Error('Unauthenticated');
  }

  let payload: AuthPayload;
  try {
    payload = jwt.verify(token, JWT_SECRET) as AuthPayload;
  } catch (error) {
    void reply.code(401).send({ error: 'Invalid auth token' });
    throw new Error('Unauthenticated');
  }

  const { data: session, error } = await supabase
    .from('sessions')
    .select('id')
    .eq('jwt_token', token)
    .single();

  if (error || !session) {
    void reply.code(401).send({ error: 'Session not found' });
    throw new Error('Unauthenticated');
  }

  return payload;
}
