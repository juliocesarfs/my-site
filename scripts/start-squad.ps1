# Inicia o coordenador da esteira ai-squad (modo local) a partir da raiz do repositório principal.
# Uso (terminal do Orca, PowerShell):  ./scripts/start-squad.ps1
$repoRoot = Split-Path -Parent $PSScriptRoot
$mainRoot = (git -C $repoRoot rev-parse --path-format=absolute --git-common-dir) -replace '[\\/]\.git$', ''
if ((Resolve-Path $repoRoot).Path -ne (Resolve-Path $mainRoot).Path) {
    Write-Warning "Você está num worktree ($repoRoot). Inicie o coordenador no repositório principal: $mainRoot"
    exit 1
}
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    Write-Warning "gh CLI não encontrado. Instale (winget install GitHub.cli) e rode 'gh auth login'."
    exit 1
}
New-Item -ItemType Directory -Force (Join-Path (Split-Path -Parent $mainRoot) 'my-site-worktrees') | Out-Null
Set-Location $mainRoot
$env:CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS = "1"
claude --agent coordenador --teammate-mode in-process
