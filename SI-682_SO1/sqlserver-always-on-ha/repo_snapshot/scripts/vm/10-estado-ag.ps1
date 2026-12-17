<#
  MONITOREO  (en DC-SRV01 o en cualquier nodo)
  Muestra y guarda el estado del cluster WSFC y del grupo de disponibilidad.
  Uso: .\10-estado-ag.ps1 -Etiqueta CP-03-estado
#>
param([string]$Etiqueta = 'estado')
Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
$c = Get-LabConfig

$ag = Get-EstadoAG -Servidor $c.Listener
Write-Paso "Grupo de disponibilidad $($c.AG) (consultado por $($c.Listener))"
$ag | Format-Table Replica, Rol, Modo, Failover, Conexion, Salud, Sincronizacion, ColaEnvioKB, ColaRedoKB -AutoSize

$miembros = Invoke-Sql -Servidor $c.Listener -Consulta 'SELECT member_name AS Miembro, member_type_desc AS Tipo, member_state_desc AS Estado, number_of_quorum_votes AS Votos FROM sys.dm_hadr_cluster_members'
Write-Paso 'Miembros del cluster y votos de quorum'
$miembros | Format-Table -AutoSize

$prim = Get-PrimarioActual
$cluster = Invoke-Command -ComputerName $prim -ArgumentList $c.Cluster {
    param($n)
    [ordered]@{
        Nodos    = @(Get-ClusterNode | Select-Object Name, @{n='Estado';e={[string]$_.State}})
        Grupos   = @(Get-ClusterGroup | Select-Object Name, OwnerNode, @{n='Estado';e={[string]$_.State}})
        Quorum   = [string](Get-ClusterQuorum).QuorumResource
    }
}
Write-Paso 'Grupos del cluster'
$cluster.Grupos | Format-Table -AutoSize

$conteo = Invoke-Sql -Servidor $c.Listener -BaseDatos $c.BaseDatos -Consulta 'SELECT Prueba, NodoRegistro, COUNT(*) AS Pedidos FROM dbo.Pedidos GROUP BY Prueba, NodoRegistro ORDER BY MIN(FechaRegistro)'
Write-Paso 'Pedidos registrados por prueba y nodo'
$conteo | Format-Table -AutoSize

Save-Resultado -Nombre ("estado-{0}-{1}" -f $Etiqueta, (Get-Date -Format 'yyyyMMdd-HHmmss')) -Objeto ([ordered]@{
    Etiqueta = $Etiqueta; Primario = $prim; AG = $ag; MiembrosCluster = $miembros
    Cluster = $cluster; VentasPorPrueba = $conteo; Fecha = (Get-Date).ToString('s') }) | Out-Null
