# Giltec Climatização — site e painel de leads

Next.js 16 (App Router). Textos do site em `lib/content.ts`; pendências do cliente em `PLACEHOLDERS.md`.

## Rodar no computador

```bash
npm install
npm run senha-master   # pergunta a senha e imprime a linha ADMIN_MASTER_HASH=...
```

Cole a linha impressa num arquivo `.env.local` (ele não vai para o GitHub) e rode:

```bash
npm run dev
```

- Site: http://localhost:3000
- Painel: http://localhost:3000/admin

No computador, sem as variáveis do Upstash, os dados vão para `.data/banco-local.json` (só para teste).
Para testar o build de produção localmente com esse arquivo: `GILTEC_DB_LOCAL=1`.

## Publicar na Vercel (banco online)

**Em uso desde 12/2026:** banco Postgres **Neon** (plano grátis), recurso `giltec-leads`, que cria `DATABASE_URL`.
As tabelas são criadas sozinhas no primeiro uso. O Upstash abaixo é só uma alternativa.

1. Na Vercel, importe o repositório do GitHub.
2. No projeto, abra **Storage** e conecte um banco **Upstash Redis**. A integração cria sozinha
   `KV_REST_API_URL` e `KV_REST_API_TOKEN` (também são aceitos `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`).
3. Em **Settings → Environment Variables**, crie `ADMIN_MASTER_HASH` com o valor gerado por `npm run senha-master`
   (só o que vem depois do `=`).
4. Faça um **Redeploy**.
5. Teste: envie o formulário no site publicado, entre em `/admin`, confira o lead e exclua o teste.

Sem o banco configurado, o formulário mostra erro e o link de contato. Ele nunca finge que salvou.

## Painel `/admin`

| Quem | Como entra | Pode |
|---|---|---|
| Admin master | senha definida em `ADMIN_MASTER_HASH` | ver e gerenciar leads, excluir leads, criar/editar/remover usuários |
| Equipe | código criado pela master | ver leads, mudar status, WhatsApp, exportar planilha |

- Cada mudança de status registra quem fez e quando (passe o mouse em "por …" para ver o histórico).
- Para **trocar a senha master**: gere um novo hash, atualize a variável na Vercel e faça redeploy. As sessões antigas caem.
- Remover um usuário ou trocar o código dele derruba o acesso na hora.

### Segurança

- Nenhuma senha fica no código. No banco ficam apenas hashes scrypt com sal.
- Sessão em cookie `httpOnly` + `SameSite=Strict` (12 h); o banco guarda só o hash do token.
- Os leads só saem de `/api/admin/*`, que confere o login no servidor.
- Limites: 8 tentativas de login por IP a cada 15 min (100 no total); 10 envios do formulário por IP por hora (300 por dia).
- **Não** coloque senhas, `.env.local` ou a pasta `.data/` no GitHub.
- Os leads são dados pessoais (LGPD): use códigos individuais, remova quem sair da equipe e exclua o lead se o cliente pedir.
