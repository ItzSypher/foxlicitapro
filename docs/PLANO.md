# Plano: sistema enxuto e pronto para vender

Documento interno. Escrito em 03/12/2026 e substitui o plano de 19/11 (V1 a V4 e S1 já entregues ou absorvidos aqui). O modelo comercial está em `docs/MODELO-NEGOCIO.md`.

**Problema:** o sistema faz muito e explica pouco. O menu tem 15 itens. A página da licitação tem 13 seções. O Radar usa 8 conceitos próprios (nota, frente, foco, selos de caixa, "Você oferece", desertas, palavras, busca no PNCP). Nenhuma tela responde ao dono quatro perguntas: quanto o sistema me economiza, o que já foi feito, quais propostas estão em andamento e quem é o meu gestor.

**Meta:** 7 itens no menu, uma tela inicial que responda essas quatro perguntas, uma landing page, uma central de ajuda organizada por tarefa e um painel de revenda. Tudo isso sem perder nenhuma função: o que sai do menu continua existindo, só muda de lugar.

---

## 1. Varredura módulo a módulo

O tamanho inclui a rota (`app/(app)/…`) e os componentes da área (`components/…`). Hoje são 26,9 mil linhas em `core/`, `lib/` e `db/`, mais 105 arquivos de teste.

| Módulo | O que faz | Tamanho | O que pesa | Decisão |
|---|---|---|---|---|
| **Radar** | Acha licitações do ramo, dá nota, filtra | 3,6 mil linhas, 24 componentes | É o maior módulo do sistema. Tem 8 conceitos e mais de 10 filtros, e o card mostra até 5 selos. | **Manter e simplificar.** Abre em "Para você", com as 10 melhores do dia; "Ver todas" leva à lista atual. Os filtros avançados ficam numa folha. O card mostra no máximo 2 selos. A nota ganha uma frase: "75+ = vale olhar". |
| **Licitação** | Detalhe, números, ficha, itens, arquivos | 3,5 mil linhas, 21 componentes | 13 seções numa página só: Números, caminho do dinheiro, ficha, itens, arquivos, acervo, resumo, sinais, texto, nota, semelhantes, concorrentes e bloco de serviço. | **3 abas.** *Decisão*: vale ou não, números, prazos e conta de serviço. *Documentos*: ficha, arquivos e acervo. *Detalhes*: itens, concorrentes, semelhantes e texto. |
| **Pipeline** | Quadro por etapa até o resultado | 3,1 mil linhas | O tamanho é razoável. O problema é Encerradas, que é uma tela separada para a mesma lista. | **Manter.** Encerradas vira aba do Pipeline. |
| **Encerradas** | Licitações que já fecharam | 300 linhas | Duplica o Pipeline | **Juntar ao Pipeline** como aba |
| **Propostas** | Montar, revisar, aprovar e enviar | 4 mil linhas, 22 componentes | É o núcleo do valor. Pesa por ter muitas telas. | **Manter.** Fornecedores vira aba aqui. |
| **Calculadora** | Preço e margem | 1,2 mil linhas | Já é só um link na licitação, mas continua no menu. | **Sair do menu.** Fica dentro da licitação e da proposta. |
| **Fornecedores** | Cadastro e preços de fornecedor | 600 linhas | Só é usado na hora de montar o custo da proposta | **Mover para Propostas > Fornecedores** |
| **Acervo** | Atestados, notas, contratos, certidões | 950 linhas | Faz par com Atestados, mas fica em outra tela | **Juntar em "Documentos"** com 2 abas |
| **Atestados** | Atestado assinado pelo cliente por link | 1,2 mil linhas | Mesmo caso do Acervo | **Juntar em "Documentos"** |
| **Resultados** | O que ganhou ou perdeu e os preços praticados | 1,3 mil linhas | Separado do dinheiro | **Manter.** Ganha a aba "Dinheiro", só para o dono, com o atual Fluxo de caixa. |
| **Fluxo de caixa** | A receber, recebido e comissão | 500 linhas | Item solto no menu | **Vira aba de Resultados** |
| **Conselheiro** | Parecer "Vale / Não vale" e conversa | 1,2 mil linhas com o assistente | Já fica como botão flutuante | **Manter como botão.** A página fica só como histórico. |
| **Alertas** | Configuração do WhatsApp | 620 linhas | Separado de Preferências | **Juntar em Configurações > Avisos** |
| **Preferências** | Capital, dias parado, áreas | 460 linhas | Pouco usado | **Juntar em Configurações > Avisos** |
| **Equipe** | Pessoas e permissões | 1,1 mil linhas | O tamanho vem da tela de permissões | **Configurações > Equipe** |
| **Empresa** | CNPJ, foco, dados da proposta, comissão | 960 linhas | Item próprio no menu | **Configurações > Empresa** |
| **Admin / Empresas** | Superadmin cria empresas e liga gestores | 660 linhas | Não tem conceito de venda | **Vira a base do painel de revenda** (seção 5) |
| **Tour e Novidades** | Tour por tela e central de novidades | 760 linhas | O conteúdo é técnico | **Manter.** O texto passa a ser didático: uma frase por tela, "para que serve". |
| **/documentacao** | Página pública | 5 componentes | É o único conteúdo público e está organizado por módulo | **Vira Central de ajuda**, organizada por tarefa (seção 6) |
| **WhatsApp** (lib) | Resumo das 7h e 15h, prazos, propostas | `lib/whatsapp*`, `lib/zernio.ts` | Maior custo variável (seção 4) | **Manter.** Revisar quem recebe o quê. |

