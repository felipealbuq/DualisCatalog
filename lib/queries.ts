import { db } from './db';
import type { Category, Product } from './types';

const IMAGES = `coalesce((select json_agg(json_build_object('image_url', i.image_url, 'is_primary', i.is_primary, 'display_order', i.display_order) order by i.is_primary desc, i.display_order)
  from product_images i where i.product_id = p.id), '[]'::json)`;
const BASE = `select p.id, p.name, p.slug, p.short_description, p.description, p.price, p.is_featured, p.created_at,
  case when c.id is null then null else json_build_object('id', c.id, 'name', c.name, 'slug', c.slug) end as category,
  ${IMAGES} as images
  from products p left join categories c on c.id = p.category_id`;
const map = (r: any): Product => ({ ...r, price: Number(r.price), created_at: new Date(r.created_at).toISOString() });

export async function getCategories(): Promise<Category[]> {
  try { return await db(`select id, name, slug, description, image_url from categories where is_active order by display_order, name`); }
  catch (e) { console.error(e); return []; }
}

export async function listProducts(o: { q?: string; category?: string; sort?: string; featured?: boolean; limit?: number } = {}): Promise<Product[]> {
  try {
    const w = ['p.is_published']; const v: any[] = [];
    if (o.featured) w.push('p.is_featured');
    if (o.category) { v.push(o.category); w.push(`c.slug = $${v.length} and c.is_active`); }
    if (o.q) { v.push('%' + o.q.replace(/[%_\\]/g, ' ').trim() + '%'); w.push(`p.name ilike $${v.length}`); }
    const order = o.sort === 'price_asc' ? 'p.price asc' : o.sort === 'price_desc' ? 'p.price desc' : 'p.created_at desc';
    const lim = o.limit ? ` limit ${Math.max(1, Math.floor(o.limit))}` : '';
    return (await db(`${BASE} where ${w.join(' and ')} order by ${order}${lim}`, v)).map(map);
  } catch (e) { console.error(e); return []; }
}

export async function getProduct(slug: string): Promise<Product | null> {
  try { const r = await db(`${BASE} where p.slug = $1 and p.is_published`, [slug]); return r[0] ? map(r[0]) : null; }
  catch (e) { console.error(e); return null; }
}

export async function getWhatsapp(): Promise<string | null> {
  try { const r = await db(`select value from site_settings where key = 'whatsapp_number'`); return r[0]?.value || null; }
  catch (e) { console.error(e); return null; }
}
