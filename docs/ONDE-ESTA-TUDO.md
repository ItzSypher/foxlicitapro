# Onde está cada coisa

Documento interno da Fox. Atualizado em 03/12/2026. Mostra onde roda cada parte do FoxLicita Pro, o que custa e quem acessa. As senhas e as chaves **não** ficam aqui: elas estão só nas variáveis da Vercel e no `.env.local` da máquina de quem desenvolve.

## Mapa

| Parte | Onde está | Como entrar | Observação |
|---|---|---|---|
| **Sistema (o app)** | Vercel, projeto `foxlicitapro`, time "sypherbeast's projects", região iad1 (Washington, EUA) | vercel.com, com a conta do Wallace | **Plano Hobby: não permite uso comercial.** Mudar para o Pro antes da 1ª cobrança. Logs ficam só 1 h. |
| **Endereço** | https://licitapro.foxtisolutions.com.br | Público | `/` é a página de apresentação; quem já entrou vai para o Radar. `/documentacao` é a central de ajuda. |
| **Banco de dados** | Supabase, Postgres em `aws-1-us-east-1` (Virgínia, EUA) | supabase.com, com a conta do Wallace | A conexão passa pelo pooler (`aws-1-us-east-1.pooler.supabase.com`). O app usa só a variável `DATABASE_URL`. Conferir o plano em Billing. |
| **Estrutura do banco** | `db/migrations/001…031` neste repositório | `npm run db:migrar`, só com ok | 35 tabelas. A lista por módulo está em `docs/PLANO.md`, seção 3. |
| **Código** | GitHub, ramo `main` | Conta ItzSypher | Cada envio para a `main` publica sozinho na Vercel. |
| **Coleta diária** | Vercel Cron às 7h e 7h30 (`vercel.json`) | Painel da Vercel → Cron Jobs | Coleta do PNCP e do Alerta Licitação, resumo e rascunhos de proposta |
| **Avisos de hora em hora** | pg_cron no Supabase, das 7h às 20h | Supabase → Database → Cron | Chama `/api/cron/alertas` |
| **WhatsApp** | Zernio (API oficial do WhatsApp Business) | Painel da Zernio | Chave em `ZERNIO_API_KEY`. Os modelos das 7h e 15h foram aprovados pela Meta em 27/11. |
| **Segunda fonte de licitações** | Alerta Licitação | Painel do Alerta Licitação | Token em `ALERTA_LICITACAO_TOKEN`; 100 consultas por dia grátis, depois R$ 0,01 |
| **Leitura de edital e conselheiro** | Modelo de linguagem do Google, chamado em `lib/gemini.ts` | Google AI Studio | Chave em variável de ambiente; limite diário por empresa em `core/limite-diario.ts` |
| **Pedidos de teste da página** | Formulário em `/` → e-mail para `PEDIDOS_TESTE_EMAIL` | Caixa de e-mail da Fox | **Falta criar na Vercel:** `PEDIDOS_TESTE_EMAIL` (destino) e `RESEND_FROM` (remetente; sem ele nenhum e-mail do sistema sai hoje). Até lá, o pedido vira uma mensagem pronta no WhatsApp (21) 2070-6930. |
| **Dados do CNPJ** | BrasilAPI (pública) | Não precisa | Usada ao cadastrar empresa |
| **Arquivos (acervo, assinatura, comprovantes)** | Dentro do próprio banco (colunas `bytea` e texto) | | A mover para o Storage do Supabase quando passar de ~50 empresas (`PLANO.md`, seção 3) |
| **Entregas e documentos gerados** | Pasta `entregas/` (fora do git) | Só na máquina | PDFs de reequilíbrio, editais baixados |

## Quem cria o quê

- **Empresa e dono:** o superadmin, em **Admin → Empresas**. "Criar empresa" consulta o CNPJ na Receita (CNAEs entram sozinhos); "Empresa de teste" cria sem consultar.
- **Gestor ligado a várias empresas:** o superadmin, em **Admin → Empresas → Gestores**.
- **Demais pessoas da empresa:** o dono, em **Equipe**.
- **Senha:** quem cria define a primeira. Ainda não há "esqueci minha senha" (está no plano).

## Conta de demonstração para os vendedores

1. Entrar como superadmin → **Admin → Empresas → Criar empresa**.
2. Usar um CNPJ real de demonstração, de preferência do ramo que o vendedor vai mostrar (informática, papelaria, manutenção). Com isso os CNAEs vêm da Receita e o Radar já traz licitações do ramo.
3. Marcar como **teste**, para ela não entrar em contagens e relatórios.
4. Dono: nome do vendedor, e-mail dele e uma senha provisória. O vendedor troca a senha depois, em **Equipe → Minha conta**.
5. Na empresa nova, em **Empresa**: preencher o foco (ex.: "material de escritório, informática") e os estados.
6. No dia seguinte, às 7h, o Radar já vem cheio. Para ver na hora, use **Buscar no PNCP** no Radar.

Um vendedor por empresa de demonstração. A conta de demonstração não deve receber os dados reais de proposta (CPF, banco, assinatura) de clientes.

## Custos que existem hoje

| Item | Hoje | Quando vender |
|---|---|---|
| Vercel | Hobby, grátis | Pro, US$ 20 por mês, **obrigatório** |
| Supabase | Conferir no painel | Pro, US$ 25 por mês, com processamento maior ao passar de ~50 empresas |
| WhatsApp | Por mensagem de modelo (Meta) + plano da Zernio | O maior custo variável (`PLANO.md`, seção 4) |
| Alerta Licitação | Dentro das 100 por dia grátis | Por consulta |
| Leitura de edital | Por uso | Baixo |
