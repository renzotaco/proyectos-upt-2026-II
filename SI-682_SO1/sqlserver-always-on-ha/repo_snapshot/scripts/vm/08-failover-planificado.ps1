<#
  PRUEBA CP-06 - Failover manual planificado  (en DC-SRV01)
  Ejecuta ALTER AVAILABILITY GROUP ... FAILOVER en la replica secundaria sincronizada
  (sin perdida de datos) y mide cuanto tarda el cambio de rol.
  Ejecutelo mientras 07-cliente-carga.ps1 corre en otra ventana.
#>
Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
$c = Get-LabConfig

$antes = Get-EstadoAG -Servidor $c.Listener
$prim = ($antes | Where-Object Rol -eq 'PRIMARY').Replica
$sec  = ($antes | Where-Object Rol -eq 'SECONDARY').Replica
$antes | Format-Table Replica, Rol, Sincronizacion, Salud -AutoSize
if (-not $sec) { throw 'No hay una replica secundaria disponible.' }
if (($antes | Where-Object Replica -eq $sec).Sincronizacion -ne 'SYNCHRONIZED') { throw "$sec no esta SYNCHRONIZED; un failover manual sin perdida no es posible." }

Write-Paso "Conmutando $($c.AG): $prim -> $sec" 'Aviso'
$t0 = Get-Date
Invoke-Sql -Servidor $sec -Consulta "ALTER AVAILABILITY GROUP [$($c.AG)] FAILOVER;" -Timeout 120 | Out-Null
$t1 = Get-Date
do { Start-Sleep -Milliseconds 500; try { $nuevo = Get-PrimarioActual } catch { $nuevo = '' } } until ($nuevo -eq $sec -or ((Get-Date) - $t0).TotalSeconds -gt 120)
$t2 = Get-Date
Start-Sleep 5
$despues = Get-EstadoAG -Servidor $c.Listener
$despues | Format-Table Replica, Rol, Sincronizacion, Salud -AutoSize

$r = [ordered]@{
    Prueba = 'CP-06-failover-planificado'; PrimarioAntes = $prim; PrimarioDespues = $nuevo
    InicioFailover = $t0.ToString('HH:mm:ss.fff')
    SegundosComandoFailover = [math]::Round(($t1 - $t0).TotalSeconds, 2)
    SegundosHastaListenerResponde = [math]::Round(($t2 - $t0).TotalSeconds, 2)
    EstadoAntes = $antes; EstadoDespues = $despues; Fecha = (Get-Date).ToString('s')
}
Write-Paso ("Nuevo primario: {0}. Comando: {1} s, listener operativo: {2} s" -f $nuevo, $r.SegundosComandoFailover, $r.SegundosHastaListenerResponde) 'Ok'
Save-Resultado -Nombre ("CP-06-failover-planificado-{0}" -f (Get-Date -Format 'yyyyMMdd-HHmmss')) -Objeto $r | Out-Null
