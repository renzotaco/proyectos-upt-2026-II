<#
  PASO 0  (en DC-SRV01, SQL-SRV01 y SQL-SRV02)
  Asigna nombre, IP fija y DNS; crea reglas de firewall del laboratorio y reinicia.

  Uso (PowerShell como Administrador):
     Set-ExecutionPolicy Bypass -Scope Process -Force
     cd \\VBOXSVR\HALAB\vm
     .\00-preparar-nodo.ps1 -Rol DC-SRV01      (o SQL-SRV01 / SQL-SRV02)
#>
param([Parameter(Mandatory)][ValidateSet('DC-SRV01','SQL-SRV01','SQL-SRV02')][string]$Rol)

Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
Assert-Administrador
$c = Get-LabConfig
$ip = $c.Nodos[$Rol].IP
$dns = $c.Nodos['DC-SRV01'].IP

$cs = Get-CimInstance Win32_ComputerSystem
if ($cs.DomainRole -ge 4 -and $Rol -ne 'DC-SRV01') { throw 'Este equipo ya es un controlador de dominio de otro laboratorio.' }
if ($cs.DomainRole -ge 4 -and $cs.Domain -ne $c.Dominio) {
    throw "Esta VM ya es controlador del dominio $($cs.Domain). Use una VM limpia (ver manual de despliegue)."
}

# --- Red -------------------------------------------------------------------
# Los adaptadores se reconocen por la MAC que asigna host\01b-ajustar-vms.ps1:
#   08-00-27-20-xx-xx = red de servidores     08-00-27-40-xx-xx = red de replicacion
$fisicos = @(Get-NetAdapter -Physical)
$nic = $fisicos | Where-Object MacAddress -like '08-00-27-20-*' | Select-Object -First 1
$rep = $fisicos | Where-Object MacAddress -like '08-00-27-40-*' | Select-Object -First 1
if (-not $nic -or ($Rol -ne 'DC-SRV01' -and -not $rep)) {
    $fisicos | Format-Table Name, MacAddress, Status
    throw 'Faltan adaptadores. Ejecute host\01b-ajustar-vms.ps1 con las VMs apagadas.'
}
function Set-IpFija($Adaptador, [string]$Direccion) {
    Set-NetIPInterface -InterfaceIndex $Adaptador.ifIndex -Dhcp Disabled -ErrorAction SilentlyContinue
    Get-NetIPAddress -InterfaceIndex $Adaptador.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | Remove-NetIPAddress -Confirm:$false -ErrorAction SilentlyContinue
    Get-NetRoute -InterfaceIndex $Adaptador.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object DestinationPrefix -eq '0.0.0.0/0' | Remove-NetRoute -Confirm:$false -ErrorAction SilentlyContinue
    New-NetIPAddress -InterfaceIndex $Adaptador.ifIndex -IPAddress $Direccion -PrefixLength $c.Mascara | Out-Null
}
Write-Paso "Red de servidores: $ip/$($c.Mascara), DNS $dns"
Set-IpFija $nic $ip
$servidorDns = if ($Rol -eq 'DC-SRV01') { '127.0.0.1' } else { $dns }
Set-DnsClientServerAddress -InterfaceIndex $nic.ifIndex -ServerAddresses @($servidorDns)
Rename-NetAdapter -Name $nic.Name -NewName 'LAN-SERVIDORES' -ErrorAction SilentlyContinue

if ($Rol -ne 'DC-SRV01') {
    $ipRep = $c.Nodos[$Rol].IPReplica
    Write-Paso "Red de replicacion: $ipRep/$($c.Mascara), sin puerta de enlace ni DNS"
    Set-IpFija $rep $ipRep
    Set-DnsClient -InterfaceIndex $rep.ifIndex -RegisterThisConnectionsAddress $false
    Rename-NetAdapter -Name $rep.Name -NewName 'LAN-REPLICA' -ErrorAction SilentlyContinue

    # --- Discos de datos (D:) y de registro (E:) -----------------------------------------------
    $letra = 'R'
    Get-CimInstance Win32_Volume -Filter 'DriveType = 5' | Where-Object { $_.DriveLetter -in 'D:', 'E:' } | ForEach-Object {
        Set-CimInstance -InputObject $_ -Property @{ DriveLetter = "$($letra):" }
        $letra = 'S'
    }
    foreach ($d in @(@{ Letra = 'D'; GB = 25; Etiqueta = 'DATOS' }, @{ Letra = 'E'; GB = 15; Etiqueta = 'LOG' })) {
        if (Get-Volume -DriveLetter $d.Letra -ErrorAction SilentlyContinue) { Write-Paso "La unidad $($d.Letra): ya existe" 'Ok'; continue }
        $disco = Get-Disk | Where-Object { $_.PartitionStyle -eq 'RAW' -and [math]::Round($_.Size / 1GB) -eq $d.GB } | Select-Object -First 1
        if (-not $disco) { throw "No se encontro el disco vacio de $($d.GB) GB para la unidad $($d.Letra):" }
        if ($disco.IsOffline) { Set-Disk -Number $disco.Number -IsOffline $false }
        Set-Disk -Number $disco.Number -IsReadOnly $false
        Initialize-Disk -Number $disco.Number -PartitionStyle GPT
        New-Partition -DiskNumber $disco.Number -UseMaximumSize -DriveLetter $d.Letra |
            Format-Volume -FileSystem NTFS -AllocationUnitSize 65536 -NewFileSystemLabel $d.Etiqueta -Confirm:$false | Out-Null
        Write-Paso "Unidad $($d.Letra): ($($d.Etiqueta), $($d.GB) GB) lista" 'Ok'
    }
}

