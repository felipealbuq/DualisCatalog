import Link from 'next/link';
import Image from 'next/image';
import { brl, coverUrl } from '@/lib/format';
import type { Product } from '@/lib/types';
export default function ProductCard({ p }: { p: Product }) {
  const img = coverUrl(p);
  return (
    <Link href={`/produto/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-cream bg-cream/60">
        {img ? <Image src={img} alt={p.name} fill sizes="(max-width:640px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
             : <span className="absolute inset-0 grid place-items-center text-xs text-brown/60">Sem foto</span>}
        {p.is_featured && <span className="absolute left-3 top-3 rounded-full bg-offwhite/90 px-3 py-1 text-[11px] tracking-wide text-brown">Destaque</span>}
      </div>
      <div className="mt-3 space-y-0.5">
        {p.category && <p className="text-xs uppercase tracking-widest text-gold">{p.category.name}</p>}
        <h3 className="font-serif text-lg leading-tight">{p.name}</h3>
        <p className="text-sm">{brl(p.price)}</p>
      </div>
    </Link>
  );
}
