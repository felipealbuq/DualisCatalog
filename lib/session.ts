// Funciona no middleware (edge) e no servidor Node: só usa Web Crypto.
const enc = new TextEncoder();
export const COOKIE = 'dualis_admin';
export const SESSION_SECONDS = 60 * 60 * 24 * 7;

const b64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function hmac(msg: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET ausente ou com menos de 32 caracteres');
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}
export async function createToken() { const p = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS); return `${p}.${await hmac(p)}`; }
export async function verifyToken(t?: string | null) {
  if (!t) return false;
  const [p, sig] = t.split('.');
  const exp = Number(p);
  if (!p || !sig || !exp || exp < Date.now() / 1000) return false;
  let good: string;
  try { good = await hmac(p); } catch { return false; }
  if (sig.length !== good.length) return false;
  let d = 0; for (let i = 0; i < sig.length; i++) d |= sig.charCodeAt(i) ^ good.charCodeAt(i);
  return d === 0;
}
