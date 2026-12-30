export type Img = { image_url: string; is_primary: boolean; display_order: number };
export type Product = {
  id: string; name: string; slug: string; short_description: string | null; description: string | null;
  price: number; is_featured: boolean; created_at: string;
  category: { id: string; name: string; slug: string } | null; images: Img[];
};
export type Category = { id: string; name: string; slug: string; description: string | null; image_url: string | null };
