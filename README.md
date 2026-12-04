# FoxLicita Pro

Serviço de acompanhamento de licitações no CNPJ do cliente. O sistema acha as licitações do ramo da empresa (PNCP e uma segunda fonte), organiza a disputa do começo ao resultado e avisa as pessoas certas pelo WhatsApp.
Um gestor de licitação opera o painel; o dono do CNPJ acompanha.
Feito em Next.js (App Router), React, TypeScript e Postgres (Supabase), publicado na Vercel.

## Comandos

```powershell
npm install                          # dependências
npm run dev                          # servidor local em http://localhost:3000
npm run build                        # build de produção
npx eslint . --ignore-pattern ".claude/**"   # lint
npx vitest run --project unidade     # testes unitários
npm run db:migrar                    # migrations (só com OK do dono)
```

Não rode `npm test` puro nem `db/*.test.ts`: esses testes usam o banco de produção. O `.env.local` com as chaves vem do Wallace; os nomes estão em `.env.example`.

## Documentação

| Documento | Conteúdo |
|---|---|
| `docs/SISTEMA.md` | Arquitetura e telas |
| `docs/ONDE-ESTA-TUDO.md` | Infraestrutura |
| `docs/LOG.md` | Decisões e histórico |
| `docs/PLANO.md` | Plano do produto |
| `docs/MODELO-NEGOCIO.md` | Modelo de negócio |
| `docs/MANUAL-VENDEDOR.md` | Manual do vendedor |
| `PRODUCT.md` | Produto, público e tom |
| `DESIGN.md` | Sistema visual |
| `docs/quality.md` | Lint e qualidade |
| `docs/onboarding.md` | Como começar |
| `docs/setup.md` | Ambiente, skills e ferramentas |
