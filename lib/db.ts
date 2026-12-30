import 'server-only';
import { neon } from '@neondatabase/serverless';
import { STATEMENTS } from './schema';

let _sql: ReturnType<typeof neon> | null = null;
export function getSql() {
  if (!_sql) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) throw new Error('DATABASE_URL não configurada');
    _sql = neon(url);
  }
  return _sql;
}

let ready: Promise<void> | null = null;
export function ensureSchema(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const sql = getSql();
      const r: any = await sql.query(`select to_regclass('public.rate_limits') as t`, []);
      if (r[0]?.t) return;
      for (const st of STATEMENTS) await sql.query(st, []);
    })().catch((e) => { ready = null; throw e; });
  }
  return ready;
}

/** Executa SQL parametrizado ($1, $2…). Nunca concatene dados do usuário no texto. */
export async function db(text: string, params: any[] = []): Promise<any[]> {
  await ensureSchema();
  return (await getSql().query(text, params)) as any[];
}
