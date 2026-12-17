<#
  CLIENTE DE PRUEBAS  (en DC-SRV01, sesion AD-HA\Administrador)
  Simula una aplicacion de ventas que registra una venta cada -IntervaloMs a traves del listener.
  - Cada venta lleva un IdOperacion (GUID). Si una venta falla, se REINTENTA con el MISMO GUID,
    asi un reintento nunca crea una venta duplicada (la tabla tiene UNIQUE sobre IdOperacion).
  - Registra cada intento (hora, resultado, servidor que respondio, latencia) en CSV.
  - Calcula las interrupciones observadas por el cliente (RTO medido) y el cambio de servidor.

  Ejemplos:
    .\07-cliente-carga.ps1 -Prueba CP-04-conexion-listener -DuracionSeg 60
    .\07-cliente-carga.ps1 -Prueba CP-05-falla-primario  -DuracionSeg 240
#>
param(
    [Parameter(Mandatory)][string]$Prueba,
    [int]$DuracionSeg = 180,
    [int]$IntervaloMs = 500
)
Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
$c = Get-LabConfig
$res = Get-CarpetaResultados
$sello = Get-Date -Format 'yyyyMMdd-HHmmss'
$csv = Join-Path $res "$Prueba-$sello-cliente.csv"
$cs = (New-CadenaConexion -Servidor "$($c.Listener),$($c.ListenerPuerto)" -BaseDatos $c.BaseDatos -TimeoutConexion 5)

$sql = @"
SET XACT_ABORT ON;
BEGIN TRANSACTION;
INSERT dbo.Pedidos (IdOperacion, IdCliente, Total, Prueba)
SELECT @op, @cli, p.Precio * @cant, @prueba FROM dbo.Productos p WHERE p.IdProducto = @prod;
INSERT dbo.DetallePedidos (IdPedido, IdProducto, Cantidad, PrecioUnitario)
SELECT SCOPE_IDENTITY(), p.IdProducto, @cant, p.Precio FROM dbo.Productos p WHERE p.IdProducto = @prod;
COMMIT TRANSACTION;
SELECT @@SERVERNAME;
"@

$registros = New-Object System.Collections.ArrayList
$rnd = New-Object System.Random
$pendiente = $null
$fin = (Get-Date).AddSeconds($DuracionSeg)
$n = 0
Write-Paso "Cliente iniciado: $Prueba durante $DuracionSeg s contra $($c.Listener). Ctrl+C para detener antes." 'Aviso'

