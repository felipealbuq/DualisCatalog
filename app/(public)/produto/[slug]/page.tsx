import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProduct, getWhatsapp } from '@/lib/queries';
import { brl, coverUrl, siteUrl, waLink } from '@/lib/format';
import ProductGallery from '@/components/catalog/ProductGallery';
import AddToQuote from '@/components/quotes/AddToQuote';
export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return { title: 'Produto não encontrado' };
  const desc = p.short_description || p.description?.slice(0, 160) || undefined;
  const img = coverUrl(p);
  return { title: p.name, description: desc, alternates: { canonical: `/produto/${p.slug}` },
    openGraph: { title: p.name, description: desc, url: `/produto/${p.slug}`, images: img ? [img] : [] } };
}

export default async function ProdutoPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const wa = await getWhatsapp();
  const msg = `Olá, Dualis Studio! Tenho interesse neste produto:\n${p.name} — ${brl(p.price)}\n${siteUrl()}/produto/${p.slug}`;
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <ProductGallery images={p.images.map((i) => i.image_url)} name={p.name} />
      <div>
        {p.category && <Link href={`/catalogo?categoria=${p.category.slug}`} className="text-xs uppercase tracking-widest text-gold">{p.category.name}</Link>}
        <h1 className="mt-1 text-4xl leading-tight">{p.name}</h1>
        <p className="mt-3 text-2xl text-brown">{brl(p.price)}</p>
        {p.short_description && <p className="mt-4">{p.short_description}</p>}
        <AddToQuote product={{ id: p.id, name: p.name, slug: p.slug, price: p.price, image: coverUrl(p) }} waHref={wa ? waLink(wa, msg) : null} />
        {p.description && <div className="mt-10 border-t border-cream pt-6"><h2 className="text-2xl">Detalhes</h2><p className="mt-3 whitespace-pre-line leading-relaxed">{p.description}</p></div>}
      </div>
    </div>
  );
}