### Menu novo: de 15 para 7

| Hoje (15) | Depois (7) |
|---|---|
| Radar, Pipeline, Encerradas, Propostas, Calculadora, Fornecedores, Acervo, Atestados, Resultados, Fluxo de caixa, Alertas, Preferências, Equipe, Empresa, Admin | **Início** · **Radar** · **Pipeline** · **Propostas** · **Resultados** · **Documentos** · **Configurações** (mais **Revenda** e **Admin** só para quem tem esse papel) |

No celular, a barra de baixo mostra Início, Radar, Pipeline, Propostas e "Mais".

### Por papel

- **Dono:** abre em **Início**. Vê o acompanhamento e não precisa operar.
- **Gestor:** abre em **Minhas empresas**: um cartão por cliente com meta, disputas, prazos de hoje e última atividade. Um toque entra na empresa.
- **Revendedor:** abre em **Revenda** (seção 5).

---

## 2. Tela Início: o que o dono precisa ver

Responde as perguntas do dono numa tela só. Todos os dados já existem no banco: `pipeline_historico`, `propostas`, `proposta_eventos`, `radar_cache`, `fichas_edital` e `usuario_empresas`.

| Bloco | Conteúdo | De onde vem |
|---|---|---|
| **O que o sistema fez por você (mês)** | Licitações analisadas, editais lidos, horas economizadas (estimativa: 20 min por edital triado e 2 h por proposta montada) | Radar do mês, fichas, propostas |
| **Seu retorno** | Disputadas, ganhas, R$ ganhos, taxa de vitória, e "R$ ganhos ÷ mensalidade" | Resultados e meta |
| **Propostas** | As que esperam sua aprovação (botão Aprovar), as enviadas e as próximas a fechar | `propostas` |
| **O que foi feito** | Linha do tempo: "Paulo salvou 3 licitações", "proposta da Marinha enviada" | `pipeline_historico`, `proposta_eventos` |
| **Seu gestor** | Nome, foto, WhatsApp e quando agiu pela última vez | `usuario_empresas`, `usuarios` |
| **Seu plano** | Plano, valor e próximo vencimento | Tabela nova `assinaturas` (seção 5) |

---

## 3. Banco de dados

O banco tem 35 tabelas. Por módulo:

| Grupo | Tabelas | Cresce com |
|---|---|---|
| Contas | `empresas`, `usuarios`, `usuario_empresas`, `preferencias`, `palavras_chave` | Clientes (pouco) |
| Radar (compartilhado) | `radar_cache`, `radar_trava`, `radar_desertas`, `radar_desertas_varredura`, `concorrentes_cache`, `concorrentes_buscas` | UFs atendidas, não o número de clientes |
| Radar por empresa | `radar_descartes` | Uso |
| Pipeline | `pipeline_itens`, `pipeline_historico`, `pipeline_comentarios`, `fichas_edital`, `revisao_juridica_passos`, `cotacoes` | Uso (médio) |
| Propostas | `propostas`, `proposta_eventos` (comprovante em texto, até ~600 KB) | Uso (**pesado**) |
| Documentos | `acervo_documentos` (arquivo em `bytea`, até 4 MB), `atestados` | Uso (**pesado**) |
| Fornecedores | `fornecedores`, `fornecedor_precos` | Uso (pouco) |
| Conselheiro | `conselheiro_analises`, `conselheiro_conversas`, `conselheiro_mensagens` | Uso (médio) |
| WhatsApp e avisos | `wa_alertas`, `wa_eventos`, `wa_pendencias`, `wa_config`, `avisos`, `avisos_leituras`, `resumo_envios` | Todo dia, sem limpeza (**cresce sempre**) |

