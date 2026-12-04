# FoxLicita Pro

Documento interno. Atualizado em 03/12/2026. Onde roda cada parte (banco, hospedagem, rotinas): `docs/ONDE-ESTA-TUDO.md`. A versão pública (sem a parte técnica) fica em https://licitapro.foxtisolutions.com.br/documentacao. Parte 1 é o produto; parte 2 é a técnica.

---

# Parte 1 — Produto

## O que é

Serviço de **acompanhamento de licitações no CNPJ do cliente**. O sistema acha as licitações do ramo da empresa, organiza a disputa do começo ao resultado e avisa as pessoas certas pelo WhatsApp. Um gestor de licitação opera; o dono do CNPJ acompanha.

- **Endereço:** https://licitapro.foxtisolutions.com.br
- **Para quem:** MEIs e pequenas empresas que vendem para o governo (hoje: informática, escritório, papelaria, manutenção).
- **Modelo comercial:** acompanhamento contratado pelo cliente. Pilotos sem valor fixo; próximos clientes pagam.

## O que faz

| Área | O que entrega |
|---|---|
| **Radar** | Licitações abertas do ramo, com nota e selos (Seu foco, Caixa baixo/médio/alto, ~R$ antes de receber), filtros (estados, valor, modalidade, fonte, Pouco caixa e "Caixa até R$ X"), busca por palavra e busca direta no PNCP. Abas de novas, fechando e desertas. Resumo do dia compacto. |
| **Pipeline** | Quadro por etapa até o resultado, ordenado por prazo, com alerta do que fecha hoje sem proposta e vista "Por prazo". Item novo já entra com o responsável padrão (gestor). Adicionar pelo link do PNCP (na tela ou mandando "analisar <link>" no WhatsApp). Item em Disputa conta para a meta da semana. Cabeçalho enxuto (meta da semana numa linha, filtros, vista e link na mesma fileira) para o quadro ocupar o resto da tela. |
| **Licitação** | Botão Compartilhar (título, link do edital no PNCP e link no sistema; no celular abre a folha de compartilhar, no computador copia o texto) e WhatsApp. Cartão Números no topo (valor, preço alvo, caixa, dias sem receber; para o dono, lucro × prejuízo com a comissão e o preço mínimo sem prejuízo), caminho do dinheiro compacto, ficha com exigências em ✓/⚠, itens, arquivos e acervo. Resumo, sinais, texto, nota, semelhantes e concorrentes começam recolhidos. A calculadora fica só como link. |
| **Propostas** | Proposta com dados e assinatura da empresa, revisão e aprovação (ao subir para revisão o dono recebe no WhatsApp o link de leitura sem login, o link do sistema e o botão Aprovar; ao aprovar, o gestor é avisado), envio com comprovante, proposta feita fora do sistema, resultado lido do PNCP. Rascunho automático para as 3 melhores que fecham em até 5 dias. |
| **Custo na proposta** | Cada item tem custo unitário interno (não sai no documento nem no link de leitura). A barra mostra receita, custo e margem; o dono vê também a comissão e o resultado. Com prejuízo ou custo faltando, enviar para revisão pede confirmação, e o aviso do WhatsApp ao dono traz "Prejuízo de R$ X". O assistente só preenche custo com cotação salva ou preço de fornecedor. |
| **Acervo** | Atestados, notas fiscais, contratos e certidões (PDF ou imagem até 4 MB) com área, cliente, período, valor e validade. A licitação sugere o que do acervo serve. |
| **Atestados** | Atestado de capacidade técnica redigido pela empresa (ou pelo assistente) e assinado pelo cliente por link: assinatura na tela, declaração, data, hora, IP, SHA-256 e código de verificação público (/atestado/verificar/<código>). Assinado, vai sozinho para o acervo. Aceita também PDF assinado no gov.br. |
| **Resultados** | O que fechou: ganho, perdido, preços praticados. A meta da semana mostra disputadas, vencidas e R$ ganhos. |
| **Conselheiro** | Assistente que responde sobre a tela aberta e guarda as conversas. O parecer decide só "Vale" ou "Não vale" (sem talvez), com a condição em números (ex.: preço mínimo sem prejuízo), a partir da conta de lucro × prejuízo e do caixa. |
| **Fluxo de caixa** | Só o dono vê (/caixa): ganhas com valor, data prevista de pagamento (prazo do edital ou 30 + 30 dias), custo e comissão de quem opera; a receber, recebido e saldo por mês; botão "Recebi". Comissão padrão em Empresa (padrão 12%) e ajuste por item. |
| **WhatsApp** | 7h para confirmar o dia (propostas para hoje, prazos, meta) e 15h com o andamento do dia (o que andou, o que fecha hoje ou amanhã sem proposta, prazos sem aviso). O gestor recebe o operacional; o dono, o acompanhamento e os avisos de proposta. |

