. C:\ops\lib.ps1
"== archivo"
$t=Get-Date
Invoke-Command -VMName NODO1 -Credential $CD -ArgumentList (gc C:\ops\clave.txt -Raw) { param($k)
 $f='G:\Areas\Rentas\LEEME.txt'; $h=(Get-FileHash $f).Hash; Remove-Item $f; "borrado, existe: $(Test-Path $f)"
 net use \\172.30.40.10\Respaldos $k /user:svc-respaldo | Out-Null
 $d=(dir \\172.30.40.10\Respaldos\Archivos -Directory | sort Name | select -Last 1).FullName
 $v=(wbadmin get versions "-backupTarget:$d" | sls 'Version identifier: (.+)').Matches[0].Groups[1].Value.Trim(); "version $v"
 wbadmin start recovery "-version:$v" "-backupTarget:$d" -machine:$env:COMPUTERNAME -itemType:File "-items:$f" '-recoveryTarget:G:\Areas\Rentas' -overwrite:Overwrite -quiet | select -Last 4
 net use \\172.30.40.10\Respaldos /delete | Out-Null
 "recuperado identico: " + ((Get-FileHash $f).Hash -eq $h); icacls $f | select -First 3 }
"segundos: $([int]((Get-Date)-$t).TotalSeconds)"
"== tabla"
$t=Get-Date
Tarea-Dom NODO3 p11 @'
function Sql($t,$db='master'){ $c=New-Object Data.SqlClient.SqlConnection "Server=SQLMUNI;Database=$db;Integrated Security=true"; $c.Open(); foreach($b in ($t -split '(?m)^\s*GO\s*$')){ if($b.Trim()){ $q=$c.CreateCommand(); $q.CommandText=$b; $q.CommandTimeout=300; $a=New-Object Data.SqlClient.SqlDataAdapter $q; $d=New-Object Data.DataTable; [void]$a.Fill($d); if($d.Rows.Count){$d|ft -auto} } }; $c.Close() }
Sql "IF OBJECT_ID('BD_TRAMITE.dbo.PruebaP11') IS NOT NULL DROP TABLE BD_TRAMITE.dbo.PruebaP11; SELECT TOP 10 IdExpediente,Asunto INTO BD_TRAMITE.dbo.PruebaP11 FROM BD_TRAMITE.dbo.Expedientes; SELECT COUNT(*) antes FROM BD_TRAMITE.dbo.PruebaP11; EXEC msdb.dbo.sp_start_job 'Respaldo completo diario'"
Start-Sleep 15
Sql "DROP TABLE BD_TRAMITE.dbo.PruebaP11"
Sql @"
DECLARE @f NVARCHAR(260)=(SELECT TOP 1 physical_device_name FROM msdb.dbo.backupmediafamily m JOIN msdb.dbo.backupset b ON b.media_set_id=m.media_set_id WHERE b.database_name='BD_TRAMITE' AND b.type='D' ORDER BY b.backup_finish_date DESC);
RESTORE DATABASE BD_TRAMITE_REST FROM DISK=@f WITH REPLACE, MOVE 'BD_TRAMITE' TO 'F:\SQL\Datos\BD_TRAMITE_REST.mdf', MOVE 'BD_TRAMITE_log' TO 'H:\SQL\Registro\BD_TRAMITE_REST.ldf';
SELECT * INTO BD_TRAMITE.dbo.PruebaP11 FROM BD_TRAMITE_REST.dbo.PruebaP11;
DROP DATABASE BD_TRAMITE_REST;
SELECT COUNT(*) recuperadas FROM BD_TRAMITE.dbo.PruebaP11; DROP TABLE BD_TRAMITE.dbo.PruebaP11;
"@
'@
"segundos: $([int]((Get-Date)-$t).TotalSeconds)"
