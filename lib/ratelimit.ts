import 'server-only';
import { db } from './db';

export async function tooMany(bucket: string, client: string, max: number, minutes: number, globalMax?: number) {
  await db(`delete from rate_limits where created_at < now() - interval '1 day'`);
  const r = await db(
    `select (count(*) filter (where client_hash = $2))::int as mine, count(*)::int as total
       from rate_limits where bucket = $1 and created_at > now() - make_interval(mins => $3)`,
    [bucket, client, minutes],
  );
  return r[0].mine >= max || (globalMax !== undefined && r[0].total >= globalMax);
}
export const record = (bucket: string, client: string) =>
  db(`insert into rate_limits (bucket, client_hash) values ($1, $2)`, [bucket, client]);
