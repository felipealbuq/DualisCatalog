'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { del } from '@vercel/blob';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { slugify } from '@/lib/format';

const bust = () => revalidatePath('/', 'layout');
const back = (path: string, k: string, m: string): never => redirect(`${path}?${k}=${encodeURIComponent(m)}`);
const uuid = z.string().uuid();
const BLOB = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\//;
const removeBlobs = async (urls: string[]) => { if (urls.length) try { await del(urls); } catch (e) { console.error('blob del', e); } };

const productSchema = z.object({
  id: uuid,
  name: z.string().trim().min(1, 'Informe o nome').max(200),
  slug: z.string().trim().max(120).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Endereço (slug) inválido'),
  short_description: z.string().trim().max(300).nullable().optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  price: z.number().min(0, 'Preço inválido').max(9999999),
  category_id: uuid.nullable(),
  is_published: z.boolean(),
  is_featured: z.boolean(),
  images: z.array(z.object({ image_url: z.string().url(), storage_path: z.string().min(1) })).max(12),
});

export async function saveProduct(input: unknown): Promise<{ ok: true } | { error: string }> {
  await requireAdmin();
  const p = productSchema.safeParse(input);
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  const okImg = (i: { image_url: string; storage_path: string }) => {
    try { return BLOB.test(i.image_url) && new URL(i.image_url).pathname === '/' + i.storage_path && i.storage_path.startsWith(`products/${d.id}/`); } catch { return false; }
  };
  if (!d.images.every(okImg)) return { error: 'Imagem inválida.' };
  if (d.is_published && (d.price <= 0 || !d.category_id || !d.description || d.images.length === 0))
    return { error: 'Para publicar: informe preço, categoria, descrição completa e ao menos uma foto.' };
  try {
    await db(
      `insert into products (id, name, slug, short_description, description, price, category_id, is_published, is_featured)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       on conflict (id) do update set name=excluded.name, slug=excluded.slug, short_description=excluded.short_description,
         description=excluded.description, price=excluded.price, category_id=excluded.category_id,
         is_published=excluded.is_published, is_featured=excluded.is_featured, updated_at=now()`,
      [d.id, d.name, d.slug, d.short_description || null, d.description || null, d.price, d.category_id, d.is_published, d.is_featured]);
  } catch (e: any) {
    return { error: e.code === '23505' ? 'Já existe um produto com esse endereço (slug).' : e.code === '23514' ? 'Para publicar: preço maior que zero, categoria e descrição.' : 'Não foi possível salvar o produto.' };
  }
  try {
    const old = await db(`select id, image_url, storage_path from product_images where product_id = $1`, [d.id]);
    const keep = new Set(d.images.map((i) => i.storage_path));
    const drop = old.filter((o: any) => !keep.has(o.storage_path));
    if (drop.length) { await db(`delete from product_images where id = any($1::uuid[])`, [drop.map((o: any) => o.id)]); await removeBlobs(drop.map((o: any) => o.image_url)); }
    await db(`update product_images set is_primary = false where product_id = $1`, [d.id]);
    const byPath = new Map<string, string>(old.map((o: any) => [o.storage_path, o.id]));
    for (const [i, img] of d.images.entries()) {
      const id = byPath.get(img.storage_path);
      if (id) await db(`update product_images set display_order = $1, is_primary = $2 where id = $3`, [i, i === 0, id]);
      else await db(`insert into product_images (product_id, image_url, storage_path, display_order, is_primary) values ($1,$2,$3,$4,$5)`, [d.id, img.image_url, img.storage_path, i, i === 0]);
    }
  } catch (e) { console.error(e); return { error: 'Produto salvo, mas houve falha ao gravar as fotos. Tente salvar novamente.' }; }
  bust();
  return { ok: true };
}

