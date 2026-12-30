import Image from 'next/image';
import Link from 'next/link';
import QuoteLink from './QuoteLink';
export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-cream bg-offwhite/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-4">
        <Link href="/" className="flex items-center gap-3" aria-label="Dualis Studio, página inicial"><Image src="/logo-mark.png" alt="" width={40} height={40} className="h-[40px] w-[40px]" /><span className="font-serif text-xl tracking-[.28em] text-brown">DUALIS <span className="text-gold">STUDIO</span></span></Link>
        <nav className="ml-6 hidden gap-6 text-sm text-brown md:flex" aria-label="Principal">
          <Link href="/catalogo">Catálogo</Link><Link href="/#categorias">Categorias</Link><Link href="/#contato">Contato</Link>
        </nav>
        <form action="/catalogo" className="ml-auto hidden sm:block" role="search">
          <input name="q" placeholder="Buscar produtos" aria-label="Buscar produtos" className="field w-52 !rounded-full" />
        </form>
        <div className="ml-auto sm:ml-0"><QuoteLink /></div>
      </div>
    </header>
  );
}
