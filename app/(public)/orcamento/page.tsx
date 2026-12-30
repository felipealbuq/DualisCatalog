'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useQuote } from '@/components/quotes/QuoteProvider';
import { brl, waLink } from '@/lib/format';

type Res = { id: string; total: number; whatsapp: string | null; items: { name: string; unit_price: number; quantity: number; subtotal: number }[] };

export default function Orcamento() {
  const { items, ready, total, setQty, remove, clear } = useQuote();
  const [form, setForm] = useState({ name: '', phone: '', notes: '', website: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [link, setLink] = useState('');

  async function submit() {
    setErr(''); setBusy(true);
    try {
      const r = await fetch('/api/quotes', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...form, items: items.map((i) => ({ product_id: i.id, quantity: i.qty })) }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Erro ao registrar.');
      const res = d as Res;
      const lines = res.items.map((i) => `• ${i.quantity}x ${i.name} — ${brl(i.unit_price)} un. = ${brl(i.subtotal)}`).join('\n');
      const text = `Olá, Dualis Studio! Gostaria de solicitar um orçamento (ref. ${res.id.slice(0, 8)}):\n\n${lines}\n\n*Total: ${brl(res.total)}*` +
        (form.name ? `\nNome: ${form.name}` : '') + (form.phone ? `\nContato: ${form.phone}` : '') + (form.notes ? `\nObservações: ${form.notes}` : '');
      const href = waLink(res.whatsapp, text);
      setLink(href);
      window.location.href = href;
    } catch (e: any) { setErr(e.message || 'Erro inesperado.'); } finally { setBusy(false); }
  }

  if (!ready) return <p>Carregando…</p>;
  if (!items.length) return (
    <div className="rounded-2xl border border-dashed border-gold/60 p-12 text-center">
      <h1 className="text-3xl">Sua lista está vazia</h1><p className="mt-2">Adicione produtos do catálogo para solicitar um orçamento.</p>
      <Link href="/catalogo" className="btn mt-6">Ver catálogo</Link>
    </div>
  );
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
      <div>
        <h1 className="text-4xl">Lista de orçamento</h1>
        <ul className="mt-6 divide-y divide-cream">
          {items.map((i) => (
            <li key={i.id} className="flex gap-4 py-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-cream/60">{i.image && <Image src={i.image} alt="" fill sizes="80px" className="object-cover" />}</div>
              <div className="flex-1">
                <Link href={`/produto/${i.slug}`} className="font-serif text-lg">{i.name}</Link>
                <p className="text-sm">{brl(i.price)} cada</p>
                <div className="mt-2 flex items-center gap-3">
                  <input type="number" min={1} max={999} aria-label={`Quantidade de ${i.name}`} value={i.qty} onChange={(e) => setQty(i.id, Number(e.target.value))} className="field !w-20" />
                  <button onClick={() => remove(i.id)} className="text-sm underline">Remover</button>
                </div>
              </div>
              <p className="text-sm font-medium">{brl(i.price * i.qty)}</p>
            </li>
          ))}
        </ul>
        <button onClick={clear} className="mt-2 text-sm underline">Limpar lista</button>
      </div>
      <aside className="h-fit space-y-3 rounded-2xl border border-cream bg-white/60 p-5">
        <p className="flex justify-between font-serif text-xl"><span>Total estimado</span><span>{brl(total)}</span></p>
        <input className="field" placeholder="Seu nome (opcional)" value={form.name} maxLength={120} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="field" placeholder="Telefone (opcional)" inputMode="tel" value={form.phone} maxLength={40} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <textarea className="field" rows={3} placeholder="Observações" value={form.notes} maxLength={1000} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 opacity-0" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
        {err && <p role="alert" className="text-sm text-red-800">{err}</p>}
        <button className="btn w-full" disabled={busy} onClick={submit}>{busy ? 'Registrando…' : 'Solicitar orçamento pelo WhatsApp'}</button>
        {link && <p className="text-sm">Se o WhatsApp não abriu, <a className="underline" href={link} target="_blank" rel="noopener noreferrer">toque aqui</a>.</p>}
        <p className="text-xs text-brown/80">Os valores finais são confirmados com base nos preços atuais. A solicitação só é considerada atendida após o contato da Dualis Studio.</p>
      </aside>
    </div>
  );
}
