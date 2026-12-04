# Qualidade

Documento interno. Registra os comandos de verificação do projeto, o que cada um prova e as propostas de melhoria ainda não aplicadas. Origem das regras: vibe-coding-toolkit, revisão `7ef68dd`. Medições de 04/12/2026 (Windows 11, Node 26, ESLint 9.39.5, TypeScript 5.9.3, Vitest 5.1).

## Comandos canônicos

Rode na raiz do projeto, em PowerShell.

| Comando | O que cobre | Tempo medido |
|---|---|---|
| `npm run check` | Portão completo, na ordem: lint, lint tipado, typecheck, testes unitários, self-check das regras | ~64 s |
| `npm run lint` | ESLint rápido (`eslint.config.mjs`: Next core-web-vitals + Next TypeScript). Hoje: 0 erros, 3 avisos antigos (`_entrada` sem uso em `core/pncp/client.test.ts`) | ~18 s |
| `npm run lint:typed` | Regras tipadas de promessas (`eslint.typed.config.mjs`), só `.ts`/`.tsx`. Estende o lint rápido, então também mostra os 3 avisos acima | ~35 s |
| `npm run typecheck` | `tsc --noEmit`, TypeScript estrito | ~6 s |
| `npm run test:unidade` | `vitest run --project unidade` (`core/**` e `lib/**`): 98 arquivos, 1285 testes | ~4 s |
| `npm run quality:self-check` | `node scripts/quality/verify.mjs`: testa as regras copiadas do toolkit com o RuleTester do próprio ESLint | ~1 s |
| `npm run build` | Build do Next. **Fora do `check`** de propósito: outra sessão pode estar usando `.next`. Rode à parte, antes de publicar | - |

Regras de uso:

- Nunca rode o projeto `banco` do Vitest nem `db/*.test.ts` (nem `npm test`, que roda os dois projetos): esses testes usam o banco de produção e já esgotaram o pool de conexões. O `check` usa só `--project unidade`.
- `check` não é gancho de Git nem exigência de CI. É comando explícito.
- O lint ignora `.claude/**` e `graphify-out/**` (pastas de ferramenta, fora do Git) e os padrões do Next (`.next`, `out`, `build`).

## Regras tipadas de promessas

Configuração em `eslint.typed.config.mjs` (`parserOptions.projectService`, só `**/*.{ts,tsx}`), separada do lint rápido porque monta o programa TypeScript inteiro.

| Regra | Antes (violações) | Severidade adotada | Depois |
|---|---|---|---|
| `@typescript-eslint/no-floating-promises` | 0 | `error` | 0 |
| `@typescript-eslint/no-misused-promises` | 11 (todas em `components/`) | `warn` | 11 (nenhuma corrigida nesta entrega) |

Nenhuma severidade existente foi alterada e nenhum teste foi apagado.

Onde estão as 11 violações do `no-misused-promises` (função assíncrona passada a atributo/callback que espera retorno vazio, em geral `onClick`):

- `components/licitacao/ficha-edital.tsx`: linhas 298, 321, 327
- `components/propostas/folha-enviar.tsx`: linhas 198, 203
- `components/avisos/sino-avisos.tsx`: 91
- `components/licitacao/botao-assistente.tsx`: 48
- `components/licitacao/botao-compartilhar.tsx`: 51
- `components/licitacao/concorrentes.tsx`: 99
- `components/licitacao/copiar-cnpj.tsx`: 28
- `components/radar/radar-view.tsx`: 566

Plano de redução até zero:

1. Em cada ponto, trocar o handler assíncrono por um wrapper síncrono que dispara a promessa e trata o erro (`onClick={() => { void acao().catch(tratar); }}`), sem mudar o comportamento. Se a ação já trata o erro por dentro, basta o `void`.
2. Conferir cada tela no navegador depois da troca (comportamento de clique, estado de carregando).
3. Quando `npm run lint:typed` mostrar zero avisos dessa regra, mudar `no-misused-promises` para `"error"` em `eslint.typed.config.mjs`.
4. Meta: um arquivo por entrega, começando por `ficha-edital.tsx` (3 pontos). `components/landing/` não tem violação.

Observação de dependência: o parser tipado e as regras vêm de `typescript-eslint`, que já chega via `eslint-config-next`. Nenhuma dependência nova foi instalada. Se um dia o `eslint-config-next` deixar de trazê-lo, declarar `typescript-eslint` em `devDependencies`.

## Regras de qualidade copiadas do toolkit

Pasta `scripts/quality/` (cópia da revisão `7ef68dd`, sem alteração de lógica; só o caminho padrão do `verify.mjs` e comentários de origem):