## Quem acessa

| Papel | Acesso |
|---|---|
| **Dono** | Tudo da própria empresa: configura ramo, estados, dados da proposta, equipe. |
| **Gestor** | Opera Pipeline e propostas; o Pipeline abre em "Por prazo" com "Só os meus". Não vê comissão, lucro nem fluxo de caixa. Pode cuidar de várias empresas com um login (seletor no menu). |
| **Membro** | O que o dono marcar em Equipe. |
| **Superadmin** | Cria empresas e liga gestores a elas (Admin). |

Cada empresa só enxerga os próprios dados. O gestor só entra nas empresas que o superadmin ligou a ele.

## Dados que o sistema guarda

- **Empresa:** CNPJ, razão social, endereço, CNAEs (consultados na Receita), foco (termos que mais quer vender), estados atendidos, meta.
- **Pessoas:** nome, e-mail, senha (cifrada, nunca legível), papel, WhatsApp.
- **Proposta:** representante (nome, CPF, RG), dados bancários, imagem da assinatura, propostas, comprovantes de envio.
- **Uso:** Pipeline, histórico de etapas, conversas do conselheiro, mensagens trocadas com o WhatsApp do sistema.
- **Licitações:** dados públicos do PNCP e do Alerta Licitação.

## Fontes de licitação

1. **PNCP** — coleta diária às 7h dos estados escolhidos (dispensa e pregão eletrônico primeiro; depois concorrência eletrônica e presencial, pregão presencial e credenciamento). Licitação que casa com o foco da empresa tem nota mínima 75. Desertas aparecem uma vez por compra e somem quando o órgão reabre. Inclui o que BNC, BLL, Licitanet, Portal de Compras Públicas e Compras RJ publicam no PNCP.
2. **Busca direta no PNCP** — em tempo real, pela palavra.
3. **Alerta Licitação** — diários oficiais e sites de prefeituras pequenas, que só serão obrigadas a usar o PNCP em abril de 2027.

## Regras do WhatsApp

- Só resumo das 7h e prazo urgente (2 h e 24 h). Gestor com várias empresas recebe uma mensagem com um bloco por empresa.
- O WhatsApp só permite texto livre até 24 h depois da última mensagem da pessoa. Fora dela só passa modelo aprovado pelo Meta: às 7h sai o modelo `foxlicita_resumo_7h` (botão "Ver resumo") e às 15h o `foxlicita_andamento_15h` (botão "Ver andamento"); o toque abre a janela e o texto completo chega, com os avisos e prazos que ficaram na fila. Liga com `WA_TEMPLATES_RESUMO=true`. Texto livre "utilitário" na conversa existente não é entregue pelo Meta.
- O gestor recebe "Propostas para hoje" e responde *gerar 1* para receber o rascunho com link e botão Aprovar; o dono é avisado.
- Aviso de proposta (subiu, aprovou, enviou, registrou fora) sai a qualquer hora, porque nasce de uma ação da pessoa.
- *propostas* lista as que pedem ação, numeradas (em revisão primeiro). Responder o número traz o link de leitura sem login, o link do sistema e, para quem aprova, o botão Aprovar. A lista vale 6 h.

---

# Parte 2 — Técnica

## Arquitetura

