# Modelo de negócio: FoxLicita Pro

Documento interno da Fox. Escrito em 03/12/2026. As vendas começam na semana de 07/12/2026. Os números marcados com "a decidir" estão listados no fim, em **Decidir**. O plano de execução está em `docs/PLANO.md`.

---

## 1. Para quem é

| Cliente | Situação | O que ele compra |
|---|---|---|
| **Pequena empresa ou MEI que vende ao governo** (informática, escritório, papelaria, manutenção, serviços de TI) | Perde licitação porque não fica sabendo, não lê o edital a tempo ou monta a proposta na pressa | O sistema e, se quiser, o gestor da Fox operando |
| **Empresa que quer começar a vender ao governo** | Não sabe por onde começar | O sistema com acompanhamento |
| **Consultor ou gestor de licitação** que cuida de vários CNPJs | Faz tudo à mão, em planilha e no portal | O sistema para operar a carteira dele (um login, várias empresas) |
| **Revendedor** (contador, consultor, agência) | Já tem a carteira de empresas | Comissão recorrente por indicar e acompanhar |

**Frase de posicionamento:** "O FoxLicita Pro acha as licitações do seu ramo todo dia, diz se vale a pena e deixa a proposta pronta para você aprovar pelo WhatsApp."

## 2. O que o cliente ganha

Em linguagem de venda, sem citar tecnologia:

| Sem o sistema | Com o sistema |
|---|---|
| Entrar todo dia no portal, filtrar e ler dezenas de avisos | A lista do ramo chega pronta às 7h, com nota de 0 a 100 |
| Ler o edital inteiro para saber o que pedem | Ficha do edital com as exigências marcadas em ✓ e ⚠ |
| Não saber se a licitação dá lucro | Conta de lucro × prejuízo, preço mínimo e quanto caixa ela prende |
| Montar a proposta do zero | Rascunho pronto com os dados e a assinatura da empresa, aprovado com um toque |
| Perder prazo | Aviso no WhatsApp 24 h e 2 h antes |
| Não saber o que o funcionário ou o gestor fez | Tela Início com o que foi feito, as propostas e o retorno do mês |

**Conta de retorno para usar na venda:** uma dispensa média de informática fica entre R$ 8 e 20 mil. Com 20% de margem, uma licitação ganha paga de 2 a 4 meses de mensalidade. A meta da semana do sistema é de 5 a 10 disputas.

**Gancho de prazo:** em **abril de 2027** as prefeituras pequenas passam a ser obrigadas a publicar no PNCP. Vai ter muito mais licitação, e quem já estiver organizado sai na frente.

## 3. Ofertas e preço

| Oferta | Preço | O que inclui |
|---|---|---|
| **FoxLicita Pro** (o cliente opera) | **R$ 1.000/mês** de tabela, **mínimo R$ 800** | 1 CNPJ, até 3 usuários (a decidir), Radar, Pipeline, Propostas, Documentos, Resultados, WhatsApp e assistente. Teste de 14 dias. |
| **Gestor de licitação** (consultor com vários CNPJs) | 1º e 2º CNPJ a R$ 1.000; **a partir do 3º, R$ 800 cada** | Um login para a carteira, com a visão "Minhas empresas" |
| **Acompanhamento Fox** (o gestor da Fox opera no CNPJ do cliente) | Mensalidade + % sobre o contrato ganho (a decidir; sugestão: R$ 1.000 + 3%) | Tudo acima, com a Fox triando, montando e enviando as propostas |

**Quando aceitar R$ 800 (o piso):**

- plano anual pago à vista ou semestral;
- a partir do 3º CNPJ do mesmo comprador;
- campanha de lançamento: os 10 primeiros clientes até 31/12/2026.

Abaixo de R$ 800, só com a aprovação do Wallace.

Os pilotos atuais continuam nas condições combinadas.

## 4. Revenda

- **Comissão de 30% recorrente** sobre o valor **pago**, enquanto o cliente pagar. Ela é paga no mês seguinte ao recebimento.
  - Cliente a R$ 1.000: revendedor R$ 300, Fox R$ 700.
  - Cliente a R$ 800: revendedor R$ 240, Fox R$ 560.
- O revendedor pode dar desconto dentro da faixa de R$ 800 a R$ 1.000. O desconto sai do preço, e a comissão acompanha.
- A Fox cobra o cliente direto. Com isso, o revendedor não emite nota de software e a Fox controla a inadimplência.
- O revendedor faz o primeiro contato, a apresentação e o acompanhamento dos 14 dias de teste. A Fox faz a implantação (CNPJ, ramo, estados, dados da proposta) e o suporte.
- O revendedor **não vê** dados internos do cliente (propostas, CPF, banco, documentos). Vê a situação comercial e o uso.
- Painel de revenda: `docs/PLANO.md`, seção 5.

