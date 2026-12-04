# Setup do ambiente de desenvolvimento

Documento interno da Fox. Registra como o ambiente de trabalho deste projeto foi montado, o que cada ferramenta cobre e o que ficou pendente de decisão do dono.

- Toolkit de referência: `vibe-coding-toolkit`, revisão `7ef68dd`
- Data do setup: 2026-12-04
- Fontes lidas só para leitura (nenhum script do toolkit foi executado): repositório do toolkit na revisão acima, mais os repositórios de cada skill listados abaixo.

## Versões

| Item | Versão |
|---|---|
| Node | 26.14 |
| npm | 11.21 |
| Next | 16.4.6 |
| React | 19.3 |
| TypeScript | 5.9.3 |
| ESLint | 9.39 |
| vitest | 5.1 |
| Banco | Postgres (Supabase) pelo pacote `postgres`, sem ORM |

## Política de delegação

- Agentes: `haiku-ops` (teste e log longos), `sonnet-criador` (cria arquivos novos), `sonnet-aplicador` (aplica mudança em vários arquivos).
- Tarefa de código com mais de um arquivo segue a skill `orquestrador`.
- Opus só quando o dono pedir (`/revisar-opus`, `/model opus` ou modo plano com `opusplan`).
- Commit, deploy e migration só com OK do dono.

## Skills locais instaladas

Escopo do projeto, copiadas (`--copy`, por causa do Windows), sem instalação global. Ficam em `.claude/skills/<nome>/` e o lockfile é `skills-lock.json` na raiz (mantido). `.claude/` está no `.gitignore` por decisão do dono; o `skills-lock.json` não está e vai no Git, então quem clonar restaura com `npx skills install`.

| Skill | Origem | Licença no frontmatter |
|---|---|---|
| vercel-react-best-practices | vercel-labs/agent-skills | MIT |
| vercel-composition-patterns | vercel-labs/agent-skills | MIT |
| vercel-react-view-transitions | vercel-labs/agent-skills | MIT |
| web-design-guidelines | vercel-labs/agent-skills | não declara |
| writing-guidelines | vercel-labs/agent-skills | não declara |
| vercel-optimize | vercel-labs/agent-skills | não declara |
| find-skills | vercel-labs/skills | não declara |
| next-dev-loop | vercel/next.js (canary) | não declara |
| next-bundle-optimizer | vercel/next.js (canary) | não declara |
| supabase-postgres-best-practices | supabase/agent-skills | MIT |
| differential-review | trailofbits/skills | não declara |

Verificação feita em 2026-12-04: `npx skills list --agent claude-code` lista as 11. O instalador só copia arquivos; nenhuma skill roda script na instalação. A `vercel-optimize` traz scripts `.mjs` em `scripts/`, mas eles só rodam se o agente os chamar durante o uso. A `differential-review` declara `allowed-tools: Read Write Grep Glob Bash` no frontmatter (permissões de uso, não execução na instalação). A auditoria do `skills.sh` marcou `writing-guidelines` com aviso de risco médio (Snyk, 2 pontos); a skill é só de texto e foi mantida, mas vale reler antes de confiar nela.

Não aplicado, decisão: `deploy-to-vercel` e `vercel-cli-with-tokens`. Deploy só com OK do dono, então as skills que o automatizam não entram.

shadcn: o projeto usa shadcn (existe `components.json`, estilo `base-nova`, e o pacote `shadcn` em `package.json`). O briefing do setup não pediu a skill de shadcn; ela fica como item a decidir (ver "Decisões a rever").

## Matriz de cobertura

| Área | Estado |
|---|---|
| Superpowers, Ponytail, Context7 | Plugins ativados em `~/.claude/settings.json`. Carregam ao reabrir o app; ainda não testados numa sessão nova. |
| Graphify | 0.9.126 instalado via uv (com `+sql`). Grafo em `graphify-out/`, fora do Git. `.graphifyignore` criado. Para regenerar: `graphify update .` |
| RTK | Bloqueado. Aguarda OK do dono para baixar o binário oficial do Windows. |
| Caveman, memória, skills Anthropic, Obsidian | Reaproveitados do que já existia. |
| Subagentes | Reaproveitados (`haiku-ops`, `sonnet-criador`, `sonnet-aplicador`). |
| Hooks | Hook do impeccable. |
| Navegador e DevTools | Navegador embutido do app. |
| Vercel (React, composição, transições, design web, texto, otimização) | Skills locais, ver tabela acima. Deploy fica de fora por decisão. |
| Next.js | `next-dev-loop` e `next-bundle-optimizer`, locais. |
| Postgres | `supabase-postgres-best-practices`, local (serve para Postgres em qualquer provedor). |
| Revisão de segurança de diff | `differential-review`, local. |
| shadcn | Se aplica (há `components.json`); skill não instalada, ver decisões. |
| Codex | Não se aplica: o fluxo usa só o Claude Code. |
| Sentry | Não se aplica: não há serviço de monitoramento contratado. |
| aia-harness | Não se aplica: é para projetos que adotam esse harness, e este não adota. |
| Conserto de CI | Bloqueado: o projeto não tem CI. |
| Harness2 | Só o procedimento, sem instalação. |
| Lint e qualidade | Feito em outra frente: ver `docs/quality.md`. |

## Como repetir o setup

1. Instale Node 26.14 ou superior e rode `npm install` na raiz.
2. Restaure as skills: `npx --yes skills@latest install` (lê o `skills-lock.json`). Para instalar uma a uma, no PowerShell: `npx --yes skills@latest add <origem> --skill <nome> --agent claude-code --copy --yes`.
3. Confira: `npx --yes skills@latest list --agent claude-code`.
4. Grafo do código: `graphify update .` (gera `graphify-out/`; não vai para o Git).
5. Reabra o app para os plugins de `~/.claude/settings.json` carregarem.
6. Confirme que `eslint` roda sem erro novo: `npx eslint . --ignore-pattern ".claude/**"`.

## Decisões a rever

- RTK: dar OK para baixar o binário Windows oficial, ou descartar.
- Plugins Superpowers, Ponytail e Context7: testar numa sessão nova e registrar o resultado aqui.
- Skill de shadcn: instalar ou não, já que o projeto usa shadcn.
- `deploy-to-vercel` e `vercel-cli-with-tokens`: continuam fora enquanto o deploy depender do OK do dono.
- `writing-guidelines`: avaliar o aviso de risco médio da auditoria e manter ou remover.
- CI: sem CI não há conserto de CI; reavaliar se o projeto passar a ter.
