import Link from 'next/link';
import Image from 'next/image';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { brl } from '@/lib/format';
import { deleteProduct, toggleProduct } from '../actions';
import ConfirmForm from '@/components/admin/ConfirmForm';
import Flash from '@/components/admin/Flash';

export default async function Produtos({ searchParams }: { searchParams: Promise<{ erro?: string; msg?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const list: any[] = await db(`select p.id, p.name, p.price, p.is_published, p.is_featured, c.name as category_name,
    (select i.image_url from product_images i where i.product_id = p.id order by i.display_order limit 1) as image
    from products p left join categories c on c.id = p.category_id order by p.created_at desc`);
  return (
    <div>
      <div className="flex items-center justify-between"><h1 className="text-4xl">Produtos</h1><Link href="/admin/produtos/novo" className="btn">Novo produto</Link></div>
      <div className="mt-6"><Flash erro={sp.erro} msg={sp.msg} /></div>
      {!list.length ? <p className="rounded-2xl border border-dashed border-gold/60 p-10 text-center">Nenhum produto cadastrado.</p> : (
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-brown/70"><tr><th className="p-2">Produto</th><th>Categoria</th><th>Preço</th><th>Status</th><th>Destaque</th><th></th></tr></thead>
          <tbody className="divide-y divide-cream">
            {list.map((p) => {
              const img = p.image;
              return (
                <tr key={p.id}>
                  <td className="flex items-center gap-3 p-2"><span className="relative h-12 w-12 overflow-hidden rounded-lg bg-cream/60">{img && <Image src={img} alt="" fill sizes="48px" className="object-cover" />}</span>{p.name}</td>
                  <td>{p.category_name || '—'}</td><td>{brl(Number(p.price))}</td>
                  <td><form action={toggleProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="is_published" /><input type="hidden" name="value" value={String(!p.is_published)} />
                    <button className="underline">{p.is_published ? 'Publicado (despublicar)' : 'Rascunho (publicar)'}</button></form></td>
                  <td><form action={toggleProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="is_featured" /><input type="hidden" name="value" value={String(!p.is_featured)} />
                    <button className="underline">{p.is_featured ? 'Sim' : 'Não'}</button></form></td>
                  <td className="space-x-3 whitespace-nowrap"><Link href={`/admin/produtos/${p.id}`} className="underline">Editar</Link>
                    <ConfirmForm action={deleteProduct} message={`Excluir "${p.name}" e suas fotos? Esta ação não pode ser desfeita.`}><input type="hidden" name="id" value={p.id} /><button className="text-red-800 underline">Excluir</button></ConfirmForm></td>
                </tr>);
            })}
          </tbody></table></div>)}
    </div>
  );
}
