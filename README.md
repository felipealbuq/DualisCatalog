# &#x20;Dualis Studio Catalog (Vercel + Neon)

Um único projeto Next.js: catálogo público em `/` e painel privado em `/admin`.
Banco: Neon Postgres. Fotos: Vercel Blob. Login do painel: senha única.

## Passo a passo

1. Suba esta pasta para um repositório novo no GitHub e importe na Vercel (projeto `dualis-studio-catalog`, preset Next.js).
2. Na Vercel, aba **Storage**: crie um banco **Neon** e conecte ao projeto (cria `DATABASE\_URL`/`POSTGRES\_URL`).
3. Ainda em **Storage**: crie um **Blob** e conecte ao projeto (cria `BLOB\_READ\_WRITE\_TOKEN`).
4. Em **Settings > Environment Variables**, crie (Production e Preview):

   * `ADMIN\_PASSWORD`: a senha do painel (longa).
   * `SESSION\_SECRET`: 32+ caracteres aleatórios (`openssl rand -base64 32`).
   * `NEXT\_PUBLIC\_SITE\_URL`: a URL do site, sem barra no final.
5. Faça o deploy. As tabelas são criadas sozinhas no primeiro acesso.
6. Abra `/login`, entre com a senha, cadastre o WhatsApp em **Configurações**, crie categorias e produtos.

## Segurança

* O navegador nunca acessa o banco: só o servidor (variáveis sem `NEXT\_PUBLIC\_`).
* `/admin` é protegido no middleware, no layout e em toda ação do servidor. Sessão em cookie assinado (7 dias).
* Login: 5 tentativas erradas bloqueiam o IP por 15 min. Orçamentos: 5 por hora por visitante, 300 por hora no total, preços sempre lidos do banco.
* Upload de fotos só com sessão de admin (token temporário do Blob), máx. 5 MB, convertidas para WebP.
* Trocar `ADMIN\_PASSWORD` altera a senha; trocar `SESSION\_SECRET` encerra todas as sessões.

## Desenvolvimento local

`npm install`, copie `.env.example` para `.env.local`, preencha e rode `npm run dev`.

