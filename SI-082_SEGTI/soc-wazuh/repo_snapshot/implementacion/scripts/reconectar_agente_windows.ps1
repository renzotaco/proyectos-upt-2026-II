# Reapunta el agente Wazuh de esta VM (IIS) hacia un manager en otra
# computadora (red puente/Bridged), y reinicia el servicio.
#
# Ejecutar como Administrador (clic derecho -> Ejecutar con PowerShell -> Si a UAC).
# Uso: .\reconectar_agente_windows.ps1 -NuevaIP 10.20.30.45

param(
    [Parameter(Mandatory=$true)]
    [string]$NuevaIP
)

$ErrorActionPreference = "Stop"
$conf = "C:\Program Files (x86)\ossec-agent\ossec.conf"

if (-not (Test-Path $conf)) {
    Write-Output "No se encontro $conf. ¿Es esta la VM correcta (IIS)?"
    exit 1
}

Write-Output "=== IP actual configurada ==="
Select-String -Path $conf -Pattern "<address>.*</address>"

Copy-Item $conf "$conf.bak.$(Get-Date -Format yyyyMMddHHmmss)"
(Get-Content $conf) -replace '<address>[^<]*</address>', "<address>$NuevaIP</address>" | Set-Content $conf

Write-Output "=== IP nueva aplicada ==="
Select-String -Path $conf -Pattern "<address>.*</address>"

Write-Output "=== Reiniciando el servicio del agente ==="
$svc = Get-Service | Where-Object { $_.Name -like "*wazuh*" -or $_.DisplayName -like "*wazuh*" } | Select-Object -First 1
if (-not $svc) {
    Write-Output "No se encontro el servicio Wazuh por nombre. Abrir services.msc y reiniciar manualmente el servicio del agente."
    exit 1
}
Restart-Service -Name $svc.Name -Force
Start-Sleep -Seconds 3
Get-Service -Name $svc.Name | Select-Object Name, Status

Write-Output ""
Write-Output "=== Ultimas lineas de ossec.log (deberia mostrar 'Connected to the server') ==="
Get-Content "C:\Program Files (x86)\ossec-agent\ossec.log" -Tail 15
