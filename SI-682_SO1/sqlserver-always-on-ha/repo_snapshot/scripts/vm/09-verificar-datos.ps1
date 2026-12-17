<#
  VERIFICACION DE DATOS (RPO)  (en DC-SRV01, despues de cada prueba)
  Compara las ventas que el cliente recibio como confirmadas (CSV de 07-cliente-carga.ps1)
  con las filas que existen en BD_Operaciones a traves del listener.
    - Perdidas  : confirmadas por el cliente pero ausentes en la base  -> RPO > 0
    - Duplicadas: el mismo IdOperacion registrado mas de una vez         -> error de reintento
    - Huerfanas : filas en la base cuyo intento el cliente vio como ERROR y nunca reintento con exito
#>
param([Parameter(Mandatory)][string]$Csv)
Import-Module (Join-Path $PSScriptRoot 'HALab.psm1') -Force
$c = Get-LabConfig

$filas = Import-Csv $Csv
$confirmadas = @($filas | Where-Object { $_.Estado -like 'OK*' } | Select-Object -ExpandProperty IdOperacion -Unique)
$todas = @($filas | Select-Object -ExpandProperty IdOperacion -Unique)
$nombrePrueba = (Split-Path $Csv -Leaf) -replace '-\d{8}-\d{6}-cliente\.csv$', ''

$enBase = Invoke-Sql -Servidor $c.Listener -BaseDatos $c.BaseDatos -Consulta "SELECT CONVERT(varchar(36), IdOperacion) AS Op, COUNT(*) AS N, MIN(NodoRegistro) AS Nodo FROM dbo.Pedidos WHERE Prueba = '$nombrePrueba' GROUP BY IdOperacion"
$mapa = @{}; foreach ($r in $enBase) { $mapa[$r.Op.ToLower()] = $r }

$perdidas  = @($confirmadas | Where-Object { -not $mapa.ContainsKey($_.ToLower()) })
$duplicada = @($enBase | Where-Object { $_.N -gt 1 })
$huerfanas = @($todas | Where-Object { $confirmadas -notcontains $_ -and $mapa.ContainsKey($_.ToLower()) })
$porNodo = @($enBase | Group-Object Nodo | ForEach-Object { [pscustomobject]@{ Nodo = $_.Name; Filas = $_.Count } })

$r = [ordered]@{
    Prueba = $nombrePrueba; ArchivoCSV = (Split-Path $Csv -Leaf)
    OperacionesConfirmadasCliente = $confirmadas.Count; FilasEnBase = @($enBase).Count
    Perdidas = $perdidas.Count; Duplicadas = $duplicada.Count; ConfirmadasSinRespuesta = $huerfanas.Count
    FilasPorNodo = $porNodo; ServidorConsultado = (Get-PrimarioActual)
    Conclusion = $(if ($perdidas.Count -eq 0 -and $duplicada.Count -eq 0) { 'Sin perdida ni duplicacion de operaciones confirmadas (RPO = 0)' } else { 'Revisar: hay operaciones perdidas o duplicadas' })
    Fecha = (Get-Date).ToString('s')
}
$r.GetEnumerator() | Where-Object { $_.Key -ne 'FilasPorNodo' } | Format-Table -AutoSize
$porNodo | Format-Table
$color = 'Ok'; if ($perdidas.Count -or $duplicada.Count) { $color = 'Error' }
Write-Paso $r.Conclusion $color
Save-Resultado -Nombre ("{0}-verificacion-{1}" -f $nombrePrueba, (Get-Date -Format 'yyyyMMdd-HHmmss')) -Objeto $r | Out-Null
