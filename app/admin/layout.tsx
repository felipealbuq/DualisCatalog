import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { requireAdmin } from '@/lib/auth';
import { logout } from '@/lib/auth-actions';
export const metadata = { title: 'Painel', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const nav = [['/admin', 'Painel'], ['/admin/produtos', 'Produtos'], ['/admin/categorias', 'Categorias'], ['/admin/orcamentos', 'Orçamentos'], ['/admin/config', 'Configurações']];
  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_1fr]">
      <aside className="border-b border-cream bg-cream/50 p-5 md:border-b-0 md:border-r">
        <p className="flex items-center gap-2"><Image src="/logo-mark.png" alt="" width={32} height={32} className="h-[32px] w-[32px]" /><span className="font-serif text-lg tracking-[.25em] text-brown">DUALIS <span className="text-gold">STUDIO</span></span></p>
        <nav className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm md:flex-col" aria-label="Admin">
          {nav.map(([h, l]) => <Link key={h} href={h} className="text-brown hover:underline">{l}</Link>)}
          <Link href="/" target="_blank" className="text-brown/70 hover:underline">Ver catálogo ↗</Link>
        </nav>
        <form action={logout} className="mt-4"><button className="text-sm underline">Sair</button></form>
      </aside>
      <div className="p-5 md:p-10">{children}</div>
    </div>
  );
}
