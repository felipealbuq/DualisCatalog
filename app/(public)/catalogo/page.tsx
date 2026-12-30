import Link from 'next/link';
import { getCategories, listProducts } from '@/lib/queries';
import ProductCard from '@/components/catalog/ProductCard';
export const metadata = { title: 'Catálogo' };

export default async function Catalogo({ searchParams }: { searchParams: Promise<{ q?: string; categoria?: string; ordem?: string }> }) {
  const sp = await searchParams;
  const [cats, products] = await Promise.all([getCategories(), listProducts({ q: sp.q, category: sp.categoria, sort: sp.ordem })]);
  return (
    <div>
      <h1 className="text-4xl">Catálogo</h1>
      <form className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]" role="search">
        <input name="q" defaultValue={sp.q} placeholder="Buscar por nome" aria-label="Buscar por nome" className="field" />
        <select name="categoria" defaultValue={sp.categoria || ''} aria-label="Categoria" className="field">
          <option value="">Todas as categorias</option>{cats.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <select name="ordem" defaultValue={sp.ordem || 'recentes'} aria-label="Ordenar" className="field">
          <option value="recentes">Mais recentes</option><option value="price_asc">Menor preço</option><option value="price_desc">Maior preço</option>
        </select>
        <button className="btn">Filtrar</button>
      </form>
      <div className="mt-10">
        {products.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gold/60 p-12 text-center"><p>Nenhum produto encontrado.</p><Link href="/catalogo" className="mt-3 inline-block underline">Limpar filtros</Link></div>
        )}
      </div>
    </div>
  );
}
