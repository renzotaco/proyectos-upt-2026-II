<#
  PASO 5  (solo en SQL-SRV01, sesion AD-HA\Administrador; SQL-SRV02 encendido)
  - Valida la configuracion (Test-Cluster) y guarda el informe.
  - Crea el cluster WSFC CL-SQLHA (sin almacenamiento compartido).
  - Configura el quorum: mayoria de nodos + testigo de recurso compartido \\DC-SRV01\Witness.
  - Concede al objeto de cluster (CL-SQLHA$) permiso para crear el objeto del listener en AD.
#>
Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
Assert-Administrador
Assert-Equipo 'SQL-SRV01'
Import-Module FailoverClusters
$c = Get-LabConfig
$nodos = @('SQL-SRV01','SQL-SRV02')
$res = Get-CarpetaResultados

foreach ($n in $nodos) {
    if (-not (Test-Connection $n -Count 1 -Quiet)) { throw "$n no responde. Enciendalo antes de crear el cluster." }
    $feat = Invoke-Command -ComputerName $n { (Get-WindowsFeature Failover-Clustering).Installed }
    if (-not $feat) { throw "Falta la caracteristica Failover Clustering en $n (ejecute 04-instalar-sql.ps1)." }
}

# 1. Validacion --------------------------------------------------------------------------
Write-Paso 'Ejecutando Test-Cluster (validacion de WSFC, 2-5 minutos)...'
New-Item -ItemType Directory C:\HALab -Force | Out-Null
$informe = Test-Cluster -Node $nodos -ReportName "C:\HALab\Validacion-CL-SQLHA" -WarningAction SilentlyContinue
Get-ChildItem C:\HALab -Filter 'Validacion-CL-SQLHA*' | Copy-Item -Destination $res -Force
Write-Paso "Informe de validacion copiado a $res" 'Ok'

# 2. Cluster ---------------------------------------------------------------------------------
if (-not (Get-Cluster -Name $c.Cluster -ErrorAction SilentlyContinue)) {
    Write-Paso "Creando cluster $($c.Cluster) con IP $($c.ClusterIP)..."
    New-Cluster -Name $c.Cluster -Node $nodos -StaticAddress $c.ClusterIP -IgnoreNetwork "$($c.RedReplica).0/24" -NoStorage -Force | Out-Null
    Start-Sleep 10
}
Write-Paso "Cluster $($c.Cluster) activo" 'Ok'

# 3. Quorum con testigo de recurso compartido ------------------------------------------------
Write-Paso "Configurando testigo $($c.Testigo)..."
Set-ClusterQuorum -Cluster $c.Cluster -FileShareWitness $c.Testigo | Out-Null

# 4. Permiso del CNO para crear el VCO del listener -------------------------------------------
$cno = "$($c.DominioNetBIOS)\$($c.Cluster)$"
Invoke-Command -ComputerName DC-SRV01 -ArgumentList $cno {
    param($cno)
    $dn = (Get-ADDomain).ComputersContainer
    dsacls $dn /G "$($cno):CC;computer" | Out-Null
    dsacls $dn /G "$($cno):RP" | Out-Null
    "Permisos concedidos a $cno sobre $dn"
} | ForEach-Object { Write-Paso $_ 'Ok' }

# 5. Evidencia -------------------------------------------------------------------------------
$cl = Get-Cluster -Name $c.Cluster
$estado = [ordered]@{
    Paso = '05-crear-cluster'; Cluster = $cl.Name; Dominio = $cl.Domain; IP = $c.ClusterIP
    Nodos = @(Get-ClusterNode -Cluster $c.Cluster | Select-Object Name, @{n='Estado';e={[string]$_.State}}, NodeWeight)
    Quorum = (Get-ClusterQuorum -Cluster $c.Cluster | Select-Object @{n='Tipo';e={[string]$_.QuorumType}}, @{n='Recurso';e={[string]$_.QuorumResource}})
    Redes = @(Get-ClusterNetwork -Cluster $c.Cluster | Select-Object Name, Address, @{n='Rol';e={[string]$_.Role}}, @{n='Estado';e={[string]$_.State}})
    Recursos = @(Get-ClusterResource -Cluster $c.Cluster | Select-Object Name, @{n='Tipo';e={$_.ResourceType.Name}}, @{n='Estado';e={[string]$_.State}}, OwnerNode)
    Fecha = (Get-Date).ToString('s')
}
$estado.Nodos | Format-Table
$estado.Quorum | Format-List
Save-Resultado -Nombre '05-cluster' -Objeto $estado | Out-Null
Write-Paso 'Cluster listo. Siguiente: 06-crear-ag.ps1 en SQL-SRV01.' 'Ok'
