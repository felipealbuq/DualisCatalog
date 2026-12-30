import 'server-only';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, timingSafeEqual } from 'node:crypto';
import { COOKIE, SESSION_SECONDS, createToken, verifyToken } from './session';

export async function isAdmin() { return verifyToken((await cookies()).get(COOKIE)?.value); }
/** Chamado no layout do admin e em TODA server action. */
export async function requireAdmin() { if (!(await isAdmin())) redirect('/login'); }

export function passwordOk(input: string) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  return timingSafeEqual(createHash('sha256').update(input).digest(), createHash('sha256').update(pw).digest());
}
export async function startSession() {
  (await cookies()).set(COOKIE, await createToken(), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: SESSION_SECONDS });
}
export async function endSession() { (await cookies()).delete(COOKIE); }
export async function clientHash() {
  const h = await headers();
  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
  return createHash('sha256').update(`${ip}|${process.env.SESSION_SECRET || ''}`).digest('hex');
}
