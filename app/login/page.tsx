import Image from 'next/image';
import { login } from '@/lib/auth-actions';
export const metadata = { title: 'Entrar', robots: { index: false } };
export default async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="mx-auto grid min-h-screen max-w-sm content-center gap-6 px-5">
      <div className="flex flex-col items-center gap-3"><Image src="/logo-mark.png" alt="" width={72} height={72} className="h-[72px] w-[72px]" /><p className="font-serif text-2xl tracking-[.28em] text-brown">DUALIS <span className="text-gold">STUDIO</span></p></div>
      <form action={login} className="space-y-3 rounded-2xl border border-cream bg-white/60 p-6">
        <h1 className="text-2xl">Área administrativa</h1>
        <input name="password" type="password" required autoComplete="current-password" placeholder="Senha" className="field" />
        {sp.erro && <p role="alert" className="text-sm text-red-800">{sp.erro}</p>}
        <button className="btn w-full">Entrar</button>
      </form>
    </div>
  );
}
