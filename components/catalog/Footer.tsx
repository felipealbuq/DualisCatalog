import Image from 'next/image';
import Link from 'next/link';
import { getWhatsapp } from '@/lib/queries';
import { waLink } from '@/lib/format';
export const dynamic = 'force-static';
export default async function Footer() {
  const wa = await getWhatsapp();
  return (
    <footer id="contato" className="mt-16 border-t border-cream bg-cream/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-3"><Image src="/logo-mark.png" alt="" width={36} height={36} className="h-[36px] w-[36px]" /><span className="font-serif text-xl tracking-[.28em] text-brown">DUALIS <span className="text-gold">STUDIO</span></span></p>
          <p className="mt-2 text-sm">Duas mentes, infinitas possibilidades.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/catalogo" className="btn-ghost">Ver catálogo</Link>
          {wa && <a className="btn" href={waLink(wa, 'Olá, Dualis Studio!')} target="_blank" rel="noopener noreferrer">Falar no WhatsApp</a>}
        </div>
      </div>
      <p className="pb-6 text-center text-xs text-brown/70">© {new Date().getFullYear()} Dualis Studio</p>
    </footer>
  );
}
