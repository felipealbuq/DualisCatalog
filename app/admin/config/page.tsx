import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { saveWhatsapp } from '../actions';
import Flash from '@/components/admin/Flash';
import Link from 'next/link';
export default async function Config({ searchParams }: { searchParams: Promise<{ erro?: string; msg?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const data = (await db(`select value from site_settings where key = 'whatsapp_number'`))[0];
  return (
    <div className="max-w-md"><h1 className="text-4xl">Configurações</h1><div className="mt-6"><Flash erro={sp.erro} msg={sp.msg} /></div>
      <form action={saveWhatsapp} className="space-y-3"><label className="grid gap-1 text-sm">WhatsApp da Dualis Studio (país + DDD + número)
        <input name="whatsapp" defaultValue={data?.value || ''} inputMode="numeric" placeholder="5585999999999" className="field" /></label><button className="btn">Salvar</button></form>
      <p className="mt-8 text-sm">Para trocar a senha do painel, altere <code>ADMIN_PASSWORD</code> na Vercel e faça um novo deploy. Para encerrar todas as sessões abertas, troque também <code>SESSION_SECRET</code>.</p>
    </div>
  );
}
