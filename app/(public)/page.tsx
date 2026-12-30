import Link from 'next/link';
import Image from 'next/image';
import { getCategories, listProducts } from '@/lib/queries';
import ProductCard from '@/components/catalog/ProductCard';
export const revalidate = 60;

export default async function Home() {
  const [cats, featured, recent] = await Promise.all([getCategories(), listProducts({ featured: true, limit: 8 }), listProducts({ limit: 8 })]);
  return (
    <div className="space-y-16">
      <section className="rounded-3xl bg-cream/60 px-6 py-16 text-center sm:py-24">
        <Image src="/logo-mark.png" alt="Dualis Studio" width={88} height={88} priority className="mx-auto mb-5 h-[88px] w-[88px]" />
        <p className="text-xs uppercase tracking-[.35em] text-gold">Decoração e produtos autorais</p>
        <h1 className="mx-auto mt-4 max-w-2xl text-4xl leading-tight sm:text-6xl">Peças com design para compor o seu espaço</h1>
        <div className="mt-8 flex justify-center gap-3"><Link href="/catalogo" className="btn">Ver catálogo completo</Link><Link href="#contato" className="btn-ghost">Contato</Link></div>
      </section>

      {cats.length > 0 && (
        <section id="categorias" aria-labelledby="cat">
          <h2 id="cat" className="mb-6 text-3xl">Categorias</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {cats.map((c) => (
              <Link key={c.id} href={`/catalogo?categoria=${c.slug}`} className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-cream bg-cream/60">
                {c.image_url && <Image src={c.image_url} alt="" fill sizes="25vw" className="object-cover opacity-70 transition group-hover:opacity-90" />}
                <span className="absolute inset-0 grid place-items-center font-serif text-xl text-brown">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="dest">
        <h2 id="dest" className="mb-6 text-3xl">Em destaque</h2>
        {featured.length ? <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          : <p className="text-sm">Os produtos em destaque aparecerão aqui.</p>}
      </section>

      {recent.length > 0 && (
        <section aria-labelledby="rec">
          <div className="mb-6 flex items-end justify-between"><h2 id="rec" className="text-3xl">Novidades</h2><Link href="/catalogo" className="text-sm underline decoration-gold underline-offset-4">Ver tudo</Link></div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{recent.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}
    </div>
  );
}
