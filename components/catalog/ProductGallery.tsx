'use client';
import Image from 'next/image';
import { useState } from 'react';
export default function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return <div className="grid aspect-square place-items-center rounded-2xl bg-cream/60 text-sm text-brown/60">Sem foto</div>;
  const go = (d: number) => setI((n) => (n + d + images.length) % images.length);
  return (
    <div onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-cream bg-cream/40">
        <Image src={images[i]} alt={`${name} — foto ${i + 1}`} fill priority sizes="(max-width:768px) 100vw, 50vw" className="object-contain" />
        {images.length > 1 && (<>
          <button aria-label="Foto anterior" onClick={() => go(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-offwhite/90 px-3 py-2 text-brown">‹</button>
          <button aria-label="Próxima foto" onClick={() => go(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-offwhite/90 px-3 py-2 text-brown">›</button>
        </>)}
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((src, n) => (
            <button key={src} onClick={() => setI(n)} aria-label={`Ver foto ${n + 1}`} aria-current={n === i}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border ${n === i ? 'border-brown' : 'border-cream'}`}>
              <Image src={src} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
