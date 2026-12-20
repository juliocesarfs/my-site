# Guia — cards no GitHub Issues

Guia adaptador do [workflow](../workflow.md) para projetos cujo quadro
(`{{TICKET_TOOL}}`) é o GitHub Issues do próprio repositório. O protocolo é o
mesmo: estados, portões, PR, carimbos e registros não mudam. Este guia diz
**somente** como cada operação que o workflow descreve no quadro é feita no
GitHub Issues.

## Acesso

- `gh` CLI (`{{CODE_HOST_CLI}}`) instalado e autenticado na conta do operador
  humano (`gh auth status` deve mostrar a conta e o escopo `repo`). Repositório
  `{{TICKET_PROJECT}}`.
- Toda escrita sai na conta do operador humano que controla os agentes. Não use
  outra conta, token alheio nem conta compartilhada.
- Todo comando `gh` informa o repositório explicitamente (`-R {{TICKET_PROJECT}}`)
  ou roda a partir de um diretório cujo `origin` foi conferido.
- Se o `gh` não estiver instalado, autenticado ou não enxergar o repositório,
  pare e informe o bloqueio; não opere o quadro pela tela como substituto.

## Preparação do repositório (uma vez, pelo operador)

Os estados da esteira são representados por labels. Crie-as uma vez:

```sh
gh label create "status:refining"       -c FBCA04 -d "Esteira: em refinamento"         -R {{TICKET_PROJECT}}
gh label create "status:refined"        -c 0E8A16 -d "Esteira: refinado, elegível"     -R {{TICKET_PROJECT}}
gh label create "status:in-development" -c 1D76DB -d "Esteira: em desenvolvimento"     -R {{TICKET_PROJECT}}
gh label create "status:in-gates"       -c 5319E7 -d "Esteira: QA e review em curso"   -R {{TICKET_PROJECT}}
gh label create "status:pr-ready"       -c 0052CC -d "Esteira: PR pronto p/ humano"    -R {{TICKET_PROJECT}}
gh label create "status:blocked"        -c B60205 -d "Esteira: bloqueado/aguardando"   -R {{TICKET_PROJECT}}
```

Um GitHub Project (board) é opcional; se existir, as labels continuam sendo a
fonte do estado e o Project apenas as reflete.

## Equivalências

| Workflow (quadro) | GitHub Issues |
|---|---|
| key do card | `GH-<n>`, onde `<n>` é o número da issue (padrão `{{CARD_KEY_PATTERN}}`). Use essa forma em branch, título de PR, mensagens e `.agent-runtime/GH-<n>/`. |
| link do card | `https://github.com/{{TICKET_PROJECT}}/issues/<n>` |
| ler o card | `gh issue view <n> -R {{TICKET_PROJECT}} --json number,title,body,labels,assignees,state,milestone,comments,updatedAt` |
| responsável | `assignees` com o login GitHub do operador; confirme o login com `gh api user --jq .login` e com o operador antes do primeiro claim — nunca adivinhe |
| status | label `status:*` (seção Status); issue fechada só pelo humano ou pelo merge |
| iteração ativa | milestone aberto, se o operador usar; senão não aplicável |
| comentário | `gh issue comment <n> -R {{TICKET_PROJECT}} --body-file <arquivo>` |
| anexo de evidência | imagem embutida em comentário (seção Evidência) |
| vínculo entre cards | menção `#<n>` no corpo ou comentário; sub-issues, se habilitadas |
| vínculo com o PR | `Refs #<n>` no corpo do PR e `GH-<n>` no título. Não use `Closes #<n>`: fechar o card é decisão humana no merge. |
| spec vinculada | corpo da issue e, quando citado, arquivo em `docs/specs/` |

## Status

| Estado da esteira | Label | Observação |
|---|---|---|
| `DISCOVERED` | nenhuma `status:*` | issue aberta, ainda não avaliada |
| `REFINING` | `status:refining` | |
| `REFINED` | `status:refined` | único estado elegível para claim |
| `CLAIMED` / `IN_DEVELOPMENT` | `status:in-development` | com assignee = operador |
| `DRAFT_PR_OPEN` / `QA_RUNNING` / `REVIEW_RUNNING` | `status:in-gates` | |
| `PR_READY` | `status:pr-ready` | não implica merge nem deploy; diga isso na observação final |
| qualquer impedimento | `status:blocked` (mantendo a anterior removida) | registrar o motivo em comentário |

- Troca de estado = remover a label anterior e adicionar a nova no mesmo
  comando: `gh issue edit <n> -R {{TICKET_PROJECT}} --remove-label <antiga> --add-label <nova>`.
- Uma issue tem no máximo uma label `status:*`. Se encontrar mais de uma,
  trate como conflito e pergunte ao operador.
- Card pendente não pode parecer elegível. A esteira nunca fecha nem exclui
  issues.

## Claim

O GitHub não oferece escrita condicional por revisão nas issues; a
coordenação do workflow (§4) é a guarda:

1. Releia `assignees`, `labels` e `updatedAt` imediatamente antes de gravar. Se
   mudaram desde a autorização, emita `CLAIM_CONFLICT` sem mutação.
2. Grave em um único comando:
   `gh issue edit <n> -R {{TICKET_PROJECT}} --add-assignee <login> --remove-label status:refined --add-label status:in-development`.
3. Releia a issue por leitura independente (`gh issue view ... --json assignees,labels`)
   e confirme os dois campos antes de criar branch e worktree.

## Branch, PR e registro

- Branch: `{{BRANCH_PATTERN}}`, por exemplo `feature/GH-12-header-responsivo`,
  criada a partir de `{{BASE_BRANCH}}` atualizada.
- Draft PR: `gh pr create -R {{TICKET_PROJECT}} --draft --base {{BASE_BRANCH}} --head <branch> --title "GH-<n>: <título>" --body-file <arquivo>`;
  o corpo contém `Refs #<n>`.
- Carimbos de QA e review são comentários no PR (`gh pr comment`), conforme o
  §14 do workflow. Releia o comentário publicado conferindo uma âncora de
  conteúdo.
- Liberação: `gh pr ready <pr> -R {{TICKET_PROJECT}}`, só depois dos dois
  carimbos no SHA atual.
- Comentários na issue seguem o §14 (até quinze linhas, sem tabela de gates).

## Escrita e releitura

- Create/edit não provam nada; só leitura independente. Depois de editar,
  releia labels, assignees e corpo: Actions ou automações do repositório podem
  alterá-los depois da gravação.
- Ao criar item autorizado (§16 do workflow), use `gh issue create` com
  `status:refining` ou sem label de status, conforme autorizado, e inclua o
  link do card de origem.

## Evidência

O `gh` CLI não envia arquivos para issues ou PRs. As capturas ficam antes em
`.agent-runtime/GH-<n>/evidencias/`, com nome por critério. Para anexar, o QA
arrasta a imagem para o comentário pela tela do GitHub, no navegador do
operador, e confere por leitura independente (`gh issue view --comments`) que
o comentário contém a imagem (`https://github.com/user-attachments/...`). Sem
sessão do GitHub no navegador, o QA registra o bloqueio, preserva as capturas
e não afirma que anexou. O QA não digita senha nem faz login no GitHub.
