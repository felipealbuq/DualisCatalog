import { NextResponse } from 'next/server';
import { createHash, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db, ensureSchema, getSql } from '@/lib/db';
import { record, tooMany } from '@/lib/ratelimit';

const schema = z.object({
  name: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(1000).optional(),
  website: z.string().max(0).optional(), // isca anti-robô
  items: z.array(z.object({ product_id: z.string().uuid(), quantity: z.number().int().min(1).max(999) })).min(1).max(50),
});
const fail = (m: string, status: number) => NextResponse.json({ error: m }, { status });

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return fail('Requisição inválida.', 400); }
  const p = schema.safeParse(body);
  if (!p.success) return fail('Dados inválidos. Revise a lista.', 400);
  try {
    const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
    const client = createHash('sha256').update(`${ip}|${process.env.SESSION_SECRET || ''}`).digest('hex');
    if (await tooMany('quote', client, 5, 60, 300)) return fail('Muitas solicitações em pouco tempo. Tente novamente em alguns minutos.', 429);

    // Preços SEMPRE do banco (o valor enviado pelo navegador é ignorado)
    const ids = [...new Set(p.data.items.map((i) => i.product_id))];
    const rows = await db(`select id, name, price from products where is_published and id = any($1::uuid[])`, [ids]);
    const byId = new Map<string, any>(rows.map((r: any) => [r.id, r]));
    if (p.data.items.some((i) => !byId.has(i.product_id))) return fail('Algum produto ficou indisponível. Atualize sua lista.', 422);

    const lines = p.data.items.map((i) => {
      const r = byId.get(i.product_id); const cents = Math.round(Number(r.price) * 100);
      return { product_id: i.product_id, name: r.name as string, qty: i.quantity, unit: cents / 100, subtotal: (cents * i.quantity) / 100 };
    });
    const total = lines.reduce((s, l) => s + Math.round(l.subtotal * 100), 0) / 100;
    const id = randomUUID();
    await ensureSchema();
    const sql = getSql();
    await sql.transaction([
      sql`insert into quote_requests (id, customer_name, customer_phone, customer_notes, total_amount, status)
          values (${id}, ${p.data.name || null}, ${p.data.phone || null}, ${p.data.notes || null}, ${total}, 'iniciada')`,
      ...lines.map((l) => sql`insert into quote_items (quote_request_id, product_id, product_name, unit_price, quantity, subtotal)
          values (${id}, ${l.product_id}, ${l.name}, ${l.unit}, ${l.qty}, ${l.subtotal})`),
    ]);
    await record('quote', client);
    const wa = await db(`select value from site_settings where key = 'whatsapp_number'`);
    return NextResponse.json({ id, total, whatsapp: wa[0]?.value || null,
      items: lines.map((l) => ({ name: l.name, unit_price: l.unit, quantity: l.qty, subtotal: l.subtotal })) });
  } catch (e) {
    console.error('quotes:', e);
    return fail('Não foi possível registrar a solicitação. Tente novamente.', 500);
  }
}
