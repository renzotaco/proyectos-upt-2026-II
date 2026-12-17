<#
  CASOS DE PRUEBA del plan de la Unidad II  (en DC-SRV01, sesion AD-HA\Administrador)
     CP-01  Direccionamiento y DNS            CP-10  Acceso no autorizado y privilegios
     CP-02  Cluster, testigo y quorum         CP-11  100 consultas con 10 clientes (p95)
     CP-04  Conexion por el Listener          CP-12  Reintegracion del nodo recuperado
  Uso:  .\12-casos-prueba.ps1 -Caso CP-01
  CP-03 = 10-estado-ag.ps1; CP-05 = 07-cliente-carga.ps1 + host\03-simular-falla.ps1;
  CP-06 = 08; CP-07 = 03-simular-falla (CortarReplica) + 10; CP-08 = 09; CP-09 = 11.
#>
param([Parameter(Mandatory)][ValidateSet('CP-01','CP-02','CP-04','CP-10','CP-11','CP-12')][string]$Caso)
Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
$c = Get-LabConfig
$sello = Get-Date -Format 'yyyyMMdd-HHmmss'
Write-Paso "Ejecutando $Caso" 'Aviso'
$r = [ordered]@{ Prueba = $Caso }

switch ($Caso) {
    'CP-01' {
        $esperado = [ordered]@{}
        foreach ($n in 'DC-SRV01','SQL-SRV01','SQL-SRV02') { $esperado[$n] = $c.Nodos[$n].IP }
        $esperado[$c.Cluster] = $c.ClusterIP
        $esperado[$c.Listener] = $c.ListenerIP
        $filas = foreach ($n in $esperado.Keys) {
            $fqdn = "$n.$($c.Dominio)"
            $ip = try { @(Resolve-DnsName $fqdn -Type A -ErrorAction Stop | ForEach-Object IPAddress) -join ',' } catch { 'NO RESUELVE' }
            [pscustomobject]@{ Nombre = $fqdn; Esperada = $esperado[$n]; Resuelta = $ip; Correcto = ($ip -split ',') -contains $esperado[$n] }
        }
        $filas | Format-Table -AutoSize
        $r.Nombres = @($filas); $ok = @($filas | Where-Object { -not $_.Correcto }).Count -eq 0
    }
    'CP-02' {
        $d = Invoke-Command -ComputerName 'SQL-SRV01' -ArgumentList $c.Cluster {
            param($n)
            [pscustomobject]@{
                Nodos  = @(Get-ClusterNode | Select-Object Name, @{n='Estado';e={[string]$_.State}}, NodeWeight, DynamicWeight)
                Quorum = [string](Get-ClusterQuorum).QuorumResource
                Testigo = [string](Get-ClusterResource | Where-Object { $_.ResourceType.Name -eq 'File Share Witness' }).State
                Redes  = @(Get-ClusterNetwork | Select-Object Name, Address, @{n='Rol';e={[string]$_.Role}}, @{n='Estado';e={[string]$_.State}})
            }
        }
        $d.Nodos | Format-Table -AutoSize; $d.Redes | Format-Table -AutoSize
        Write-Paso "Quorum: $($d.Quorum) (testigo: $($d.Testigo))"
        $r.Cluster = $d; $ok = @($d.Nodos | Where-Object Estado -ne 'Up').Count -eq 0 -and $d.Testigo -eq 'Online'
    }
    'CP-04' {
        $f = Invoke-Sql -Servidor "$($c.Listener).$($c.Dominio),$($c.ListenerPuerto)" -BaseDatos $c.BaseDatos -Consulta "SELECT @@SERVERNAME AS Primario, DB_NAME() AS Base, SUSER_SNAME() AS Usuario, (SELECT COUNT(*) FROM dbo.Clientes) AS Clientes, (SELECT COUNT(*) FROM dbo.Productos) AS Productos, (SELECT COUNT(*) FROM dbo.Pedidos) AS Pedidos, (SELECT CAST(SUM(size) * 8 / 1024 AS int) FROM sys.database_files WHERE type = 0) AS DatosMB"
        $f | Format-List
        $r.Conexion = $f[0]; $ok = [bool]$f[0].Primario
    }
    'CP-10' {
        # a) Identidad inexistente (la instancia solo admite autenticacion de Windows)
        $mensaje = ''
        $cn = New-Object System.Data.SqlClient.SqlConnection "Server=tcp:$($c.Listener),$($c.ListenerPuerto);User ID=intruso_cp10;Password=$([guid]::NewGuid());Connect Timeout=10;Pooling=false"
        try { $cn.Open(); $rechazado = $false; $cn.Close() } catch { $rechazado = $true; $mensaje = $_.Exception.InnerException.Message.Split("`n")[0] }
        if ($rechazado) { Write-Paso "Acceso rechazado: $mensaje" 'Ok' } else { Write-Paso 'El acceso NO fue rechazado' 'Error' }
        # b) Minimo privilegio: un usuario de solo lectura puede consultar pero no escribir
        Invoke-Sql -Servidor $c.Listener -BaseDatos $c.BaseDatos -Consulta "IF USER_ID(N'usr_consulta') IS NULL BEGIN CREATE USER usr_consulta WITHOUT LOGIN; ALTER ROLE db_datareader ADD MEMBER usr_consulta; END" | Out-Null
        $p = Invoke-Sql -Servidor $c.Listener -BaseDatos $c.BaseDatos -Consulta @"
EXECUTE AS USER = 'usr_consulta';
DECLARE @leer int = (SELECT COUNT(*) FROM dbo.Productos), @escribir nvarchar(300) = N'PERMITIDO';
BEGIN TRY INSERT dbo.BitacoraPruebas (Prueba, Evento) VALUES ('CP-10', N'no deberia insertarse'); END TRY
BEGIN CATCH SET @escribir = CONCAT(N'DENEGADO (', ERROR_NUMBER(), N'): ', ERROR_MESSAGE()); END CATCH;
REVERT;
SELECT @leer AS ProductosLeidos, @escribir AS Escritura;
"@
        $p | Format-List
        # c) Registro del rechazo en el log de errores de SQL Server
        $log = Invoke-Sql -Servidor $c.Listener -Consulta "EXEC sys.xp_readerrorlog 0, 1, N'intruso_cp10'"
        $log | Select-Object -Last 3 | Format-Table LogDate, Text -Wrap
        $r.Rechazado = $rechazado; $r.MensajeCliente = $mensaje; $r.Privilegios = $p[0]
        $r.RegistroServidor = @($log | Select-Object -Last 3 LogDate, Text)
        $ok = $rechazado -and $p[0].Escritura -like 'DENEGADO*' -and @($log).Count -gt 0
    }
    'CP-11' {
        $cadena = "Server=tcp:$($c.Listener),$($c.ListenerPuerto);Database=$($c.BaseDatos);Integrated Security=SSPI;Connect Timeout=15"
        $trabajo = {
            param($cadena, $cliente)
            $rnd = New-Object System.Random $cliente
            $cn = New-Object System.Data.SqlClient.SqlConnection $cadena
            $cn.Open()
            foreach ($i in 1..10) {
                $cmd = $cn.CreateCommand()
                $cmd.CommandText = 'SELECT TOP (20) IdPedido, Total, FechaRegistro FROM dbo.Pedidos WHERE IdCliente = @c ORDER BY FechaRegistro DESC'
                [void]$cmd.Parameters.AddWithValue('@c', $rnd.Next(1, 2001))
                $sw = [Diagnostics.Stopwatch]::StartNew()
                $lector = $cmd.ExecuteReader(); while ($lector.Read()) { }; $lector.Close()
                [pscustomobject]@{ Cliente = $cliente; Consulta = $i; Ms = [math]::Round($sw.Elapsed.TotalMilliseconds, 2) }
            }
            $cn.Close()
        }
        $pool = [runspacefactory]::CreateRunspacePool(10, 10); $pool.Open()
        $tareas = foreach ($k in 1..10) {
            $ps = [powershell]::Create().AddScript($trabajo).AddArgument($cadena).AddArgument($k); $ps.RunspacePool = $pool
            [pscustomobject]@{ PS = $ps; Ref = $ps.BeginInvoke() }
        }
        $medidas = foreach ($t in $tareas) { $t.PS.EndInvoke($t.Ref); $t.PS.Dispose() }
        $pool.Close()
        $medidas | Export-Csv -Path (Join-Path (Get-CarpetaResultados) "CP-11-$sello-consultas.csv") -NoTypeInformation -Encoding UTF8
        $ms = @($medidas | ForEach-Object Ms | Sort-Object)
        # Percentil 95 por rango mas cercano (observacion 95 de 100)
        $p95 = $ms[[int][math]::Ceiling($ms.Count * 0.95) - 1]
        $r.Consultas = $ms.Count; $r.Clientes = 10; $r.MinimoMs = $ms[0]; $r.MaximoMs = $ms[-1]
        $r.PromedioMs = [math]::Round(($ms | Measure-Object -Average).Average, 2); $r.P95Ms = $p95; $r.ObjetivoMs = $c.P95ObjetivoMs
        $ok = $ms.Count -ge 100 -and $p95 -lt $c.P95ObjetivoMs
        Write-Paso "Consultas: $($ms.Count)  p95: $p95 ms  (objetivo < $($c.P95ObjetivoMs) ms)"
    }
    'CP-12' {
        $t0 = Get-Date
        do {
            Start-Sleep 5
            $st = Get-EstadoAG -Servidor $c.Listener
            $listo = @($st | Where-Object Sincronizacion -eq 'SYNCHRONIZED').Count -eq 2
            Write-Host ('   ' + (($st | ForEach-Object { "$($_.Replica)=$($_.Sincronizacion)" }) -join '  '))
        } until ($listo -or ((Get-Date) - $t0).TotalMinutes -gt 10)
        $st | Format-Table Replica, Rol, Sincronizacion, Salud -AutoSize
        $r.SegundosHastaSincronizado = [math]::Round(((Get-Date) - $t0).TotalSeconds, 0); $r.Replicas = $st; $ok = $listo
    }
}

$r.Resultado = if ($ok) { 'Aprobado' } else { 'Fallido' }
$r.Fecha = (Get-Date).ToString('s')
Write-Paso "$Caso : $($r.Resultado)" $(if ($ok) { 'Ok' } else { 'Error' })
Save-Resultado -Nombre "$Caso-$sello" -Objeto $r | Out-Null
