import type { ReactNode } from 'react';
import Header from '@/components/catalog/Header';
import Footer from '@/components/catalog/Footer';
import { QuoteProvider } from '@/components/quotes/QuoteProvider';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <QuoteProvider>
      <Header />
      <main className="mx-auto min-h-[70vh] max-w-6xl px-5 py-10">{children}</main>
      <Footer />
    </QuoteProvider>
  );
}