**Alternativa (não recomendada agora):** atacado. O revendedor paga R$ 500 por CNPJ e revende entre R$ 800 e R$ 1.000. A margem dele seria maior, mas a Fox perde o contato com o cliente final e o controle da cobrança.

## 5. Contas por cliente

| | Por empresa por mês |
|---|---|
| Receita média (mistura de R$ 800 a 1.000) | R$ 900 |
| Custo de sistema (hospedagem, banco, WhatsApp, assistente, fontes) | R$ 12 a 55 (`PLANO.md`, seção 4) |
| Comissão de revenda (quando houver) | R$ 270 |
| **Fica para a Fox (venda direta)** | **~R$ 850** |
| **Fica para a Fox (via revendedor)** | **~R$ 580** |

Implantação: cerca de 2 h por cliente (cadastro, ramo, estados, dados da proposta, primeira proposta junto). Sugestão: taxa de implantação de R$ 0 no lançamento e R$ 500 depois (a decidir).

## 6. Meta: 200 usuários

Com cerca de 3 pessoas por CNPJ, 200 usuários são cerca de **70 empresas**.

| Mês | Empresas pagantes | Receita mensal (R$ 900 médio) |
|---|---|---|
| Dez/2026 | 5 | R$ 4,5 mil |
| Jan/2027 | 15 | R$ 13,5 mil |
| Fev/2027 | 30 | R$ 27 mil |
| Mar/2027 | 50 | R$ 45 mil |
| **Abr/2027** (prefeituras no PNCP) | **70** | **R$ 63 mil** |

Com metade das vendas vindo de revendedores, ficam cerca de R$ 53 mil por mês para a Fox em abril, contra um custo de sistema de R$ 0,8 a 3,9 mil.

## 7. Contrato e regras

- Mensal, sem fidelidade. Cancelamento com 30 dias de aviso.
- O anual dá direito ao piso de R$ 800.
- Pagamento via Pix ou boleto até o dia 10. Com 10 dias de atraso, o acesso fica só para leitura; com 30 dias, é suspenso. Os dados ficam guardados por 90 dias.
- Os dados são do cliente: ele pode exportar e pedir a exclusão (LGPD). Termos de uso e política de privacidade são aceitos no cadastro.
- O sistema não garante vitória em licitação. Ele organiza e avisa, e a decisão e a proposta são do cliente.

## 8. Objeções e respostas (para o revendedor)

| Objeção | Resposta |
|---|---|
| "Já uso o portal de graça." | O portal mostra tudo e não filtra o que é do seu ramo, não lê o edital nem monta a proposta. O sistema faz a triagem de um funcionário. |
| "R$ 1.000 é caro." | Uma licitação ganha paga de 2 a 4 meses. Teste 14 dias e veja quantas apareceram do seu ramo. |
| "Não tenho tempo para operar." | O dono aprova pelo WhatsApp com um toque. Se quiser, o gestor da Fox opera (Acompanhamento). |
| "Nunca vendi para o governo." | Dispensa é o começo mais simples: menos documentos, e o Radar dá prioridade a elas. |
| "E se eu não ganhar?" | Sem fidelidade. O Resultados mostra mês a mês o que foi disputado e ganho. |

## 9. Riscos

| Risco | Como tratar |
|---|---|
| Usar a hospedagem em plano não comercial | Trocar para a Vercel Pro antes da 1ª cobrança |
| Custo do WhatsApp na categoria marketing | Resumo das 15h só para o gestor e modelos reenviados como *utility* |
| O PNCP fora do ar ou lento | Já tratado: duas rotas, cache e tela de dados salvos |
| Vazamento de dado sensível (CPF, RG, banco) | O revendedor sem acesso, auditoria (`SISTEMA.md`, "A melhorar") e os termos |
| Cliente que não usa e cancela | Uso no painel de revenda e acompanhamento nos 14 dias |
| Depender de uma pessoa para a implantação | Roteiro de implantação no manual do revendedor |

---

## Decidido em 03/12/2026

- **Cobrança por usuário, por mês.** Cada CNPJ começa com 1 usuário. Os R$ 1.000 e o piso de R$ 800 citados acima eram só exemplo: o valor ainda não está fechado e sai na proposta comercial.
- **Sem taxa de implantação** neste momento.
- **Reunião com o time de vendas na quarta, 09/12.** Até lá: landing no ar, contas de teste para os vendedores e manual do vendedor (`docs/MANUAL-VENDEDOR.md`).

## Ainda a decidir

1. Valor por usuário e se há desconto por volume ou contrato anual.
2. Comissão do revendedor (sugestão: 30% recorrente sobre o pago).
3. Teste grátis: quantos dias.
4. Acompanhamento Fox: mensalidade + % do ganho?
5. Quem são os primeiros revendedores.
