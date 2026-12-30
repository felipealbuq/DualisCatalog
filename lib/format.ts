import type { Product } from './types';
export const brl = (n: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);
export const coverUrl = (p: Pick<Product, 'images'>) => p.images[0]?.image_url ?? null;
export const waLink = (num: string | null | undefined, text: string) =>
  `https://wa.me/${(num || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const slugify = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);
export const parseBRL = (s: string) => Number(s.replace(/\./g, '').replace(',', '.'));
