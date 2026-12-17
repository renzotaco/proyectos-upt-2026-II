<#
  PASO PREVIO  (en DC-SRV01, SQL-SRV01 y SQL-SRV02, antes de todo lo demas)
  Los clones traen el dominio del laboratorio anterior (QUISPE). Este script lo retira:
    - Si el equipo es controlador de dominio: lo degrada (ultimo DC del bosque).
    - Si es miembro de un dominio: lo pasa al grupo de trabajo WORKGROUP.
  SOLO para las VMs DC-SRV01, SQL-SRV01 y SQL-SRV02 (clones). No lo ejecute en sus VMs originales.

  Se pedira la contrasena que tendra el Administrador local. La VM se reinicia al terminar;
  despues inicie sesion como  .\Administrador
#>
Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
Assert-Administrador
$c = Get-LabConfig
$cs = Get-CimInstance Win32_ComputerSystem

if ($cs.Domain -eq $c.Dominio) { throw "Este equipo ya es del dominio del proyecto ($($c.Dominio)). No ejecute este paso." }
if (-not $cs.PartOfDomain) { Write-Paso 'El equipo no pertenece a ningun dominio. Nada que limpiar.' 'Ok'; return }

Write-Paso "Dominio actual: $($cs.Domain)  (rol $($cs.DomainRole))" 'Aviso'
Write-Paso 'Confirme que esta VM es un CLON llamado DC-SRV01, SQL-SRV01 o SQL-SRV02 en VirtualBox.' 'Aviso'
if ((Read-Host 'Escriba SI para continuar') -ne 'SI') { Write-Paso 'Cancelado.'; return }

Save-Resultado -Nombre ("00-limpiar-{0}-{1}" -f $env:COMPUTERNAME, (Get-Date -Format 'HHmmss')) -Objeto ([ordered]@{
    Paso = '00-limpiar-dominio'; Equipo = $env:COMPUTERNAME; DominioAnterior = $cs.Domain; Rol = $cs.DomainRole; Fecha = (Get-Date).ToString('s') }) | Out-Null

if ($cs.DomainRole -ge 4) {
    Import-Module ADDSDeployment
    $pw = Read-Host -AsSecureString 'Nueva contrasena del Administrador local'
    Uninstall-ADDSDomainController -LastDomainControllerInDomain -RemoveApplicationPartitions `
        -IgnoreLastDnsServerForZone -RemoveDnsDelegation:$false -LocalAdministratorPassword $pw -Force
} else {
    $local = Get-LocalUser | Where-Object { $_.SID.Value -like 'S-1-5-21-*-500' }
    $pw = Read-Host -AsSecureString "Nueva contrasena de la cuenta local $($local.Name)"
    $local | Set-LocalUser -Password $pw
    $local | Enable-LocalUser
    Remove-Computer -WorkgroupName 'WORKGROUP' -Force -Restart
}
