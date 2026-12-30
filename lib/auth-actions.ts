'use server';
import { redirect } from 'next/navigation';
import { clientHash, endSession, passwordOk, startSession } from './auth';
import { record, tooMany } from './ratelimit';

const err = (m: string): never => redirect('/login?erro=' + encodeURIComponent(m));

export async function login(fd: FormData) {
  if (!process.env.ADMIN_PASSWORD || (process.env.SESSION_SECRET || '').length < 32) err('Configure ADMIN_PASSWORD e SESSION_SECRET (32+ caracteres) na Vercel.');
  const c = await clientHash();
  if (await tooMany('login', c, 5, 15)) err('Muitas tentativas. Aguarde 15 minutos.');
  if (!passwordOk(String(fd.get('password') || ''))) { await record('login', c); err('Senha incorreta.'); }
  await startSession();
  redirect('/admin');
}
export async function logout() { await endSession(); redirect('/login'); }