### Riscos para chegar a 200 usuários

1. **Pool de conexões.** Hoje são 15 conexões em modo sessão e `max: 2` por instância. A página caiu em 26/11 com o pool cheio. Com 200 pessoas abrindo o link do WhatsApp às 7h, isso volta a acontecer. *Ação:* subir o processamento do Supabase e medir; avaliar o modo transação (porta 6543) só nas leituras simples; cortar consultas por página.
2. **Arquivos dentro do banco.** Acervo, assinatura e comprovante ficam no Postgres. Com 200 empresas, 30 documentos cada e 1 MB por documento, são cerca de 6 GB. *Ação:* mover para o Supabase Storage (é o mesmo fornecedor, então não entra biblioteca nova) e guardar só o caminho.
3. **Logs que não param de crescer.** `wa_eventos`, `avisos`, `resumo_envios` e `conselheiro_mensagens` não têm limpeza. *Ação:* uma rotina mensal que apaga o que tem mais de 180 dias (o conselheiro fica).
4. **Limite de login em memória.** Já está em "A melhorar". *Ação:* mover para o banco.
5. **RLS** não protege o app, que conecta como dono do banco. Isso não muda agora, mas o revendedor nunca pode ler dado interno da empresa. Isso é regra de código, com teste.

---

## 4. Custos para 200 usuários

São estimativas. Os valores em dólar usam R$ 5,50 e precisam ser conferidos no painel de cada serviço antes de fechar o preço. Os cenários são **A: 70 empresas** (cerca de 3 pessoas por CNPJ) e **B: 200 empresas**.

| Item | Hoje | Cenário A | Cenário B | Observação |
|---|---|---|---|---|
| Hospedagem Vercel | Hobby (grátis) | Pro, ~R$ 110 | ~R$ 110 a 300 | **O plano Hobby não permite uso comercial.** Precisa mudar antes da primeira venda. O Pro também guarda logs por mais tempo (hoje é 1 h). |
| Banco Supabase | conferir o plano | Pro com processamento maior, ~R$ 220 a 360 | ~R$ 360 a 600 | 8 GB inclusos; arquivos vão para o Storage |
| Modelo de linguagem (ficha, conselheiro, rascunho) | baixo | ~R$ 150 a 300 | ~R$ 400 a 800 | Cerca de 3 milhões de tokens por empresa por mês num modelo "lite". Conferir o preço do modelo usado em `lib/gemini.ts`. |
| WhatsApp (Meta + Zernio) | baixo | **R$ 330 a 3.000** | **R$ 900 a 8.500** | 2 modelos por dia × 22 dias × pessoa. Na categoria *utility* custa cerca de US$ 0,007 por mensagem; na *marketing*, cerca de US$ 0,06. A Meta reclassificou os modelos como marketing em 26/11: **é o maior custo e precisa ser conferido**. Somar a mensalidade da Zernio. |
| Alerta Licitação | 100 por dia grátis | ~R$ 0 a 100 | ~R$ 100 a 300 | O cache é por UF, então o custo não cresce por cliente |
| **Total por mês** | | **~R$ 0,8 a 3,9 mil** | **~R$ 1,9 a 10,6 mil** | |
| **Custo por empresa** | | **R$ 12 a 55** | **R$ 10 a 53** | Contra R$ 800 a 1.000 de mensalidade, a margem bruta fica acima de 94% |

**Como baixar o WhatsApp:** o dono recebe só o resumo das 7h; o andamento das 15h vai só para o gestor; os modelos são reenviados para análise como *utility*, sem texto promocional. Com isso o cenário A cai para algo perto de R$ 500 por mês.

---

## 5. Painel de revenda

O objetivo é o revendedor vender, cadastrar o cliente, acompanhar a carteira e ver a comissão sem depender do superadmin e sem ver os dados internos dos clientes.

**Banco (migration 032, só com ok):**

- `revendedores`: id, nome, documento, WhatsApp, e-mail, `comissao_percentual` (padrão 30), `codigo` (link de indicação), ativo, `usuario_id`.
- `empresas.revendedor_id` (nulo = venda direta da Fox).
- `assinaturas`: empresa, plano, `valor_mensal` (aceita de 800 a 1.000), início, `fim_teste`, `proximo_vencimento`, situação (`teste`, `ativa`, `atrasada`, `cancelada`), quem vendeu.
- `pagamentos`: assinatura, competência, valor, `pago_em`, forma.

**Tela `/revenda` (papel novo `revendedor`):**

