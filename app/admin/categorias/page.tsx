import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { deleteCategory, saveCategory } from '../actions';
import ConfirmForm from '@/components/admin/ConfirmForm';
import Flash from '@/components/admin/Flash';

function CatFields({ c }: { c?: any }) {
  return (<>
    {c && <input type="hidden" name="id" value={c.id} />}
    <input name="name" required placeholder="Nome" defaultValue={c?.name} className="field" />
    <input name="description" placeholder="Descrição (opcional)" defaultValue={c?.description ?? ''} className="field" />
    <input name="image_url" placeholder="URL da imagem (opcional)" defaultValue={c?.image_url ?? ''} className="field" />
    <input name="display_order" type="number" aria-label="Ordem" defaultValue={c?.display_order ?? 0} className="field !w-24" />
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={c ? c.is_active : true} />Ativa</label>
  </>);
}
export default async function Categorias({ searchParams }: { searchParams: Promise<{ erro?: string; msg?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const data: any[] = await db(`select * from categories order by display_order, name`);
  return (
    <div>
      <h1 className="text-4xl">Categorias</h1><div className="mt-6"><Flash erro={sp.erro} msg={sp.msg} /></div>
      <form action={saveCategory} className="mb-8 flex flex-wrap items-center gap-2 rounded-2xl border border-cream bg-white/60 p-4"><CatFields /><button className="btn">Criar categoria</button></form>
      <div className="space-y-3">
        {(data || []).map((c: any) => (
          <div key={c.id} className="flex flex-wrap items-center gap-2 rounded-2xl border border-cream p-3">
            <form action={saveCategory} className="flex flex-1 flex-wrap items-center gap-2"><CatFields c={c} /><button className="btn-ghost">Salvar</button></form>
            <ConfirmForm action={deleteCategory} message={`Excluir a categoria "${c.name}"?`}><input type="hidden" name="id" value={c.id} /><button className="text-sm text-red-800 underline">Excluir</button></ConfirmForm>
          </div>))}
        {!(data || []).length && <p className="text-sm">Nenhuma categoria cadastrada.</p>}
      </div>
    </div>
  );
}