- **App:** Next.js 16 (App Router, Server Components, Server Actions), TypeScript estrito, Tailwind. Hospedagem Vercel (região iad1, a mesma do banco no us-east-1; o PNCP às vezes dá timeout daqui e a coleta repete), deploy a cada push na `main`.
- **Banco:** Postgres no Supabase, pelo pooler em **modo sessão (porta 5432)** — o modo transação travava com consultas paralelas. Driver `postgres`, `max: 2` e `idle_timeout: 2` por instância (o modo sessão aceita 15 clientes). Migrations manuais em `db/migrations`, aplicadas com `npm run db:migrar` e só com ok.
- **Camadas:** `core/` regras puras e testadas; `db/` consultas (sempre filtradas por `empresa_id`); `lib/` integrações e orquestração; `app/` telas e rotas; `components/` interface.
- **Testes:** Vitest (~1.000 testes de unidade e testes de banco em série), `tsc --noEmit` e ESLint antes de cada commit.

## Integrações

| Serviço | Uso | Acesso |
|---|---|---|
| PNCP consulta (`/api/consulta/v1/contratacoes/proposta`) | Coleta por UF e modalidade, até 60 páginas de 50 | Público |
| PNCP busca (`/api/search/`) | Busca por texto em tempo real | Público |
| PNCP itens/resultados | Detalhe do edital e resultado das propostas | Público |
| Alerta Licitação (`/api/v1/licitacoesAbertas`) | Segunda fonte; 100/dia grátis, depois R$ 0,01 | `ALERTA_LICITACAO_TOKEN` |
| BrasilAPI | Dados do CNPJ ao criar empresa | Público |
| Zernio | WhatsApp (envio, webhook com assinatura) | `ZERNIO_API_KEY`, segredo do webhook |
| Modelo de linguagem | Conselheiro, ficha do edital, rascunho de proposta | Chave em variável de ambiente |
| E-mail | Resumo diário | Variável de ambiente |

## Rotinas

| Quando | Rota | O quê |
|---|---|---|
| 7h | `/api/cron/radar` (Vercel Cron) | Coleta PNCP + Alerta, resumo por e-mail, avisos, resultados, desertas |
| 7h30 | `/api/cron/radar?so=prontas` | Rascunhos de proposta |
| 7h às 20h, hora em hora | `/api/cron/alertas` (pg_cron no Supabase) | WhatsApp |
| Sob demanda | `/api/cron/coleta?ufs=` | Coleta pedida pelo Radar ou estado novo, em chamada separada |

Cache do Radar em `radar_cache` por UF e modalidade; a tela só lê o cache (abre em ~1 s). Cache com mais de 30 min pede nova coleta em segundo plano.

## Como a nota é calculada

| Critério | Máximo | Regra |
|---|---|---|
| Ramo e foco | 30 | CNAE da frente ativa ou termo do **foco da empresa** (tela Empresa). Casou só pelo foco: alerta de que nenhum CNAE cobre o objeto. |
| Modalidade | 25 | Dispensa 25; pregão 10. |
| Local | 20 | Pela distância da base. Serviço feito à distância (site, sistema web, hospedagem) vale 20 dentro das áreas. |
| Documentação | 15 | Dispensa 15; pregão 6. |
| Valor x teto MEI | 10 | Cabe no limite do ano: 10; até 2x: 5; acima: 0. |

Faixas: 75 ou mais é "boa"; de 50 a 74, "atenção"; abaixo de 50, "evitar". Fecha em menos de 6 h rebaixa "boa" para "atenção". MEI acima de R$ 81 mil nunca fica verde.

## Pagamento e caixa

Na licitação, o cartão "Caminho do dinheiro" mostra o caminho do dinheiro (empenho → ordem → entrega/execução → atesto e liquidação → pagamento em N dias), os dias sem receber e o caixa estimado (produto ≈ 80% do valor; serviço presencial ≈ 10%; serviço feito à distância ≈ 0; garantia soma). Sem ficha do edital, usa heurística. No Radar, selos de nível e valor e filtros `?caixa=1` (pouco caixa) e `?caixaMax=` (caixa até R$ X). Lucro × prejuízo em `core/lucro.ts`: receita − custo (cotado ou estimado) − comissão (% do bruto; migration 026: `empresas.comissao_percentual`, `pipeline_itens.comissao_percentual`, `pagamento_previsto`, `recebido_em`, `valor_recebido`). Fluxo de caixa em `core/fluxo-caixa.ts`, `db/fluxo-caixa.ts`, `/caixa`.

