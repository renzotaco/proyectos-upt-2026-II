<#
  PASO 1  (solo en DC-SRV01)
  Instala AD DS y DNS y crea el bosque ad-ha.test. La VM se reinicia sola al terminar.
  Se pedira la contrasena de modo de restauracion (DSRM); anotela en un lugar seguro.
  Despues del reinicio inicie sesion como AD-HA\Administrador (misma contrasena del admin local).
#>
Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
Assert-Administrador
Assert-Equipo 'DC-SRV01'
$c = Get-LabConfig

$cs = Get-CimInstance Win32_ComputerSystem
if ($cs.DomainRole -ge 4) { Write-Paso "DC-SRV01 ya es controlador del dominio $($cs.Domain)." 'Ok'; return }

Write-Paso 'Instalando roles AD DS y DNS...'
Install-WindowsFeature AD-Domain-Services, DNS -IncludeManagementTools | Out-Null

$dsrm = Read-Host -AsSecureString 'Contrasena DSRM (modo de restauracion de servicios de directorio)'
Save-Resultado -Nombre '01-dc-ad-dns' -Objeto ([ordered]@{ Paso = '01-dc-ad-dns'; Dominio = $c.Dominio; NetBIOS = $c.DominioNetBIOS; Fecha = (Get-Date).ToString('s') }) | Out-Null

Write-Paso "Creando el bosque $($c.Dominio). El equipo se reiniciara automaticamente." 'Aviso'
Import-Module ADDSDeployment
Install-ADDSForest -DomainName $c.Dominio -DomainNetbiosName $c.DominioNetBIOS `
    -InstallDns -SafeModeAdministratorPassword $dsrm `
    -DomainMode WinThreshold -ForestMode WinThreshold -NoRebootOnCompletion:$false -Force
