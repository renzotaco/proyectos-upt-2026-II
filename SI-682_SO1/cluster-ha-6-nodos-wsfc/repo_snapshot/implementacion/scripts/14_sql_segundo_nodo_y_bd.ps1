. C:\ops\lib.ps1
$pwd=(Get-Content C:\ops\clave.txt -Raw)
"$(Get-Date -f T) agregando NODO4"
Tarea-Dom NODO4 sqladd @"
`$p=Start-Process W:\setup.exe -ArgumentList '/Q /IACCEPTSQLSERVERLICENSETERMS /ACTION=AddNode /INSTANCENAME=MSSQLSERVER /FAILOVERCLUSTERGROUP=SQLMUNI /CONFIRMIPDEPENDENCYCHANGE=0 /SQLSVCACCOUNT=MUNI\svc-sql /SQLSVCPASSWORD="$pwd" /AGTSVCACCOUNT=MUNI\svc-sqlagent /AGTSVCPASSWORD="$pwd" /UPDATEENABLED=False /SKIPRULES=Cluster_VerifyForErrors' -Wait -PassThru -NoNewWindow
"codigo `$(`$p.ExitCode)"
Get-Content 'C:\Program Files\Microsoft SQL Server\160\Setup Bootstrap\Log\Summary.txt' | select -First 30
"@
Invoke-Command -VMName NODO4 -Credential $CD { Remove-Item C:\ops\sqladd.ps1 }
"$(Get-Date -f T) fin NODO4"
Invoke-Command -VMName SRV-DC -Credential $CD { foreach($s in 'SQLMUNI.muni.local','SQLMUNI.muni.local:1433','SQLMUNI','SQLMUNI:1433'){ setspn -S "MSSQLSvc/$s" 'MUNI\svc-sql' | select -Last 1 } }
$s=New-PSSession -VMName NODO3 -Credential $CD; Copy-Item C:\ops\01_esquema.sql,C:\ops\02_datos_ficticios.sql C:\ops\ -ToSession $s; Remove-PSSession $s
Tarea-Dom NODO3 sqlbd @'
Get-ClusterResource | ? OwnerGroup -eq SQLMUNI | % { Set-ClusterOwnerNode -Resource $_.Name -Owners NODO3,NODO4 }
Set-ClusterOwnerNode -Group SQLMUNI -Owners NODO3,NODO4; (Get-ClusterGroup SQLMUNI).FailoverThreshold=50
foreach($n in 'NODO3','NODO4'){ Invoke-Command -ComputerName $n { if(!(Get-NetFirewallRule -DisplayName 'SQL Server 1433' -EA 0)){ New-NetFirewallRule -DisplayName 'SQL Server 1433' -Direction Inbound -Protocol TCP -LocalPort 1433 -RemoteAddress 172.30.10.0/24,172.30.50.0/24 -Action Allow | Out-Null } } }
function Sql($t,$db='master'){ $c=New-Object Data.SqlClient.SqlConnection "Server=SQLMUNI;Database=$db;Integrated Security=true"; $c.Open(); foreach($b in ($t -split '(?m)^\s*GO\s*$')){ if($b.Trim()){ $q=$c.CreateCommand(); $q.CommandText=$b; $q.CommandTimeout=120; $a=New-Object Data.SqlClient.SqlDataAdapter $q; $d=New-Object Data.DataTable; [void]$a.Fill($d); if($d.Rows.Count){$d|ft -auto} } }; $c.Close() }
Sql "EXEC sp_configure 'show advanced options',1; RECONFIGURE; EXEC sp_configure 'max server memory (MB)',1536; RECONFIGURE;"
Sql (Get-Content C:\ops\01_esquema.sql -Raw -Encoding UTF8)
Sql (Get-Content C:\ops\02_datos_ficticios.sql -Raw -Encoding UTF8)
Sql @"
ALTER DATABASE BD_TRAMITE SET RECOVERY FULL;
IF SUSER_ID('MUNI\svc-tramite$') IS NULL CREATE LOGIN [MUNI\svc-tramite$] FROM WINDOWS;
GO
USE BD_TRAMITE;
IF USER_ID('MUNI\svc-tramite$') IS NULL CREATE USER [MUNI\svc-tramite$] FOR LOGIN [MUNI\svc-tramite$];
ALTER ROLE db_datareader ADD MEMBER [MUNI\svc-tramite$]; ALTER ROLE db_datawriter ADD MEMBER [MUNI\svc-tramite$];

"@
Sql "SELECT SERVERPROPERTY('ComputerNamePhysicalNetBIOS') nodo, COUNT(*) expedientes FROM BD_TRAMITE.dbo.Expedientes"
Sql "SELECT auth_scheme,net_transport FROM sys.dm_exec_connections WHERE session_id=@@SPID"
'@
"$(Get-Date -f T) listo"
