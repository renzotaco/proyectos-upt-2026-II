<#
  PRUEBA CP-09 - Respaldo y restauracion aislada  (en DC-SRV01)
  1. Cadena de respaldo completo + diferencial + registro en \\DC-SRV01\Backups (fuera del AG).
  2. Se simula un error humano: DELETE de los pedidos registrados por el cliente en CP-04.
  3. Se comprueba que el borrado tambien se replico (la replica copia errores: riesgo R4).
  4. Se restaura la cadena como BD_Operaciones_Restaurada, se valida con DBCC CHECKDB
     y se recuperan las filas.
#>
Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
$c = Get-LabConfig
$db = $c.BaseDatos
$sello = Get-Date -Format 'yyyyMMdd-HHmmss'
$base = "$($c.CarpetaRespaldos)\$db-$sello"
$full = "$base-full.bak"; $dif = "$base-dif.bak"; $trn = "$base-log.trn"
$prim = Get-PrimarioActual
Write-Paso "Primario actual: $prim"

$filtro = "Prueba LIKE 'CP-04%'"
function Get-Conteo([string]$Servidor, [string]$Base, [string]$Donde = '1=1') {
    (Invoke-Sql -Servidor $Servidor -BaseDatos $Base -Consulta "SELECT COUNT(*) AS N FROM dbo.Pedidos WHERE $Donde")[0].N
}

# 1. Cadena de respaldos (con pedidos nuevos entre cada uno)
function Add-PedidoControl([string]$Evento) {
    Invoke-Sql -Servidor $c.Listener -BaseDatos $db -Consulta "INSERT dbo.Pedidos (IdOperacion, IdCliente, Total, Prueba) VALUES (NEWID(), 1, 10, 'CP-09-control'); INSERT dbo.BitacoraPruebas (Prueba, Evento) VALUES ('CP-09', N'$Evento');" | Out-Null
}
$t0 = Get-Date
Invoke-Sql -Servidor $c.Listener -Consulta "BACKUP DATABASE [$db] TO DISK = N'$full' WITH INIT, COMPRESSION, CHECKSUM" -Timeout 900 | Out-Null
Add-PedidoControl 'Cambio posterior al completo'
Invoke-Sql -Servidor $c.Listener -Consulta "BACKUP DATABASE [$db] TO DISK = N'$dif' WITH DIFFERENTIAL, INIT, COMPRESSION, CHECKSUM" -Timeout 900 | Out-Null
Add-PedidoControl 'Cambio posterior al diferencial'
Invoke-Sql -Servidor $c.Listener -Consulta "BACKUP LOG [$db] TO DISK = N'$trn' WITH INIT, COMPRESSION, CHECKSUM" -Timeout 900 | Out-Null
$tBackup = [math]::Round(((Get-Date) - $t0).TotalSeconds, 1)
foreach ($f in $full, $dif, $trn) { Invoke-Sql -Servidor $c.Listener -Consulta "RESTORE VERIFYONLY FROM DISK = N'$f' WITH CHECKSUM" -Timeout 900 | Out-Null }
Write-Paso "Cadena completo + diferencial + log creada y verificada en $tBackup s" 'Ok'

$antes = Get-Conteo $c.Listener $db
$enCp04 = Get-Conteo $c.Listener $db $filtro

# 2. Error humano simulado
Invoke-Sql -Servidor $c.Listener -BaseDatos $db -Consulta "INSERT dbo.BitacoraPruebas (Prueba, Evento) VALUES ('CP-09', N'Borrado accidental simulado de pedidos CP-04'); DELETE dbo.Pedidos WHERE $filtro;" | Out-Null
$despues = Get-Conteo $c.Listener $db
Write-Paso "Borrado accidental ejecutado: pedidos $antes -> $despues" 'Aviso'

# 3. El borrado tambien llego a la secundaria
Start-Sleep 3
$ag = Get-EstadoAG -Servidor $c.Listener
$ag | Format-Table Replica, Rol, Sincronizacion, UltimoCommit -AutoSize

