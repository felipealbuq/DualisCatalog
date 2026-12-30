import { NextResponse } from 'next/server';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { isAdmin } from '@/lib/auth';

// O navegador envia a foto direto ao Vercel Blob; aqui só autorizamos (apenas admin logado).
export async function POST(req: Request) {
  const body = (await req.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      body, request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await isAdmin())) throw new Error('Não autorizado');
        if (!/^products\/[0-9a-f-]{36}\/[\w.-]+$/.test(pathname)) throw new Error('Caminho inválido');
        return { allowedContentTypes: ['image/webp', 'image/png', 'image/jpeg', 'image/avif'], maximumSizeInBytes: 5 * 1024 * 1024, addRandomSuffix: true };
      },
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(json);
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Erro' }, { status: 400 });
  }
}
