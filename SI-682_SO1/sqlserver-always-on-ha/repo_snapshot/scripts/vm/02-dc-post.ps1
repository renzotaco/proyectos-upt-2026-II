<#
  PASO 2  (solo en DC-SRV01, sesion AD-HA\Administrador)
  - Crea la OU HALab y la cuenta de servicio AD-HA\sqlsvc (pide su contrasena).
  - Crea la zona DNS inversa.
  - Crea los recursos compartidos \\DC-SRV01\Witness (testigo de quorum) y \\DC-SRV01\Backups (respaldos).
#>
Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
Assert-Administrador
Assert-Equipo 'DC-SRV01'
Import-Module ActiveDirectory
$c = Get-LabConfig
$dom = Get-ADDomain
$sidDom = $dom.DomainSID.Value
$nb = $dom.NetBIOSName

$ouPath = "OU=HALab,$($dom.DistinguishedName)"
if (-not (Get-ADOrganizationalUnit -Filter "Name -eq 'HALab'" -ErrorAction SilentlyContinue)) {
    New-ADOrganizationalUnit -Name 'HALab' -Path $dom.DistinguishedName -ProtectedFromAccidentalDeletion $false
    Write-Paso 'OU HALab creada' 'Ok'
}

if (-not (Get-ADUser -Filter "SamAccountName -eq '$($c.CuentaServicio)'" -ErrorAction SilentlyContinue)) {
    $pw = Read-Host -AsSecureString "Contrasena para la cuenta de servicio $nb\$($c.CuentaServicio)"
    New-ADUser -Name $c.CuentaServicio -SamAccountName $c.CuentaServicio -UserPrincipalName "$($c.CuentaServicio)@$($c.Dominio)" `
        -Path $ouPath -AccountPassword $pw -Enabled $true -PasswordNeverExpires $true -CannotChangePassword $true `
        -Description 'Cuenta de servicio de SQL Server (motor y agente) en SQL-SRV01 y SQL-SRV02'
    Write-Paso "Cuenta $nb\$($c.CuentaServicio) creada" 'Ok'
} else { Write-Paso "La cuenta $($c.CuentaServicio) ya existe" 'Ok' }

# Zona inversa
if (-not (Get-DnsServerZone -Name '20.168.192.in-addr.arpa' -ErrorAction SilentlyContinue)) {
    Add-DnsServerPrimaryZone -NetworkId "$($c.Red).0/24" -ReplicationScope Forest
    Write-Paso 'Zona DNS inversa creada' 'Ok'
}

# Nombres localizados a partir de SID (Windows en espanol o ingles)
$admDominio = Get-NombreCuentaPorSid "$sidDom-512"   # Admins. del dominio / Domain Admins
$equiposDom = Get-NombreCuentaPorSid "$sidDom-515"   # Equipos del dominio / Domain Computers
$todos      = Get-NombreCuentaPorSid 'S-1-1-0'       # Todos / Everyone

foreach ($rec in @(
    @{ Nombre = 'Witness'; Ruta = 'C:\Witness'; Desc = 'Testigo de recurso compartido del cluster CL-SQLHA' },
    @{ Nombre = 'Backups'; Ruta = 'C:\Backups'; Desc = 'Copias de seguridad de BD_Operaciones (destino separado del AG)' })) {
    New-Item -ItemType Directory -Path $rec.Ruta -Force | Out-Null
    if (-not (Get-SmbShare -Name $rec.Nombre -ErrorAction SilentlyContinue)) {
        New-SmbShare -Name $rec.Nombre -Path $rec.Ruta -FullAccess $todos -Description $rec.Desc | Out-Null
    }
    Write-Paso "Recurso \\DC-SRV01\$($rec.Nombre) listo" 'Ok'
}
# Permisos NTFS (el recurso compartido es abierto; el control real se hace en NTFS)
icacls 'C:\Witness' /grant "*$sidDom-515:(OI)(CI)M" "*$sidDom-512:(OI)(CI)F" | Out-Null
icacls 'C:\Backups' /grant "$nb\$($c.CuentaServicio):(OI)(CI)M" "*$sidDom-512:(OI)(CI)F" | Out-Null

$info = [ordered]@{
    Paso = '02-dc-post'; Dominio = $dom.DNSRoot; NetBIOS = $nb; NivelFuncional = [string]$dom.DomainMode
    CuentaServicio = "$nb\$($c.CuentaServicio)"; Testigo = $c.Testigo; Respaldos = $c.CarpetaRespaldos
    GrupoAdmins = $admDominio; GrupoEquipos = $equiposDom; Fecha = (Get-Date).ToString('s')
}
Save-Resultado -Nombre '02-dc-post' -Objeto $info | Out-Null
Write-Paso 'DC-SRV01 listo. Siguiente: 03-unir-dominio.ps1 en SQL-SRV01 y SQL-SRV02.' 'Ok'