# 4. Restauracion aislada (fuera del AG)
$dest = "$db" + '_Restaurada'
$archivos = Invoke-Sql -Servidor $prim -Consulta "RESTORE FILELISTONLY FROM DISK = N'$full'"
$moves = ($archivos | ForEach-Object {
    $dir = 'D:\SQLData\'; $ext = '.mdf'
    if ($_.Type -eq 'L') { $dir = 'E:\SQLLog\'; $ext = '.ldf' }
    "MOVE N'{0}' TO N'{1}{2}_{0}{3}'" -f $_.LogicalName, $dir, $dest, $ext }) -join ', '
$t0 = Get-Date
Invoke-Sql -Servidor $prim -Consulta "IF DB_ID(N'$dest') IS NOT NULL DROP DATABASE [$dest]; RESTORE DATABASE [$dest] FROM DISK = N'$full' WITH $moves, NORECOVERY" -Timeout 1800 | Out-Null
Invoke-Sql -Servidor $prim -Consulta "RESTORE DATABASE [$dest] FROM DISK = N'$dif' WITH NORECOVERY" -Timeout 900 | Out-Null
Invoke-Sql -Servidor $prim -Consulta "RESTORE LOG [$dest] FROM DISK = N'$trn' WITH RECOVERY" -Timeout 900 | Out-Null
$tRestore = [math]::Round(((Get-Date) - $t0).TotalSeconds, 1)
$errores = Invoke-Sql -Servidor $prim -Consulta "DBCC CHECKDB (N'$dest') WITH NO_INFOMSGS, TABLERESULTS" -Timeout 1800
$check = if (@($errores).Count -eq 0) { 'Sin errores' } else { "$(@($errores).Count) errores" }
$recup = Get-Conteo $prim $dest $filtro
$huerfanos = (Invoke-Sql -Servidor $prim -BaseDatos $dest -Consulta "SELECT COUNT(*) AS N FROM dbo.DetallePedidos d WHERE NOT EXISTS (SELECT 1 FROM dbo.Pedidos p WHERE p.IdPedido = d.IdPedido)")[0].N
Write-Paso "Restaurada $dest en $tRestore s: $recup pedidos de CP-04, DBCC CHECKDB: $check" 'Ok'

# 5. Recuperacion de las filas borradas hacia la base del AG
Invoke-Sql -Servidor $c.Listener -BaseDatos $db -Consulta @"
SET XACT_ABORT ON;
BEGIN TRANSACTION;
SET IDENTITY_INSERT dbo.Pedidos ON;
INSERT dbo.Pedidos (IdPedido, IdOperacion, IdCliente, Total, Prueba, NodoRegistro, FechaRegistro, Observacion)
SELECT r.IdPedido, r.IdOperacion, r.IdCliente, r.Total, r.Prueba, r.NodoRegistro, r.FechaRegistro, r.Observacion
FROM [$dest].dbo.Pedidos r WHERE r.$filtro AND NOT EXISTS (SELECT 1 FROM dbo.Pedidos p WHERE p.IdOperacion = r.IdOperacion);
SET IDENTITY_INSERT dbo.Pedidos OFF;
SET IDENTITY_INSERT dbo.DetallePedidos ON;
INSERT dbo.DetallePedidos (IdDetalle, IdPedido, IdProducto, Cantidad, PrecioUnitario)
SELECT d.IdDetalle, d.IdPedido, d.IdProducto, d.Cantidad, d.PrecioUnitario
FROM [$dest].dbo.DetallePedidos d JOIN [$dest].dbo.Pedidos r ON r.IdPedido = d.IdPedido
WHERE r.$filtro AND NOT EXISTS (SELECT 1 FROM dbo.DetallePedidos x WHERE x.IdDetalle = d.IdDetalle);
SET IDENTITY_INSERT dbo.DetallePedidos OFF;
INSERT dbo.BitacoraPruebas (Prueba, Evento) VALUES ('CP-09', N'Pedidos CP-04 recuperados desde la base restaurada');
COMMIT TRANSACTION;
"@ | Out-Null
$final = Get-Conteo $c.Listener $db
Write-Paso "Pedidos despues de recuperar: $final (antes del error: $antes)" 'Ok'

Save-Resultado -Nombre "CP-09-respaldo-restauracion-$sello" -Objeto ([ordered]@{
    Prueba = 'CP-09-respaldo-restauracion'; Primario = $prim; Respaldos = @($full, $dif, $trn)
    SegundosRespaldo = $tBackup; SegundosRestauracion = $tRestore; CheckDB = $check; DetallesHuerfanos = $huerfanos
    PedidosAntes = $antes; PedidosCP04 = $enCp04; PedidosTrasBorrado = $despues
    EstadoAGTrasBorrado = $ag; BaseRestaurada = $dest; PedidosCP04Recuperados = $recup; PedidosFinal = $final
    Conclusion = $(if ($final -eq $antes -and $check -eq 'Sin errores') { 'La restauracion aislada fue integra y recupero las filas que la replica habia copiado como borradas' } else { 'Revisar: totales o integridad no coinciden' })
    Fecha = (Get-Date).ToString('s') }) | Out-Null