- `max-lines` (limite 350), `no-direct-console`, `no-direct-data-access`.
- Self-check: `npm run quality:self-check` (passa nas três regras).
- **Não estão ligadas ao `eslint.config.mjs`.** Ligar agora geraria dezenas de avisos e erros e quebraria o `check`. A única mudança no lint é um desvio estreito: `@typescript-eslint/no-require-imports` desligada apenas em `scripts/quality/**/*.cjs`, porque as regras são CommonJS.
- Logger e Drizzle não existem neste projeto: nada relacionado foi aplicado. `no-direct-data-access` exige um contrato de camadas (módulo de dados vs. telas) que não está definido aqui; fica copiada e testada, mas sem uso.

## Limite de 350 linhas: referência e proposta separada

O limite de 350 linhas por arquivo é referência de organização, ainda **não imposto**. Hoje 36 arquivos passam dele. Os 10 maiores:

| Linhas | Arquivo |
|---|---|
| 1317 | `core/whatsapp-alertas.ts` |
| 966 | `core/whatsapp-alertas.test.ts` |
| 818 | `core/cnae-keywords.ts` |
| 796 | `components/pipeline/card-item.tsx` |
| 732 | `lib/whatsapp-alertas-cron.ts` |
| 721 | `components/radar/radar-view.tsx` |
| 709 | `components/pipeline/pipeline-view.tsx` |
| 690 | `core/resultados.ts` |
| 646 | `components/landing/landing.tsx` |
| 588 | `lib/whatsapp-alertas-cron.test.ts` |

Proposta separada (não feita aqui, sem refatoração): dividir em módulos por responsabilidade, um arquivo por entrega, com testes rodando entre cada passo; depois ligar `quality/max-lines` em `warn` com a lista dos legados em `ignore` (baseline) e em `error` para arquivos novos. Cuidado ao extrair: reconferir o tamanho com o lint, não à mão, e rodar o typecheck inteiro (o tipo de retorno inferido pode mudar para quem chama).

## console.* sem logger: proposta separada

Há 157 usos de `console.*` no código de produção e nenhum logger compartilhado. Proposta: criar um helper de log do servidor (nível, contexto, sem dados pessoais nem segredos), migrar por pasta e só então ligar `quality/no-direct-console` em `warn`, depois `error`. Enquanto isso, a regra fica sem uso.

## Revisão de segurança

- Prompt reutilizável: `docs/prompts/revisao-seguranca.md`. Origem: bloco "Prompt" de `docs/prompts/13-security-review.md` do vibe-coding-toolkit, revisão `7ef68dd`, com os limites mantidos (somente leitura, nada de produção, nada instalado, relatório privado fora do repositório) e um bloco de contexto do projeto.
- Como invocar: colar na conversa do agente o pedido descrito no próprio arquivo (modo repositório) ou informar `base`/`head` reais para modo diff. O relatório fica fora do repositório (por exemplo `C:\Users\Administrator\Documents\security-reviews\foxlicitapro\`), nunca no Git nem com o cliente.
- Skill opcional: `differential-review` (Trail of Bits) para o modo diff. Só é usada se já estiver instalada; não é instalada pelo prompt.
- Ainda não executada: este documento registra o procedimento, não uma revisão feita.

## Melhoria do harness (Harness2, método nativo)

Resumo do procedimento (origem: `docs/tools/23-harness2.md` e prompt 15 do toolkit, revisão `7ef68dd`; inspirado no Harness2 do Google Research, sem executar o framework nem reproduzir seus resultados):

1. Partir de uma falha observada de instrução, memória, roteamento de contexto ou uso de ferramenta. Definir antes os critérios de aceite e as entradas iniciais.
2. Capturar a linha de base em uma cópia descartável, com o cliente e o modelo reais, sem copiar credenciais nem dados de produção. Avaliador e entradas originais ficam fora do alcance de escrita do agente de teste.
3. Propor uma única mudança pequena em arquivo do próprio projeto (instruções, memória, guia de ferramentas) e testar do mesmo estado inicial, nas mesmas condições.
4. Inspecionar o diff e rodar de novo os critérios de aceite. Adotar só se houver melhora observada; caso contrário manter a base e registrar a falha.
5. Guardar uma lição curta com evidência, escopo, data e gatilho de invalidação no documento responsável.

Limites: uma comparação de candidato por vez, depois relatar. Um caso que passa é um teste de fumaça, não taxa de confiabilidade. Sem laboratório pago: não usar o CLI oficial, benchmarks com chamada de modelo, API paga, novas dependências, orquestrador nem ganchos automáticos. Nenhuma falha de harness foi observada até agora, então nenhuma comparação foi executada (não rodado).

## Revisão depois de implementar

Escolher o alcance pela área de risco e pelo diff real. Registrar o alvo exato, os chamadores e testes ligados, os achados confirmados e a cobertura. Terminar quando os achados relevantes estiverem resolvidos ou justificados e as verificações afetadas passarem (`npm run check`; `npm run build` à parte quando houver mudança de rota ou configuração).

## Manutenção deste documento

Atualizar junto com scripts e regras. Contagens acima são de 04/12/2026; refazer a medição com `npm run lint:typed` ao mexer nelas.
