'use client';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { upload as blobUpload } from '@vercel/blob/client';
import { parseBRL, slugify } from '@/lib/format';
import { discardImage, saveProduct } from '@/app/admin/actions';

type Img = { image_url: string; storage_path: string; isNew?: boolean };

async function toWebp(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const r = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Falha ao converter a imagem'))), 'image/webp', 0.85));
}

export default function ProductForm({ categories, initial }: { categories: { id: string; name: string }[]; initial: any }) {
  const router = useRouter();
  const [id] = useState<string>(initial?.id ?? crypto.randomUUID());
  const [f, setF] = useState({
    name: initial?.name ?? '', slug: initial?.slug ?? '', short: initial?.short_description ?? '', desc: initial?.description ?? '',
    price: initial ? Number(initial.price).toFixed(2).replace('.', ',') : '', category: initial?.category_id ?? '',
    featured: !!initial?.is_featured, published: !!initial?.is_published,
  });
  const [slugTouched, setSlugTouched] = useState(!!initial);
  const [imgs, setImgs] = useState<Img[]>(initial?.images ?? []);
  const [msg, setMsg] = useState<{ t: 'e' | 's'; m: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [pending, start] = useTransition();
  const set = (k: string, v: any) => setF((s) => ({ ...s, [k]: v }));

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setMsg(null);
    const added: Img[] = [];
    for (const file of Array.from(files)) {
      try {
        if (imgs.length + added.length >= 12) throw new Error('Limite de 12 fotos por produto.');
        const blob = await toWebp(file);
        if (blob.size > 5 * 1024 * 1024) throw new Error(`${file.name}: maior que 5 MB.`);
        const ext = blob.type === 'image/webp' ? 'webp' : 'png';
        const path = `products/${id}/${crypto.randomUUID()}.${ext}`;
        let res;
        try { res = await blobUpload(path, blob, { access: 'public', handleUploadUrl: '/api/blob-upload', contentType: blob.type }); }
        catch { throw new Error(`Falha no envio de ${file.name}.`); }
        added.push({ image_url: res.url, storage_path: res.pathname, isNew: true });
      } catch (e: any) { setMsg({ t: 'e', m: e.message || 'Falha no upload.' }); }
    }
    setImgs((a) => [...a, ...added]); setBusy(false);
  }
  const move = (i: number, d: number) => setImgs((a) => { const b = [...a], j = i + d; if (j < 0 || j >= b.length) return a; [b[i], b[j]] = [b[j], b[i]]; return b; });
  const primary = (i: number) => setImgs((a) => [a[i], ...a.filter((_, n) => n !== i)]);
  async function remove(i: number) {
    const im = imgs[i];
    if (im.isNew) await discardImage(im.image_url); // nunca salva: não deixa órfã
    setImgs((a) => a.filter((_, n) => n !== i));
  }
  function save() {
    setMsg(null);
    const price = parseBRL(f.price || '0');
    if (!f.name.trim()) return setMsg({ t: 'e', m: 'Informe o nome.' });
    if (Number.isNaN(price) || price < 0) return setMsg({ t: 'e', m: 'Preço inválido. Use o formato 1234,56.' });
    start(async () => {
      const r = await saveProduct({
        id, name: f.name, slug: f.slug || slugify(f.name), short_description: f.short || null, description: f.desc || null,
        price, category_id: f.category || null, is_published: f.published, is_featured: f.featured,
        images: imgs.map(({ image_url, storage_path }) => ({ image_url, storage_path })),
      });
      if ('error' in r) setMsg({ t: 'e', m: r.error });
      else { setMsg({ t: 's', m: 'Produto salvo.' }); router.push('/admin/produtos?msg=' + encodeURIComponent('Produto salvo.')); router.refresh(); }
    });
  }

  return (
    <div className="mt-6 grid max-w-3xl gap-4">
      {msg && <p role={msg.t === 'e' ? 'alert' : 'status'} className={`rounded-xl px-4 py-2 text-sm ${msg.t === 'e' ? 'bg-red-100 text-red-900' : 'bg-cream text-brown'}`}>{msg.m}</p>}
      <label className="grid gap-1 text-sm">Nome *<input className="field" value={f.name} maxLength={200}
        onChange={(e) => { set('name', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)); }} /></label>
      <label className="grid gap-1 text-sm">Endereço da página (slug)<input className="field" value={f.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)); }} /></label>
      <label className="grid gap-1 text-sm">Descrição curta<input className="field" value={f.short} maxLength={300} onChange={(e) => set('short', e.target.value)} /></label>
      <label className="grid gap-1 text-sm">Descrição completa<textarea className="field" rows={6} maxLength={5000} value={f.desc} onChange={(e) => set('desc', e.target.value)} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">Preço (R$) *<input className="field" inputMode="decimal" placeholder="0,00" value={f.price} onChange={(e) => set('price', e.target.value.replace(/[^\d.,]/g, ''))} /></label>
        <label className="grid gap-1 text-sm">Categoria<select className="field" value={f.category} onChange={(e) => set('category', e.target.value)}>
          <option value="">Selecione…</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      </div>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.featured} onChange={(e) => set('featured', e.target.checked)} />Em destaque na página inicial</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.published} onChange={(e) => set('published', e.target.checked)} />Publicado (visível no catálogo)</label>
      </div>
      <div>
        <p className="text-sm">Fotografias <span className="text-brown/70">(a primeira é a principal; convertidas para WebP, até 12)</span></p>
        <input type="file" accept="image/*" multiple disabled={busy} onChange={(e) => { upload(e.target.files); e.target.value = ''; }} className="mt-2 text-sm" />
        {busy && <p className="mt-1 text-sm">Enviando…</p>}
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {imgs.map((im, i) => (
            <li key={im.storage_path} className="rounded-xl border border-cream p-2 text-xs">
              <div className="relative aspect-square overflow-hidden rounded-lg bg-cream/60"><Image src={im.image_url} alt={`Foto ${i + 1}`} fill sizes="150px" className="object-cover" /></div>
              <p className="mt-1">{i === 0 ? '★ Principal' : `Foto ${i + 1}`}</p>
              <div className="mt-1 flex flex-wrap gap-2">
                <button type="button" onClick={() => move(i, -1)} aria-label="Mover para trás">←</button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Mover para frente">→</button>
                {i > 0 && <button type="button" className="underline" onClick={() => primary(i)}>Principal</button>}
                <button type="button" className="text-red-800 underline" onClick={() => remove(i)}>Remover</button>
              </div>
            </li>))}
        </ul>
      </div>
      <div className="flex gap-3"><button className="btn" disabled={pending || busy} onClick={save}>{pending ? 'Salvando…' : 'Salvar produto'}</button>
        <button type="button" className="btn-ghost" onClick={() => router.push('/admin/produtos')}>Cancelar</button></div>
    </div>
  );
}
