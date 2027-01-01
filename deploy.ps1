#requires -Version 7
# Publicacao manual de thilia.pt: instala, faz o build, verifica e so depois envia dist/ para o S3 e invalida o CloudFront.
# Uso:     pwsh -NoProfile -File .\deploy.ps1
# Simular: pwsh -NoProfile -File .\deploy.ps1 -Simular    (nao altera nada na AWS)
param([switch]$Simular)

$ErrorActionPreference = 'Stop'
$env:AWS_PROFILE = 'scholion-admin'
# O build de producao usa sempre o dominio definido em astro.config.mjs.
Remove-Item Env:SITE_URL, Env:BASE_PATH -ErrorAction Ignore

function Invoke-Step([string]$Name, [scriptblock]$Command) {
    Write-Host "==> $Name"
    & $Command
    if ($LASTEXITCODE -ne 0) { throw "$Name falhou (codigo $LASTEXITCODE). Nenhum passo seguinte foi executado." }
}

Push-Location $PSScriptRoot
try {
    Invoke-Step 'Instalar' { npm ci }
    Invoke-Step 'Build' { npm run build }
    Invoke-Step 'Verificar' { npm run verificar }
    Invoke-Step 'Publicar' { node ferramentas/publicar.mjs @($Simular ? '--simular' : @()) }
} finally {
    Pop-Location
}