try {
    while ((Get-Date) -lt $fin) {
        $n++
        if (-not $pendiente) {
            $pendiente = @{ Op = [guid]::NewGuid(); Prod = $rnd.Next(1, 501); Cli = $rnd.Next(1, 2001); Cant = $rnd.Next(1, 4); Intentos = 0 }
        }
        $pendiente.Intentos++
        $t0 = Get-Date
        $estado = ''; $servidor = ''; $err = ''
        $cn = New-Object System.Data.SqlClient.SqlConnection $cs
        try {
            $cn.Open()
            $cmd = $cn.CreateCommand(); $cmd.CommandText = $sql; $cmd.CommandTimeout = 10
            [void]$cmd.Parameters.AddWithValue('@op', $pendiente.Op)
            [void]$cmd.Parameters.AddWithValue('@prod', $pendiente.Prod)
            [void]$cmd.Parameters.AddWithValue('@cant', $pendiente.Cant)
            [void]$cmd.Parameters.AddWithValue('@cli', $pendiente.Cli)
            [void]$cmd.Parameters.AddWithValue('@prueba', $Prueba)
            $servidor = [string]$cmd.ExecuteScalar()
            $estado = 'OK'
        } catch [System.Data.SqlClient.SqlException] {
            if ($_.Exception.Number -in 2627, 2601) { $estado = 'OK-YA-EXISTIA'; $servidor = '?' }   # la venta ya se habia confirmado
            else { $estado = 'ERROR'; $err = ("{0}: {1}" -f $_.Exception.Number, $_.Exception.Message.Split("`n")[0]) }
        } catch {
            $estado = 'ERROR'; $err = $_.Exception.Message.Split("`n")[0]
        } finally { $cn.Close() }
        $ms = [int]((Get-Date) - $t0).TotalMilliseconds

        [void]$registros.Add([pscustomobject]@{
            Intento = $n; Hora = $t0.ToString('yyyy-MM-dd HH:mm:ss.fff'); IdOperacion = $pendiente.Op
            Reintento = $pendiente.Intentos; Estado = $estado; Servidor = $servidor; Ms = $ms; Error = $err })

        $color = 'Green'; if ($estado -eq 'ERROR') { $color = 'Red' } elseif ($estado -ne 'OK') { $color = 'Yellow' }
        Write-Host ("{0}  #{1,-5} {2,-14} {3,-6} {4,6} ms  {5}" -f $t0.ToString('HH:mm:ss.fff'), $n, $estado, $servidor, $ms, $err) -ForegroundColor $color

        if ($estado -ne 'ERROR') { $pendiente = $null }
        $espera = $IntervaloMs - $ms
        if ($espera -gt 0) { Start-Sleep -Milliseconds $espera }
    }
} finally {
    $registros | Export-Csv -Path $csv -NoTypeInformation -Encoding UTF8

    # ---- Analisis: interrupciones (secuencias de ERROR) --------------------------------------
    $interrupciones = @()
    $inicio = $null; $ultimoOk = $null
    foreach ($r in $registros) {
        $h = [datetime]::ParseExact($r.Hora, 'yyyy-MM-dd HH:mm:ss.fff', $null)
        if ($r.Estado -eq 'ERROR') { if (-not $inicio) { $inicio = $h; $prevOk = $ultimoOk } }
        else {
            if ($inicio) {
                $interrupciones += [pscustomobject]@{
                    UltimaOperacionOk = $(if ($prevOk) { $prevOk.ToString('HH:mm:ss.fff') } else { '' })
                    PrimerError = $inicio.ToString('HH:mm:ss.fff'); Recuperacion = $h.ToString('HH:mm:ss.fff')
                    SegundosSinServicio = [math]::Round((($h - $(if ($prevOk) { $prevOk } else { $inicio })).TotalSeconds), 2)
                    ServidorDespues = $r.Servidor }
                $inicio = $null
            }
            $ultimoOk = $h
        }
    }
    if ($inicio) {
        $interrupciones += [pscustomobject]@{
            UltimaOperacionOk = $(if ($prevOk) { $prevOk.ToString('HH:mm:ss.fff') } else { '' })
            PrimerError = $inicio.ToString('HH:mm:ss.fff'); Recuperacion = 'SIN RECUPERAR al finalizar'
            SegundosSinServicio = $null; ServidorDespues = '' }
    }
    $ok = @($registros | Where-Object { $_.Estado -like 'OK*' })
    $servidores = @($registros | Where-Object { $_.Servidor -and $_.Servidor -ne '?' } | Group-Object Servidor | ForEach-Object { [pscustomobject]@{ Servidor = $_.Name; Operaciones = $_.Count } })
    $lat = @($registros | Where-Object Estado -eq 'OK' | ForEach-Object { $_.Ms } | Sort-Object)
    $p95 = 0; if ($lat.Count) { $p95 = $lat[[math]::Min($lat.Count - 1, [int][math]::Ceiling($lat.Count * 0.95) - 1)] }
    $resumen = [ordered]@{
        Prueba = $Prueba; Inicio = $registros[0].Hora; Fin = $registros[-1].Hora
        Intentos = $registros.Count; Confirmadas = $ok.Count
        Errores = @($registros | Where-Object Estado -eq 'ERROR').Count
        ReintentosYaConfirmados = @($registros | Where-Object Estado -eq 'OK-YA-EXISTIA').Count
        LatenciaPromedioMs = $(if ($lat.Count) { [math]::Round(($lat | Measure-Object -Average).Average, 1) } else { 0 })
        LatenciaP95Ms = $p95
        Servidores = $servidores
        Interrupciones = $interrupciones
        MaxSegundosSinServicio = $(if ($interrupciones) { ($interrupciones | Measure-Object SegundosSinServicio -Maximum).Maximum } else { 0 })
        ArchivoCSV = (Split-Path $csv -Leaf)
    }
    Write-Host ''
    Write-Paso ("Intentos {0} | confirmadas {1} | errores {2} | max. sin servicio {3} s" -f $resumen.Intentos, $resumen.Confirmadas, $resumen.Errores, $resumen.MaxSegundosSinServicio) 'Ok'
    $servidores | Format-Table
    if ($interrupciones) { $interrupciones | Format-Table -AutoSize }
    Save-Resultado -Nombre "$Prueba-$sello-resumen" -Objeto $resumen | Out-Null
    Write-Paso "Verifique la conservacion de datos con: .\09-verificar-datos.ps1 -Csv '$csv'" 'Aviso'
}