# --- Firewall (reglas propias: los nombres de las reglas integradas cambian con el idioma) -------------
$reglas = @(
    @{ N = 'HALab ICMPv4 (ping)';          P = 'ICMPv4'; Port = $null }
)
if ($Rol -ne 'DC-SRV01') {
    $reglas += @{ N = 'HALab SQL Server 1433';            P = 'TCP'; Port = 1433 }
    $reglas += @{ N = 'HALab AG endpoint 5022';           P = 'TCP'; Port = $c.PuertoEndpoint }
}
foreach ($r in $reglas) {
    Get-NetFirewallRule -DisplayName $r.N -ErrorAction SilentlyContinue | Remove-NetFirewallRule
    if ($r.P -eq 'ICMPv4') {
        New-NetFirewallRule -DisplayName $r.N -Direction Inbound -Protocol ICMPv4 -IcmpType 8 -Action Allow | Out-Null
    } else {
        New-NetFirewallRule -DisplayName $r.N -Direction Inbound -Protocol $r.P -LocalPort $r.Port -Action Allow | Out-Null
    }
    Write-Paso "Regla de firewall: $($r.N)" 'Ok'
}

# La VM base traia un archivo de paginacion muy pequeno: se deja automatico (se aplica al reiniciar)
Get-CimInstance Win32_ComputerSystem | Set-CimInstance -Property @{ AutomaticManagedPagefile = $true }

# Windows de evaluacion vencido se apaga cada hora: se amplia la evaluacion (se aplica al reiniciar)
$lic = Get-CimInstance SoftwareLicensingProduct -Filter "PartialProductKey IS NOT NULL AND Name LIKE 'Windows%'" | Select-Object -First 1
if ($lic -and $lic.Description -match 'EVAL' -and $lic.LicenseStatus -ne 1) {
    Write-Paso 'Evaluacion de Windows vencida: ampliando con slmgr /rearm' 'Aviso'
    cscript //nologo "$env:windir\System32\slmgr.vbs" /rearm
}

# --- Ajustes generales -------------------------------------------------------
tzutil /s 'SA Pacific Standard Time'          # Hora de Peru (UTC-5)
powercfg /setactive 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c 2>$null   # Alto rendimiento
Set-ItemProperty 'HKLM:\SOFTWARE\Microsoft\ServerManager' -Name DoNotOpenServerManagerAtLogon -Value 1 -ErrorAction SilentlyContinue

$info = [ordered]@{
    Paso = '00-preparar-nodo'; Equipo = $Rol; IP = $ip; DNS = $dns
    SistemaOperativo = (Get-CimInstance Win32_OperatingSystem).Caption
    Version = (Get-CimInstance Win32_OperatingSystem).Version
    MemoriaGB = [math]::Round($cs.TotalPhysicalMemory / 1GB, 1)
    CPUs = $cs.NumberOfLogicalProcessors
    Fecha = (Get-Date).ToString('s')
}
Save-Resultado -Nombre "00-preparar-$Rol" -Objeto $info | Out-Null

if ($env:COMPUTERNAME -ne $Rol) {
    Write-Paso "Renombrando equipo a $Rol y reiniciando en 10 segundos..." 'Aviso'
    Rename-Computer -NewName $Rol -Force
    Start-Sleep 10
    Restart-Computer -Force
} else {
    Write-Paso "El equipo ya se llama $Rol. Preparacion completa." 'Ok'
}
