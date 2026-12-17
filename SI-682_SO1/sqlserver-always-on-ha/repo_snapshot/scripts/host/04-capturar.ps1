<#
  HOST - Captura la pantalla de las VMs encendidas (evidencia para el informe).
  Uso: .\04-capturar.ps1 -Nombre '05-cluster'      (una captura por VM encendida)
#>
param([string]$Nombre = 'vm', [string[]]$VMs = @('DC-SRV01','SQL-SRV01','SQL-SRV02'))
$vb = 'C:\Program Files\Oracle\VirtualBox\VBoxManage.exe'
$dir = Join-Path $PSScriptRoot '..\resultados\capturas'
New-Item -ItemType Directory -Path $dir -Force | Out-Null
$dir = (Resolve-Path $dir).Path
$encendidas = (& $vb list runningvms) -join "`n"
foreach ($n in $VMs) {
    if ($encendidas -notmatch "`"$n`"") { Write-Host "[=] $n apagada, se omite" -ForegroundColor Yellow; continue }
    $ruta = Join-Path $dir ("{0}-{1}-host-{2}.png" -f $Nombre, $n, (Get-Date -Format 'HHmmss'))
    & $vb controlvm $n screenshotpng $ruta
    if ($LASTEXITCODE -eq 0) { Write-Host "[OK] $ruta" -ForegroundColor Green }
}