## Página pública

`/` (e `/lp`) é a página de apresentação para quem não entrou (`components/landing/`). Dois temas com os mesmos tokens: **preto quente por padrão** e creme por um botão discreto (sol/lua) na pílula do topo; a escolha fica em `localStorage` (com `try/catch`) e a preferência do sistema só vale na primeira visita. Seções: (1) topo com título, frase, campo de WhatsApp com o botão "Pedir teste grátis" (leva ao formulário já preenchido) e, ao lado, uma janela do sistema com dados de exemplo que **fica fixa e troca de tela ao rolar** (Radar, ficha do edital, conta vale/não vale com slider de custo, proposta no WhatsApp), com barras de progresso; (2) Recursos, um bento de seis blocos, todos da mesma altura, em que cada um mostra o sistema fazendo a tarefa em laço: lê o edital e marca as pegadinhas, junta os fornecedores, confere com o CNPJ, os principais portais mais o PNCP por API, o bot de WhatsApp que recebe as mensagens (ficha, aprovação) e o pipeline; (3) Planos: Teste grátis, Empresa ou MEI "Por usuário" em destaque e Consultor, sem valor em reais, e uma linha que leva à seção de parceiro; (4) **Seja parceiro**: calculadora (arrastar quantas empresas indica; o ganho conta com GSAP; pontos e barra animados) e um pedido curto (quem é, quantas empresas atende, o que pode indicar) que abre o WhatsApp do parceiro, (21) 99429-7816 (`WHATSAPP_PARCEIRO` em `contato.ts`, separado do `WHATSAPP_FOX`), com a mensagem pronta; (5) seis perguntas, com o preço explicado, as fontes (principais portais e PNCP por API) e o bot de WhatsApp; (6) o **formulário de pedido de teste**, com uma prévia da mensagem das 7h que se preenche com o primeiro nome e a empresa digitados; rodapé. **Topo:** não há barra nem texto "FoxLicita Pro"; só a raposa redonda fixa no canto (link para o início; no celular é o botão do menu, que abre uma folha com os links) e uma **pílula** fixa no centro que só abre depois de rolar (links, tema, Entrar e o botão). **Botões:** todos no padrão Mercúrio (pílula escura, anel girando, orbe com seta). A calculadora usa `components/landing/parceiro-config.ts`: `COMISSAO = 0.3` (revenda, `MODELO-NEGOCIO.md`), `MENSALIDADE_REFERENCIA` e a flag `MOSTRAR_VALORES`. Com a flag desligada (padrão) a página **não mostra o percentual da parceria nem valor em reais**: o número grande é só quantas mensalidades caem por mês ("com a sua parte em cada uma") e o texto diz "uma parte de cada mensalidade, todo mês, enquanto o cliente ficar"; o 30% fica só no código (`COMISSAO`) e ligar a flag, que passa a mostrar R$ (e portanto a parte), é decisão do dono. **Movimento (GSAP 3.15 + ScrollTrigger):** carregamento de 1,2 s que é só a raposa se enchendo de cor e voando para o canto (só CSS); primeira tela em CSS (título por linha em máscara, painel, números que contam, linhas do Radar uma a uma); cena fixa com pin e scrub só em tela larga (1001px e 600px de altura); títulos por linha, perguntas em escada, planos em cascata com o do meio subindo por último, cartão do formulário que acende na cor da marca ao chegar e campos em sequência; `gsap.matchMedia` dá a versão leve no celular (sem pin longo, cada tela entra uma vez). No tema escuro, em tela larga, o fundo do palco é um shader WebGL2 de luz nas bordas (`edges-shader.ts`, 30 quadros por segundo, para quando sai da tela; sem WebGL2 o fundo fica preto). Sem JS as telas ficam em fila e o conteúdo já está visível; com "reduzir movimento" a página aparece pronta e parada (shader em um quadro). Quem já entrou vai direto para o Radar (`proxy.ts`). Regras visuais em `DESIGN.md`. Prints: `docs/prints/landing-desktop-escuro.png`, `landing-desktop-claro.png`, `landing-celular-escuro.png`, `landing-celular-claro.png`, `landing-cena-conta-escuro.png` e `landing-recursos-escuro.png`, `landing-parceiro-escuro.png` e `landing-parceiro-claro.png`, `landing-menu-celular-escuro.png` e `landing-pedido-previa-claro.png`.

