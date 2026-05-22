import { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { Keypair } from 'stellar-sdk';
import { supabase } from '../utils/supabase.js';
import { encryptSecret } from '../utils/crypto.js';
import { signAuthToken } from '../utils/auth.js';

const JWT_SECRET = process.env.SUPABASE_JWT_SECRET || process.env.JWT_SECRET || 'audsie-default-jwt-secret';
const JWT_EXPIRY = Number(process.env.SUPABASE_JWT_EXPIRY || '86400');

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(1),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  rememberMe: z.boolean().optional(),
});

const verifyEmailSchema = z.object({
  token: z.string().min(1),
});

const passwordResetRequestSchema = z.object({
  email: z.string().email(),
});

const passwordResetConfirmSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8),
});

export async function authRoutes(fastify: FastifyInstance) {
  fastify.post('/auth/register', async (request, reply) => {
    try {
      const { email, password, displayName } = registerSchema.parse(request.body);

    const { data: existingUser, error: lookupError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (lookupError === null && existingUser) {
      return reply.code(409).send({ error: 'Email already registered' });
    }

    if (lookupError && lookupError.code !== 'PGRST116') {
      // Log unexpected lookup errors (PGRST116 is 'No rows found' from PostgREST/Supabase)
      fastify.log.error({ lookupError }, 'Unexpected error checking existing user');
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);
    const keypair = Keypair.random();
    const encryptedSecret = encryptSecret(keypair.secret());
    // encryptedSecret format: iv:tag:encryptedHex
    const [ivHex] = encryptedSecret.split(':');
    const verificationToken = jwt.sign({ email }, JWT_SECRET, { expiresIn: JWT_EXPIRY });

    const userPayload = {
      email,
      password_hash: passwordHash,
      password_salt: salt,
      display_name: displayName,
      stellar_public_key: keypair.publicKey(),
      stellar_secret_encrypted: encryptedSecret,
      encryption_key_iv: ivHex,
      is_email_verified: false,
      email_verification_token: verificationToken,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data: createdUser, error: createError } = await supabase
      .from('users')
      .insert(userPayload)
      .select('id,email,display_name,stellar_public_key')
      .single();

    if (createError || !createdUser) {
      fastify.log.error({ createError, userPayload: { email, displayName } }, 'Supabase failed to create user');
      return reply.code(500).send({ error: 'Failed to create user account' });
    }

    const token = signAuthToken(
      {
        sub: createdUser.id,
        email: createdUser.email,
        displayName: createdUser.display_name,
      },
      JWT_EXPIRY
    );

    await supabase.from('sessions').insert({
      user_id: createdUser.id,
      jwt_token: token,
      expires_at: new Date(Date.now() + JWT_EXPIRY * 1000).toISOString(),
      created_at: new Date().toISOString(),
    });

    return reply.send({
      token,
      expiresAt: new Date(Date.now() + JWT_EXPIRY * 1000).toISOString(),
      user: {
        id: createdUser.id,
        email: createdUser.email,
        displayName: createdUser.display_name,
        publicKey: createdUser.stellar_public_key,
      },
      verificationToken,
    });
    } catch (err) {
      if (err && (err as any).issues) {
        // Zod validation error
        fastify.log.warn({ err }, 'Validation error during register');
        return reply.code(400).send({ error: (err as any).issues?.[0]?.message || 'Invalid input' });
      }
      fastify.log.error({ err }, 'Unexpected error in /auth/register');
      return reply.code(500).send({ error: 'Internal server error' });
    }
  });

  fastify.post('/auth/login', async (request, reply) => {
    try {
      const { email, password, rememberMe } = loginSchema.parse(request.body);

      const { data: user, error } = await supabase
        .from('users')
        .select('id,email,display_name,password_hash,stellar_public_key,is_email_verified')
        .eq('email', email)
        .single();

      if (error || !user) {
        return reply.code(401).send({ error: 'Invalid credentials' });
      }

      const passwordMatches = bcrypt.compareSync(password, user.password_hash);
      if (!passwordMatches) {
        return reply.code(401).send({ error: 'Invalid credentials' });
      }

    const expirySeconds = rememberMe ? JWT_EXPIRY * 7 : JWT_EXPIRY;
    const token = signAuthToken(
      { sub: user.id, email: user.email, displayName: user.display_name }, expirySeconds
    );

    await supabase.from('sessions').insert({
      user_id: user.id,
      jwt_token: token,
      expires_at: new Date(Date.now() + expirySeconds * 1000).toISOString(),
      remember_me: Boolean(rememberMe),
      created_at: new Date().toISOString(),
    });

    return reply.send({
      token,
      expiresAt: new Date(Date.now() + expirySeconds * 1000).toISOString(),
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        publicKey: user.stellar_public_key,
        isEmailVerified: Boolean(user.is_email_verified),
      },
    });
    } catch (err) {
      if (err && (err as any).issues) {
        fastify.log.warn({ err }, 'Validation error during login');
        return reply.code(400).send({ error: (err as any).issues?.[0]?.message || 'Invalid input' });
      }
      fastify.log.error({ err }, 'Unexpected error in /auth/login');
      return reply.code(500).send({ error: 'Internal server error' });
    }
  });

  fastify.post('/auth/logout', async (request, reply) => {
    const authorization = (request.headers.authorization as string | undefined) ?? '';
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';

    if (!token) {
      return reply.code(400).send({ error: 'Missing auth token' });
    }

    await supabase.from('sessions').delete().eq('jwt_token', token);
    return reply.send({ success: true });
  });

  fastify.post('/auth/verify-email', async (request, reply) => {
    const { token } = verifyEmailSchema.parse(request.body);

    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET) as { email: string };
    } catch (error) {
      return reply.code(400).send({ error: 'Invalid verification token' });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('id')
      .eq('email', payload.email)
      .single();

    if (error || !user) {
      return reply.code(404).send({ error: 'User not found' });
    }

    await supabase.from('users').update({ is_email_verified: true }).eq('id', user.id);
    return reply.send({ success: true });
  });

  fastify.post('/auth/request-password-reset', async (request, reply) => {
    const { email } = passwordResetRequestSchema.parse(request.body);

    const { data: user, error } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (error || !user) {
      return reply.code(404).send({ error: 'Email not found' });
    }

    const resetToken = jwt.sign({ sub: user.id, email }, JWT_SECRET, { expiresIn: '1h' });
    await supabase.from('users').update({ password_reset_token: resetToken, password_reset_expires_at: new Date(Date.now() + 3600 * 1000).toISOString() }).eq('id', user.id);

    return reply.send({ success: true, resetToken });
  });

  fastify.post('/auth/confirm-password-reset', async (request, reply) => {
    const { token, password } = passwordResetConfirmSchema.parse(request.body);

    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET) as { sub: string; email: string };
    } catch (error) {
      return reply.code(400).send({ error: 'Invalid or expired reset token' });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('id,password_reset_token,password_reset_expires_at')
      .eq('id', payload.sub)
      .single();

    if (error || !user || user.password_reset_token !== token) {
      return reply.code(400).send({ error: 'Reset token is not valid' });
    }

    const expiresAt = new Date(user.password_reset_expires_at || '1970-01-01');
    if (expiresAt.getTime() < Date.now()) {
      return reply.code(400).send({ error: 'Reset token has expired' });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    await supabase.from('users').update({ password_hash: passwordHash, password_salt: salt, password_reset_token: null, password_reset_expires_at: null }).eq('id', user.id);
    return reply.send({ success: true });
  });
}
