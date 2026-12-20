# my-site

Site em **Next.js (App Router) + TypeScript**, gerenciado com **npm**.
Repositório: `juliocesarfs/my-site` (GitHub). Branch base: `master`.

Requer **Node.js 22.12+** (ver `.nvmrc`); versões anteriores quebram o Vitest.

## Comandos

| Ação | Comando |
|---|---|
| instalar | `npm ci` |
| dev local | `npm run dev` |
| build | `npm run build` |
| testes unitários (Vitest) | `npm test` / `npx vitest run <arquivo>` |
| lint | `npm run lint` |
| typecheck | `npm run typecheck` (gera os tipos de rota e roda `tsc --noEmit`) |
| e2e (Playwright) | `npx playwright test` |

A fonte de verdade desses valores é `.specs/agent-workflow/runtime.json`.

## Esteira multiagente (ai-squad)

Este repositório usa a esteira de `.specs/agent-workflow/` (origem:
github.com/lucasmarujo/ai-squad). Ela leva uma issue do GitHub até um PR pronto
para revisão humana, passando por coordenador, desenvolvedor, QA e reviewer.

- Regras: `.specs/agent-workflow/workflow.md` (prevalece em conflito com este arquivo).
- Quadro: GitHub Issues, guia `.specs/agent-workflow/guides/github-issues.md`; key `GH-<n>`.
- Adaptadores Claude Code: `.claude/agents/*.md`.
- Estado operacional: `.agent-runtime/` na raiz do repositório principal (ignorado pelo Git).
- Iniciar: `./scripts/start-squad.ps1` (ou `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 claude --agent coordenador --teammate-mode in-process`).

## Convivência com o Orca

O Orca é só a interface (terminais, diffs, acompanhamento). Os worktrees da
esteira são da esteira:

- O coordenador roda no **repositório principal** (`C:/Users/julio/orca/projects/my-site`),
  não num worktree criado pelo Orca, porque `.agent-runtime/` vive ali.
- Worktrees da esteira ficam em `C:/Users/julio/orca/projects/my-site-worktrees/`.
- Worktrees do Orca ficam em `C:/Users/julio/orca/workspaces/my-site/`. Agentes
  da esteira não criam, movem, travam nem removem worktrees nessa pasta, e o
  operador não usa o Orca para remover worktrees da esteira.
