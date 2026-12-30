import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { brl, waLink } from '@/lib/format';
import { setQuoteStatus } from '../actions';
import Flash from '@/components/admin/Flash';

const LABEL: Record<string, string> = { iniciada: 'Iniciada (aguardando contato)', recebido: 'Recebido', em_negociacao: 'Em negociação', aprovado: 'Aprovado', recusado: 'Recusado', concluido: 'Concluído' };

export default async function Orcamentos({ searchParams }: { searchParams: Promise<{ status?: string; de?: string; ate?: string; msg?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const w = ['true']; const v: any[] = [];
  if (sp.status && LABEL[sp.status]) { v.push(sp.status); w.push(`r.status = $${v.length}`); }
  if (/^\d{4}-\d{2}-\d{2}$/.test(sp.de || '')) { v.push(sp.de); w.push(`r.created_at >= $${v.length}::date`); }
  if (/^\d{4}-\d{2}-\d{2}$/.test(sp.ate || '')) { v.push(sp.ate); w.push(`r.created_at < ($${v.length}::date + 1)`); }
  const data: any[] = await db(`select r.*, coalesce((select json_agg(json_build_object('product_name', i.product_name, 'quantity', i.quantity, 'unit_price', i.unit_price, 'subtotal', i.subtotal))
      from quote_items i where i.quote_request_id = r.id), '[]'::json) as quote_items
    from quote_requests r where ${w.join(' and ')} order by r.created_at desc limit 200`, v);
  return (
    <div>
      <h1 className="text-4xl">Orçamentos</h1><div className="mt-6"><Flash msg={sp.msg} /></div>
      <form className="mb-6 flex flex-wrap gap-2" role="search">
        <select name="status" defaultValue={sp.status || ''} className="field !w-auto" aria-label="Status"><option value="">Todos os status</option>{Object.entries(LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <input type="date" name="de" defaultValue={sp.de} className="field !w-auto" aria-label="De" /><input type="date" name="ate" defaultValue={sp.ate} className="field !w-auto" aria-label="Até" />
        <button className="btn">Filtrar</button>
      </form>
      <div className="space-y-4">
        {(data || []).map((r: any) => (
          <article key={r.id} className="rounded-2xl border border-cream bg-white/60 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium">#{r.id.slice(0, 8)} · {r.customer_name || 'Sem nome'} · {new Date(r.created_at).toLocaleString('pt-BR')}</p>
              <p className="font-serif text-lg text-brown">{brl(Number(r.total_amount))}</p>
            </div>
            {r.customer_phone && <p>Contato: <a className="underline" href={waLink(r.customer_phone, 'Olá! Sobre o seu orçamento na Dualis Studio…')} target="_blank" rel="noopener noreferrer">{r.customer_phone}</a></p>}
            <ul className="mt-2 list-disc pl-5">{(r.quote_items || []).map((i: any, n: number) => <li key={n}>{i.quantity}x {i.product_name} — {brl(Number(i.unit_price))} un. = {brl(Number(i.subtotal))}</li>)}</ul>
            {r.customer_notes && <p className="mt-2 italic">“{r.customer_notes}”</p>}
            <form action={setQuoteStatus} className="mt-3 flex gap-2"><input type="hidden" name="id" value={r.id} />
              <select name="status" defaultValue={r.status} className="field !w-auto" aria-label="Status do orçamento">{Object.entries(LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <button className="btn-ghost">Atualizar</button></form>
          </article>))}
        {!(data || []).length && <p className="rounded-2xl border border-dashed border-gold/60 p-10 text-center">Nenhuma solicitação encontrada.</p>}
      </div>
    </div>
  );
}