export async function discardImage(url: string) {
  await requireAdmin();
  if (BLOB.test(url) && new URL(url).pathname.startsWith('/products/')) await removeBlobs([url]);
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get('id') || '');
  if (!uuid.safeParse(id).success) return;
  const imgs = await db(`select image_url from product_images where product_id = $1`, [id]);
  await removeBlobs(imgs.map((x: any) => x.image_url));
  await db(`delete from products where id = $1`, [id]);
  bust();
  redirect('/admin/produtos?msg=' + encodeURIComponent('Produto excluído.'));
}

export async function toggleProduct(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get('id') || '');
  const field = String(fd.get('field') || '');
  const value = fd.get('value') === 'true';
  if (!uuid.safeParse(id).success || !['is_published', 'is_featured'].includes(field)) return;
  if (field === 'is_published' && value) {
    const r = await db(`select count(*)::int as n from product_images where product_id = $1`, [id]);
    if (!r[0].n) back('/admin/produtos', 'erro', 'Adicione ao menos uma foto antes de publicar.');
  }
  let failed = false;
  try { await db(`update products set ${field} = $1, updated_at = now() WHERE id = $2`, [value, id]); } catch { failed = true; } // field vem de lista fixa
  if (failed) back('/admin/produtos', 'erro', 'Para publicar: preço, categoria e descrição são obrigatórios.');
  bust();
  redirect('/admin/produtos');
}

export async function saveCategory(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get('id') || '');
  const name = String(fd.get('name') || '').trim();
  if (!name) back('/admin/categorias', 'erro', 'Informe o nome da categoria.');
  const v = [name, slugify(String(fd.get('slug') || '') || name), String(fd.get('description') || '').trim() || null,
    String(fd.get('image_url') || '').trim() || null, parseInt(String(fd.get('display_order') || '0')) || 0, fd.get('is_active') === 'on'];
  let msg = '';
  try {
    if (id && uuid.safeParse(id).success)
      await db(`update categories set name=$1, slug=$2, description=$3, image_url=$4, display_order=$5, is_active=$6, updated_at=now() where id=$7`, [...v, id]);
    else await db(`insert into categories (name, slug, description, image_url, display_order, is_active) values ($1,$2,$3,$4,$5,$6)`, v);
  } catch (e: any) { msg = e.code === '23505' ? 'Já existe uma categoria com esse nome/endereço.' : 'Não foi possível salvar.'; }
  if (msg) back('/admin/categorias', 'erro', msg);
  bust();
  redirect('/admin/categorias?msg=' + encodeURIComponent('Categoria salva.'));
}

export async function deleteCategory(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get('id') || '');
  if (!uuid.safeParse(id).success) return;
  const r = await db(`select count(*)::int as n from products where category_id = $1`, [id]);
  if (r[0].n) back('/admin/categorias', 'erro', `Categoria em uso por ${r[0].n} produto(s). Desative-a em vez de excluir.`);
  await db(`delete from categories where id = $1`, [id]);
  bust();
  redirect('/admin/categorias?msg=' + encodeURIComponent('Categoria excluída.'));
}

const STATUS = ['iniciada', 'recebido', 'em_negociacao', 'aprovado', 'recusado', 'concluido'];
export async function setQuoteStatus(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get('id') || ''), status = String(fd.get('status') || '');
  if (!uuid.safeParse(id).success || !STATUS.includes(status)) return;
  await db(`update quote_requests set status = $1, updated_at = now() where id = $2`, [status, id]);
  redirect('/admin/orcamentos?msg=' + encodeURIComponent('Status atualizado.'));
}

export async function saveWhatsapp(fd: FormData) {
  await requireAdmin();
  const num = String(fd.get('whatsapp') || '').replace(/\D/g, '');
  if (num.length < 10 || num.length > 15) back('/admin/config', 'erro', 'Informe país + DDD + número (somente dígitos).');
  await db(`insert into site_settings (key, value) values ('whatsapp_number', $1) on conflict (key) do update set value = excluded.value, updated_at = now()`, [num]);
  bust();
  redirect('/admin/config?msg=' + encodeURIComponent('WhatsApp atualizado.'));
}
