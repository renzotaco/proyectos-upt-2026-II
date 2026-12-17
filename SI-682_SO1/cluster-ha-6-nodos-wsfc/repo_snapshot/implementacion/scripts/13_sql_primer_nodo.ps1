. C:\ops\lib.ps1
$pwd=(Get-Content C:\ops\clave.txt -Raw)
Invoke-Command -VMName SRV-DC -Credential $CD -ArgumentList $pw { param($pw) foreach($u in 'svc-sql','svc-sqlagent'){ if(!(Get-ADUser -Filter "SamAccountName -eq '$u'")){ New-ADUser $u -SamAccountName $u -UserPrincipalName "$u@muni.local" -Path 'OU=Administradores,OU=MUNICIPALIDAD,DC=muni,DC=local' -AccountPassword $pw -Enabled $true -PasswordNeverExpires $true -Description 'Cuenta de servicio SQL' } } }
foreach($n in 'NODO3','NODO4'){ if(!(Get-VMDvdDrive $n)){ Add-VMDvdDrive $n -Path V:\ISO\sql2022.iso } }
Invoke-Command -VMName NODO3,NODO4 -Credential $CD { $v=Get-CimInstance Win32_Volume -Filter 'DriveType=5'; Set-CimInstance -InputObject $v -Property @{DriveLetter='W:'}; "$env:COMPUTERNAME $(Test-Path W:\setup.exe)" }
"$(Get-Date -f T) instalando SQL en NODO3"
$ini=@"
`$d='W'
Move-ClusterGroup 'Available Storage' -Node NODO3 | Out-Null
`$a='/Q','/IACCEPTSQLSERVERLICENSETERMS','/ACTION=InstallFailoverCluster','/FEATURES=SQLENGINE','/INSTANCENAME=MSSQLSERVER','/INSTANCEID=MSSQLSERVER','/FAILOVERCLUSTERGROUP=SQLMUNI','/FAILOVERCLUSTERNETWORKNAME=SQLMUNI','/FAILOVERCLUSTERIPADDRESSES=IPv4;172.30.10.23;PRODUCCION;255.255.255.0','/FAILOVERCLUSTERDISKS=Disco SQLDatos','Disco SQLRegistro','/INSTALLSQLDATADIR=F:\SQL','/SQLUSERDBDIR=F:\SQL\Datos','/SQLUSERDBLOGDIR=H:\SQL\Registro','/SQLTEMPDBDIR=F:\SQL\Temp','/SQLTEMPDBLOGDIR=H:\SQL\Temp','/SQLSVCACCOUNT=MUNI\svc-sql','/SQLSVCPASSWORD=$pwd','/AGTSVCACCOUNT=MUNI\svc-sqlagent','/AGTSVCPASSWORD=$pwd','/SQLSYSADMINACCOUNTS=MUNI\Domain Admins','/SQLCOLLATION=Modern_Spanish_CI_AI','/UPDATEENABLED=False','/SKIPRULES=Cluster_VerifyForErrors'
`$q=`$a | % { if(`$_ -match '[ ;]'){ `$k,`$v=`$_ -split '=',2; if(`$v){ "`$k=``"`$v``"" } else { "``"`$k``"" } } else { `$_ } }
`$p=Start-Process "`${d}:\setup.exe" -ArgumentList (`$q -join ' ') -Wait -PassThru -NoNewWindow
"codigo `$(`$p.ExitCode)"
Get-Content 'C:\Program Files\Microsoft SQL Server\160\Setup Bootstrap\Log\Summary.txt' | select -First 45
"@
Tarea-Dom NODO3 sqlinst $ini
"$(Get-Date -f T) listo NODO3"
Invoke-Command -VMName NODO3 -Credential $CD { Remove-Item C:\ops\sqlinst.ps1; Get-ClusterGroup | ft Name,OwnerNode,State -auto }
