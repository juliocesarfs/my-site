# AGENTS.md

As convenções gerais do repositório estão em [`CLAUDE.md`](CLAUDE.md), que vale
para qualquer agente.

Quando a esteira multiagente for ativada, leia as specs em
`.specs/agent-workflow/` a partir de `workflow.md` e `runtime.json`. Em conflito,
prevalece a hierarquia definida em `workflow.md`.

A engine configurada é o Claude Code (`.claude/agents/`). Adaptadores Codex
(`.codex/`) ainda não foram criados.