**Pedido de teste** (`components/landing/actions.ts`, validação em `core/pedido-teste.ts`): valida nome, empresa, CNPJ (dígitos), WhatsApp com DDD, ramo e estados; campo-armadilha e tempo mínimo contra robô; 5 pedidos por IP a cada 15 min. Com `PEDIDOS_TESTE_EMAIL` e o envio de e-mail configurados (`RESEND_API_KEY` + `RESEND_FROM`), o pedido chega por e-mail; sem isso, a pessoa recebe a mensagem pronta para enviar no WhatsApp da Fox. O número fica em `components/landing/contato.ts`. Direção visual em `PRODUCT.md`, `DESIGN.md` e `.impeccable/surfaces/`. `/documentacao` é pública e indexável (visão geral, lógica e operação); a seção técnica só aparece para superadmin. `robots.txt` libera `/`, `/documentacao` e `/login`; o resto do sistema não é indexado.

## Rapidez

- Telas leem só o banco; nada chama o PNCP na hora de abrir (exceto a busca direta, sob pedido).
- Filtro, ordenação e paginação no servidor; só a página atual vai ao navegador.
- Coleta longa nunca roda dentro da visita.

## Segurança

**Em vigor**
- Senha com scrypt; sessão em cookie assinado (HMAC, `APP_SECRET`), `httpOnly`, `secure`, `sameSite=lax`, 30 dias, conferida no banco a cada pedido (pessoa ou empresa desativada perde o acesso na hora).
- Isolamento por empresa em toda consulta; empresa ativa do gestor validada contra `usuario_empresas` a cada pedido.
- Permissões por papel conferidas no servidor (`exigirPermissao`, `exigirDono`, `exigirSuperadmin`).
- Rotas de cron exigem `Authorization: Bearer <CRON_SECRET>`; webhook do WhatsApp confere a assinatura do corpo.
- Limite de 5 tentativas de login por e-mail a cada 15 min.
- Cabeçalhos: `X-Frame-Options DENY`, `frame-ancestors 'none'`, `nosniff`, HSTS, `Referrer-Policy`, `Permissions-Policy`.
- Segredos só nas variáveis da Vercel; RLS ligado nas tabelas.

**A melhorar (por prioridade)**
1. Limite de login guardado em memória vale por instância: mover para o banco.
2. RLS não protege o app (conexão com o dono do banco); o isolamento depende do código. Avaliar papel de banco com RLS por empresa.
3. CSP completa (scripts e estilos) ainda não definida.
4. Trocar o token do Alerta Licitação, que apareceu num print.
5. Registro de auditoria de quem viu e alterou dados sensíveis (CPF, RG, banco).
6. Recuperação de senha e verificação em duas etapas para dono e superadmin.

## Variáveis de ambiente

`DATABASE_URL`, `APP_SECRET`, `CRON_SECRET`, `ALERTAS_CRON_SECRET`, `APP_URL`, `ZERNIO_API_KEY` e segredo do webhook, `ALERTA_LICITACAO_TOKEN`, `ALERTA_LICITACAO_MAX_DIA`, `WA_LIMITE_ALERTAS`, `PROPOSTA_PRONTA_ATIVA`, `DESERTAS_ATIVA`, `WA_ENVIO_UTILIDADE` (as três últimas ligadas por padrão; `false` desliga). Lista completa em `.env.example`.

Histórico de decisões: `docs/LOG.md`.