- Cartões no topo: clientes ativos, em teste, receita do mês, sua comissão do mês e quanto falta receber.
- Carteira: um cliente por linha, com situação, valor, vencimento e **uso** (último acesso, propostas no mês). O uso mostra quem está para cancelar.
- **Novo cliente:** CNPJ → dados da Receita (BrasilAPI, que já existe) → empresa em teste por 14 dias → convite ao dono por WhatsApp e e-mail.
- Link de indicação: a landing com `?rev=código` grava o revendedor no cadastro.
- Material: tabela de preço, apresentação e respostas às objeções.

**Regras:**

- O preço fica entre R$ 800 e R$ 1.000. Abaixo disso, só o superadmin libera.
- O revendedor vê apenas a situação comercial e os números de uso. Não vê propostas, CPF, banco nem documentos.
- A comissão conta sobre o que foi **pago**, não sobre o que foi vendido.
- O superadmin vê todos os revendedores, marca pagamentos e libera descontos.

**Cobrança:** no começo é manual (Pix ou boleto, com o pagamento marcado no painel). A cobrança automática fica para a fase 4 e pede uma integração nova (Asaas ou similar), que será avisada antes.

---

## 6. Landing page e documentação

**Landing (`/`).** Hoje a raiz só manda para `/radar`. Depois, quem não está logado vê a landing e quem está logado vai para Início. A página não cita tecnologia, ferramentas de terceiros nem infraestrutura.

1. **Topo:** "Licitações do seu ramo todo dia, com a proposta pronta para aprovar", com botões "Falar com um consultor" (WhatsApp) e "Ver como funciona".
2. **Para quem:** pequena empresa e MEI que vendem ou querem vender ao governo, e consultor de licitação que cuida de vários CNPJs.
3. **Como funciona, em 3 passos:** cadastro do CNPJ e do ramo → o sistema traz as licitações e a nota → você aprova a proposta pelo WhatsApp.
4. **O que você recebe:** Radar, Pipeline, Propostas, WhatsApp, Documentos e Resultados, com uma frase cada.
5. **Retorno:** a conta "1 licitação ganha paga X meses", com um exemplo real anonimizado.
6. **Planos e preço.**
7. **Perguntas frequentes:** contrato, cancelamento, dados, estados atendidos.
8. **Seja revendedor:** formulário curto.

**Documentação, em três camadas:**

| Camada | Para quem | Onde |
|---|---|---|
| Central de ajuda | Cliente | `/documentacao`, reorganizada por tarefa: "achar licitação", "decidir se vale", "fazer proposta", "acompanhar resultado", "documentos" e "configurar avisos" |
| Manual do revendedor | Revendedor | Página com login em `/revenda/manual`: pitch, objeções, preço, como cadastrar e como ajudar o cliente nos primeiros 14 dias |
| Sistema | Fox | `docs/SISTEMA.md`, que continua como está |

---

## 7. O que bloqueia a venda

Isto precisa estar pronto antes de cobrar o primeiro cliente:

1. Trocar a Vercel para o plano Pro (o Hobby não permite uso comercial).
2. Termos de uso e política de privacidade: o sistema guarda CPF, RG, dados bancários e assinatura (LGPD).
3. Recuperação de senha. Sem ela, todo esquecimento vira suporte.
4. Preço e contrato fechados (`docs/MODELO-NEGOCIO.md`).
5. Landing no ar com o contato.

---

## 8. Cronograma

| Quando | Entrega |
|---|---|
| **Qui 03 a sex 04/12** | Decisões de preço, comissão e data (MODELO-NEGOCIO, seção "Decidir"). Vercel Pro. Rascunho dos termos e da privacidade. |
| **Seg 07/12: início da venda assistida** | Landing no ar. Tabela de preço e manual do revendedor em PDF. A venda é feita com cadastro pelo superadmin, como hoje. |
| **07 a 11/12 (fase 1)** | Menu com 7 itens. Tela Início do dono. Minhas empresas do gestor. Recuperação de senha. Termos no cadastro. |
| **14 a 18/12 (fase 2)** | Migration 032 e painel de revenda: carteira, novo cliente em teste, comissão, link de indicação. Pagamento marcado à mão. |
| **21/12 a 08/01 (fase 3)** | Licitação em 3 abas. Radar "Para você". Documentos (Acervo + Atestados). Configurações unificadas. Central de ajuda por tarefa. |
| **Janeiro (fase 4)** | Arquivos no Storage. Limpeza de logs. Pool do banco. Cobrança automática. WhatsApp como *utility*. |

Cada fase termina com commit, deploy, `SISTEMA.md`, `LOG.md` e `/documentacao` atualizados e prints.
