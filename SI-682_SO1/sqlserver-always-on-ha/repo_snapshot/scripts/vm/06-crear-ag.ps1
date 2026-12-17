<#
  PASO 6  (solo en SQL-SRV01, sesion AD-HA\Administrador; SQL-SRV02 encendido)
  1. Habilita Always On (HADR) en SQL-SRV01 y SQL-SRV02 y reinicia sus servicios.
  2. Crea el endpoint de replicacion 5022 en ambos nodos.
  3. Crea la base BD_Operaciones en SQL-SRV01 y su respaldo inicial.
  4. Crea el grupo AG_OPERACIONES (sincrono, failover automatico, siembra automatica) y une SQL-SRV02.
  5. Espera el estado SYNCHRONIZED y crea el listener LST-SQLHA (192.168.20.40:1433).
#>
Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
Assert-Administrador
Assert-Equipo 'SQL-SRV01'
$c = Get-LabConfig
$sqlDir = Join-Path $PSScriptRoot '..\sql'
$cuenta = "$($c.DominioNetBIOS)\$($c.CuentaServicio)"
$vars = @{ Cuenta = $cuenta; Puerto = $c.PuertoEndpoint; AG = $c.AG; BaseDatos = $c.BaseDatos; Dominio = $c.Dominio
    IPReplica1 = $c.Nodos['SQL-SRV01'].IPReplica; IPReplica2 = $c.Nodos['SQL-SRV02'].IPReplica; TamanoMB = $c.TamanoBaseMB }

# 1. HADR ---------------------------------------------------------------------------------------
foreach ($n in 'SQL-SRV01','SQL-SRV02') {
    $hadr = (Invoke-Sql -Servidor $n -Consulta "SELECT CAST(SERVERPROPERTY('IsHadrEnabled') AS int) AS H")[0].H
    if ($hadr -eq 1) { Write-Paso "Always On ya habilitado en $n" 'Ok'; continue }
    Write-Paso "Habilitando Always On en $n y reiniciando el servicio..."
    Invoke-Command -ComputerName $n {
        $hecho = $false
        try {
            $f = Get-CimInstance -Namespace 'root\Microsoft\SqlServer\ComputerManagement16' -ClassName ServerSettingsGeneralFlag -ErrorAction Stop |
                 Where-Object { $_.FlagName -eq 'Hadr' -and $_.InstanceName -eq 'MSSQLSERVER' }
            if ($f) {
                $r = Invoke-CimMethod -InputObject $f -MethodName SetValue -Arguments @{ FlagValue = $true } -ErrorAction Stop
                if ($r.ReturnValue -eq 0) { $hecho = $true }
            }
        } catch { }
        if (-not $hecho) {
            $k = 'HKLM:\SOFTWARE\Microsoft\Microsoft SQL Server\MSSQL16.MSSQLSERVER\MSSQLServer\HADR'
            if (-not (Test-Path $k)) { New-Item $k -Force | Out-Null }
            Set-ItemProperty -Path $k -Name 'HADR_Enabled' -Value 1 -Type DWord
        }
        Restart-Service MSSQLSERVER -Force
        Start-Service SQLSERVERAGENT -ErrorAction SilentlyContinue
    }
    Start-Sleep 5
    $hadr = (Invoke-Sql -Servidor $n -Consulta "SELECT CAST(SERVERPROPERTY('IsHadrEnabled') AS int) AS H")[0].H
    if ($hadr -ne 1) {
        throw "No se pudo habilitar Always On en $n. Hagalo en SQL Server Configuration Manager > SQL Server (MSSQLSERVER) > Propiedades > pestana Always On, reinicie el servicio y vuelva a ejecutar este script."
    }
    Write-Paso "Always On habilitado en $n" 'Ok'
}

# 2. Endpoints ------------------------------------------------------------------------------------
$endpoints = @()
foreach ($n in 'SQL-SRV01','SQL-SRV02') {
    $endpoints += Invoke-SqlArchivo -Servidor $n -Archivo (Join-Path $sqlDir '02-endpoint.sql') -Variables $vars
    Write-Paso "Endpoint 5022 listo en $n" 'Ok'
}
$endpoints | Format-Table

# 3. Base de datos -----------------------------------------------------------------------------
Write-Paso "Creando base $($c.BaseDatos) en SQL-SRV01..."
Invoke-SqlArchivo -Servidor 'SQL-SRV01' -Archivo (Join-Path $sqlDir '01-base-datos.sql') -Variables $vars -Timeout 1800 | Out-Null
Write-Paso 'Base de datos y respaldo inicial listos' 'Ok'

