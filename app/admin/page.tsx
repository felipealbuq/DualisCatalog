import Link from 'next/link';
import Flash from '@/components/admin/Flash';
import { db } from '@/lib/db';
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const sp = await searchParams;
  const [c] = await db(`select (select count(*) from products)::int as total, (select count(*) from products where is_published)::int as pub,
    (select count(*) from categories)::int as cats, (select count(*) from quote_requests)::int as quotes,
    (select count(*) from quote_requests where status in ('iniciada','recebido','em_negociacao'))::int as pending`);
  const recent = await db(`select id, customer_name, status, created_at from quote_requests order by created_at desc limit 5`);
  const cards: [string, number][] = [['Produtos', c.total], ['Publicados', c.pub], ['Rascunhos', c.total - c.pub], ['Categorias', c.cats], ['Solicitações', c.quotes], ['Pendentes', c.pending]];
  return (
    <div>
      <h1 className="text-4xl">Painel</h1>
      <div className="mt-6"><Flash msg={sp.msg} /></div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {cards.map(([l, v]) => <div key={l} className="rounded-2xl border border-cream bg-white/60 p-5"><p className="text-sm">{l}</p><p className="font-serif text-4xl text-brown">{v}</p></div>)}
      </div>
      <h2 className="mt-10 text-2xl">Atividade recente</h2>
      <ul className="mt-3 divide-y divide-cream text-sm">
        {recent.map((r: any) => <li key={r.id} className="flex justify-between py-2"><span>{r.customer_name || 'Sem nome'} · {new Date(r.created_at).toLocaleDateString('pt-BR')}</span><span>{r.status}</span></li>)}
        {!recent.length && <li className="py-2">Nenhuma solicitação ainda.</li>}
      </ul>
      <p className="mt-6"><Link href="/admin/produtos/novo" className="btn">Cadastrar produto</Link></p>
    </div>
  );
}
