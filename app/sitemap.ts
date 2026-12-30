import type { MetadataRoute } from 'next';
import { listProducts } from '@/lib/queries';
import { siteUrl } from '@/lib/format';
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await listProducts();
  return [
    { url: siteUrl(), changeFrequency: 'weekly' },
    { url: `${siteUrl()}/catalogo`, changeFrequency: 'daily' },
    ...products.map((p) => ({ url: `${siteUrl()}/produto/${p.slug}`, lastModified: p.created_at })),
  ];
}