# 4. Grupo de disponibilidad ------------------------------------------------------------------
Write-Paso "Creando grupo de disponibilidad $($c.AG)..."
Invoke-SqlArchivo -Servidor 'SQL-SRV01' -Archivo (Join-Path $sqlDir '03-grupo-disponibilidad.sql') -Variables $vars | Out-Null
$creado = Invoke-Sql -Servidor 'SQL-SRV01' -Consulta "SELECT COUNT(*) AS N FROM sys.availability_groups WHERE name = N'$($c.AG)'"
if ($creado[0].N -eq 0) { throw "No se creo el grupo $($c.AG) en SQL-SRV01. Revise el error anterior." }
$unido = Invoke-Sql -Servidor 'SQL-SRV02' -Consulta "SELECT COUNT(*) AS N FROM sys.availability_groups WHERE name = N'$($c.AG)'"
if ($unido[0].N -eq 0) {
    Invoke-Sql -Servidor 'SQL-SRV02' -Consulta "ALTER AVAILABILITY GROUP [$($c.AG)] JOIN; ALTER AVAILABILITY GROUP [$($c.AG)] GRANT CREATE ANY DATABASE;" | Out-Null
}
Write-Paso 'SQL-SRV02 unido al grupo' 'Ok'

# 5. Esperar sincronizacion ---------------------------------------------------------------------
Write-Paso 'Esperando estado SYNCHRONIZED (siembra automatica)...'
$t0 = Get-Date
do {
    Start-Sleep 5
    $st = Get-EstadoAG -Servidor 'SQL-SRV01'
    $ok = @($st | Where-Object { $_.Sincronizacion -eq 'SYNCHRONIZED' }).Count -eq 2
    Write-Host ('   ' + (($st | ForEach-Object { "$($_.Replica)=$($_.Sincronizacion)" }) -join '  '))
} until ($ok -or ((Get-Date) - $t0).TotalMinutes -gt 20)
if (-not $ok) { throw 'Las replicas no llegaron a SYNCHRONIZED en 20 minutos. Revise el endpoint 5022, el firewall y el registro de errores de SQL-SRV02.' }
$tSiembra = [math]::Round(((Get-Date) - $t0).TotalSeconds, 0)
Write-Paso "Replicas sincronizadas en $tSiembra s" 'Ok'

# 6. Listener ---------------------------------------------------------------------------------------
$hayListener = Invoke-Sql -Servidor 'SQL-SRV01' -Consulta 'SELECT COUNT(*) AS N FROM sys.availability_group_listeners'
if ($hayListener[0].N -eq 0) {
    Write-Paso "Creando listener $($c.Listener) ($($c.ListenerIP):$($c.ListenerPuerto))..."
    Invoke-Sql -Servidor 'SQL-SRV01' -Consulta ("ALTER AVAILABILITY GROUP [{0}] ADD LISTENER N'{1}' (WITH IP ((N'{2}', N'255.255.255.0')), PORT = {3});" -f $c.AG, $c.Listener, $c.ListenerIP, $c.ListenerPuerto) | Out-Null
}
Start-Sleep 5
Clear-DnsClientCache
$prim = Get-PrimarioActual
Write-Paso "El listener responde. Primario actual: $prim" 'Ok'

# 6b. Respaldos programados -----------------------------------------------------------------
foreach ($n in 'SQL-SRV01','SQL-SRV02') {
    Invoke-SqlArchivo -Servidor $n -Archivo (Join-Path $sqlDir '05-trabajos-respaldo.sql') | Out-Null
    Write-Paso "Trabajos de respaldo creados en $n" 'Ok'
}

# 7. Evidencia -----------------------------------------------------------------------------------
$estado = Get-EstadoAG -Servidor $c.Listener
$estado | Format-Table -AutoSize
$listener = Invoke-Sql -Servidor $c.Listener -Consulta @"
SELECT l.dns_name AS Listener, l.port AS Puerto, ip.ip_address AS IP, ip.state_desc AS Estado
FROM sys.availability_group_listeners l JOIN sys.availability_group_listener_ip_addresses ip ON ip.listener_id = l.listener_id
"@
Save-Resultado -Nombre '06-ag' -Objeto ([ordered]@{
    Paso = '06-crear-ag'; AG = $c.AG; BaseDatos = $c.BaseDatos; SegundosSiembra = $tSiembra
    Primario = $prim; Replicas = $estado; Listener = $listener; Endpoints = $endpoints
    Fecha = (Get-Date).ToString('s') }) | Out-Null
Write-Paso 'Grupo de disponibilidad operativo. Tome una instantanea de las 3 VMs (host\02-instantanea.ps1) y pase a las pruebas.' 'Ok'
