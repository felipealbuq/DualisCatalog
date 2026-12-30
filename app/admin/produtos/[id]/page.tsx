import { notFound } from 'next/navigation';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import ProductForm from '@/components/admin/ProductForm';

export default async function EditarProduto({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const cats = await db(`select id, name from categories order by display_order, name`);
  let initial: any = null;
  if (id !== 'novo') {
    if (!z.string().uuid().safeParse(id).success) notFound();
    const r = await db(`select * from products where id = $1`, [id]);
    if (!r[0]) notFound();
    const images = await db(`select image_url, storage_path from product_images where product_id = $1 order by display_order`, [id]);
    initial = { ...r[0], price: Number(r[0].price), images };
  }
  return (
    <div><h1 className="text-4xl">{initial ? 'Editar produto' : 'Novo produto'}</h1>
      <ProductForm categories={cats} initial={initial} /></div>
  );
}
