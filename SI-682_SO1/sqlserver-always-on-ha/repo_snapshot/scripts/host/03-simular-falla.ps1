<#
  HOST - Provoca fallas controladas en las VMs y registra la hora exacta.
  Ejecute primero el cliente de carga (07-cliente-carga.ps1) en DC-SRV01.

  Tipos:
    ApagarVM       Corte de energia de la VM (P3 falla del primario / P4 falla del secundario)
    CortarRed      Desconecta el cable virtual de la VM (P5 particion de red)
    RestaurarRed   Vuelve a conectar el cable
    CortarReplica / RestaurarReplica  Desconecta o reconecta solo la red de replicacion (CP-07)
    Encender       Enciende la VM apagada (reincorporacion)

  Ejemplos:
    .\03-simular-falla.ps1 -VM SQL-SRV01 -Tipo ApagarVM
    .\03-simular-falla.ps1 -VM SQL-SRV02 -Tipo CortarRed ; .\03-simular-falla.ps1 -VM SQL-SRV02 -Tipo RestaurarRed
#>
param(
    [Parameter(Mandatory)][ValidateSet('SQL-SRV01','SQL-SRV02','DC-SRV01')][string]$VM,
    [Parameter(Mandatory)][ValidateSet('ApagarVM','CortarRed','RestaurarRed','CortarReplica','RestaurarReplica','Encender')][string]$Tipo
)
$vb = 'C:\Program Files\Oracle\VirtualBox\VBoxManage.exe'
$log = Join-Path $PSScriptRoot '..\resultados\fallas-host.csv'
$hora = Get-Date
switch ($Tipo) {
    'ApagarVM'     { & $vb controlvm $VM poweroff }
    'CortarRed'    { & $vb controlvm $VM setlinkstate1 off }
    'RestaurarRed' { & $vb controlvm $VM setlinkstate1 on }
    'CortarReplica'    { & $vb controlvm $VM setlinkstate2 off }
    'RestaurarReplica' { & $vb controlvm $VM setlinkstate2 on }
    'Encender'     { & $vb startvm $VM --type gui }
}
$ok = $LASTEXITCODE -eq 0
New-Item -ItemType Directory -Path (Split-Path $log) -Force | Out-Null
[pscustomobject]@{ Hora = $hora.ToString('yyyy-MM-dd HH:mm:ss.fff'); VM = $VM; Accion = $Tipo; Exito = $ok } |
    Export-Csv -Path $log -Append -NoTypeInformation -Encoding UTF8
Write-Host ("[{0}] {1} {2}: {3}" -f $hora.ToString('HH:mm:ss.fff'), $Tipo, $VM, $(if ($ok) { 'OK' } else { 'ERROR' })) -ForegroundColor $(if ($ok) { 'Green' } else { 'Red' })
