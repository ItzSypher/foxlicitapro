# Onboarding

Documento interno da Fox. Para quem vai mexer no código do FoxLicita Pro pela primeira vez.

## Rodar local

No PowerShell, na raiz do projeto:

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

O painel abre em http://localhost:3000.

### Variáveis de ambiente

Os valores nunca ficam no Git nem nos docs. Peça ao Wallace as chaves do `.env.local`. Os nomes e o que cada uma faz estão comentados em `.env.example`. Onde cada chave vive em produção (variáveis da Vercel) está em `docs/ONDE-ESTA-TUDO.md`, que não lista nomes de variáveis, só os serviços.

As essenciais para subir o painel: `DATABASE_URL`, `APP_SECRET` (mínimo 32 caracteres) e `APP_PASSWORD` (senha só do primeiro acesso). As demais (Gemini, Resend, Evolution, Zernio, Alerta Licitação, `CRON_SECRET`) ligam recursos opcionais; sem elas o painel funciona sem esses recursos.

Atenção: a `DATABASE_URL` aponta para o banco de produção. Não existe banco de desenvolvimento separado, então qualquer escrita na sua máquina vai para dados reais.

## Comandos

| Para | Comando |
|---|---|
| Servidor de desenvolvimento | `npm run dev` |
| Build de produção | `npm run build` |
| Lint | `npx eslint . --ignore-pattern ".claude/**"` |
| Testes unitários | `npx vitest run --project unidade` |
| Migration | `npm run db:migrar` (só com OK do dono) |

NUNCA rode o projeto `banco` do vitest (`db/*.test.ts`) nem `npm test` puro, que o inclui. Esses testes usam o banco de produção e já esgotaram o pool de conexões. Use sempre `--project unidade`.

## Regras do dia a dia

- Texto e commits em português do Brasil.
- Migration, commit e deploy só com OK do dono.
- Material para cliente (páginas, PDFs, e-mails) não cita IA, ferramentas, hospedagem, plano ou preço de infraestrutura.
- Na landing, as classes de estilo começam com `lp-`.
- O Next deste projeto tem mudanças em relação ao que se conhece: antes de mexer, leia o guia certo em `node_modules/next/dist/docs/`.

## Mapa dos docs

| Documento | Para quê |
|---|---|
| `README.md` | Visão geral e comandos |
| `docs/SISTEMA.md` | Arquitetura e telas (parte 1 produto, parte 2 técnica) |
| `docs/ONDE-ESTA-TUDO.md` | Infraestrutura: onde roda cada parte e quem acessa |
| `docs/LOG.md` | Decisões e histórico de mudanças |
| `docs/PLANO.md` | Plano do produto e custos |
| `docs/MODELO-NEGOCIO.md` | Modelo de negócio e revenda |
| `docs/MANUAL-VENDEDOR.md` | Manual de venda |
| `PRODUCT.md` | Público, tom e propósito do produto |
| `DESIGN.md` | Sistema visual |
| `docs/quality.md` | Lint e qualidade |
| `docs/setup.md` | Ambiente de desenvolvimento, skills e ferramentas |
| `docs/onboarding.md` | Este documento |

A cada entrega, atualize `docs/SISTEMA.md`, `docs/LOG.md` e a página pública `/documentacao`, com prints.
