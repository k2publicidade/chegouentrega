'use server';

import { headers } from 'next/headers';
import { getClientIp, publicApiRateLimiter } from '@/lib/rate-limiter';
import { resolveAdminLogin } from '@/lib/admin-login';
import { createClient } from '@/lib/supabase/server';
import { forgotPasswordSchema } from '@/lib/validators';

export async function requestReset(email: string) {
  if (!forgotPasswordSchema.safeParse({ email }).success) return false;
  const limit = await publicApiRateLimiter.consume('reset:' + getClientIp(headers()));
  if (!limit.allowed) return false;
  const identity = await resolveAdminLogin(email);
  // Normal self-signups may need recovery before the admin profile exists.
  const target = identity?.email || (email.toLowerCase().endsWith('@chegouentrega.com.br') ? null : email);
  if (target) {
    const app = process.env.NEXT_PUBLIC_APP_URL || 'https://chegouentrega.com.br';
    const { error } = await createClient().auth.resetPasswordForEmail(target, {
      redirectTo: new URL('/admin/reset-password', app).href,
    });
    if (error) console.error('Password recovery provider error', error.status);
  }
  return true;
}
