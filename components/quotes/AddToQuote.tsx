'use client';
import { useState } from 'react';
import { useQuote } from './QuoteProvider';
type P = { id: string; name: string; slug: string; price: number; image: string | null };
export default function AddToQuote({ product, waHref }: { product: P; waHref: string | null }) {
  const { add } = useQuote();
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  return (
    <div className="mt-6 space-y-3">
      <div className="flex items-center gap-3">
        <label htmlFor="qty" className="text-sm">Quantidade</label>
        <div className="flex items-center rounded-full border border-gold/60">
          <button aria-label="Diminuir" className="px-4 py-2" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
          <input id="qty" inputMode="numeric" value={qty} onChange={(e) => setQty(Math.max(1, Math.min(999, parseInt(e.target.value) || 1)))} className="w-12 bg-transparent text-center outline-none" />
          <button aria-label="Aumentar" className="px-4 py-2" onClick={() => setQty((q) => Math.min(999, q + 1))}>+</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <button className="btn" onClick={() => { add(product, qty); setDone(true); setTimeout(() => setDone(false), 2500); }}>
          {done ? 'Adicionado ✓' : 'Adicionar à lista de orçamento'}
        </button>
        {waHref && <a className="btn-ghost" href={waHref} target="_blank" rel="noopener noreferrer">Solicitar pelo WhatsApp</a>}
      </div>
      <p className="sr-only" role="status">{done ? 'Produto adicionado à lista' : ''}</p>
    </div>
  );
}
