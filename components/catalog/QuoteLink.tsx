'use client';
import Link from 'next/link';
import { useQuote } from '@/components/quotes/QuoteProvider';
export default function QuoteLink() {
  const { count, ready } = useQuote();
  return (
    <Link href="/orcamento" className="btn-ghost relative whitespace-nowrap" aria-label={`Lista de orçamento, ${count} itens`}>
      Orçamento{ready && count > 0 && <span className="ml-2 rounded-full bg-brown px-2 text-xs text-offwhite">{count}</span>}
    </Link>
  );
}
