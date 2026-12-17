. C:\ops\lib.ps1
$k=(Get-Content C:\ops\clave.txt -Raw)
"== NAS"
if(!(Test-Path V:\VM\SRV-STORAGE\NAS.vhdx)){ New-VHD V:\VM\SRV-STORAGE\NAS.vhdx -SizeBytes 200GB -Dynamic | Out-Null; Add-VMHardDiskDrive SRV-STORAGE -Path V:\VM\SRV-STORAGE\NAS.vhdx }
if(!(Test-Path V:\VM\SRV-DC\RespaldoDC.vhdx)){ New-VHD V:\VM\SRV-DC\RespaldoDC.vhdx -SizeBytes 60GB -Dynamic | Out-Null; Add-VMHardDiskDrive SRV-DC -Path V:\VM\SRV-DC\RespaldoDC.vhdx }
Invoke-Command -VMName SRV-STORAGE -Credential $CL -ArgumentList $pw { param($pw)
 Get-Disk | ? PartitionStyle -eq RAW | % { $_ | Initialize-Disk -PartitionStyle GPT -PassThru | New-Partition -UseMaximumSize -DriveLetter N | Format-Volume -FileSystem NTFS -NewFileSystemLabel NAS -Confirm:$false | Out-Null }
 foreach($u in 'svc-sql','svc-respaldo'){ if(!(Get-LocalUser $u -EA 0)){ New-LocalUser $u -Password $pw -PasswordNeverExpires -Description 'Cuenta para recibir respaldos' | Out-Null } }
 foreach($d in 'Archivos','SQL','Web','DHCP','SRV-DC'){ md "N:\Respaldos\$d" -Force | Out-Null }
 icacls N:\Respaldos /inheritance:r /grant 'SYSTEM:(OI)(CI)F' 'Administrators:(OI)(CI)F' 'svc-respaldo:(OI)(CI)M' | Out-Null
 icacls N:\Respaldos\SQL /grant 'svc-sql:(OI)(CI)M' | Out-Null; icacls N:\Respaldos /grant 'svc-sql:RX' | Out-Null
 if(!(Get-SmbShare Respaldos -EA 0)){ New-SmbShare Respaldos -Path N:\Respaldos -ChangeAccess svc-sql,svc-respaldo -FullAccess Administrators -EncryptData $true | Out-Null }
 md C:\Operacion -Force | Out-Null
 "SRV-STORAGE NAS: " + (Get-Volume N).FileSystemLabel }
"== cuentas"
Invoke-Command -VMName SRV-DC -Credential $CD -ArgumentList $pw { param($pw)
 if(!(Get-ADUser -Filter "SamAccountName -eq 'svc-respaldo'")){ New-ADUser svc-respaldo -SamAccountName svc-respaldo -UserPrincipalName svc-respaldo@muni.local -Path 'OU=Administradores,OU=MUNICIPALIDAD,DC=muni,DC=local' -AccountPassword $pw -Enabled $true -PasswordNeverExpires $true -Description 'Cuenta de respaldos' }
 Add-ADGroupMember 'DHCP Administrators' svc-respaldo -EA 0
 Get-Disk | ? PartitionStyle -eq RAW | % { $_ | Initialize-Disk -PartitionStyle GPT -PassThru | New-Partition -UseMaximumSize -DriveLetter R | Format-Volume -FileSystem NTFS -NewFileSystemLabel RespaldoDC -Confirm:$false | Out-Null }
 Install-WindowsFeature Windows-Server-Backup,RSAT-Clustering | Out-Null; md C:\Operacion -Force | Out-Null
 Register-ScheduledTask 'Respaldo estado del sistema' -Action (New-ScheduledTaskAction -Execute cmd.exe -Argument '/c wbadmin start systemstatebackup -backupTarget:R: -quiet > C:\Operacion\respaldo.log 2>&1 & wbadmin delete systemstatebackup -keepVersions:30 -quiet >> C:\Operacion\respaldo.log 2>&1') -Trigger (New-ScheduledTaskTrigger -Daily -At 21:00) -User SYSTEM -RunLevel Highest -Force | Out-Null
 if(!(Get-SmbShare RespaldoDC$ -EA 0)){ New-SmbShare RespaldoDC$ -Path R:\ -ReadAccess svc-respaldo,'Domain Admins' | Out-Null }
 'SRV-DC listo' }
"== tareas en los nodos"
Invoke-Command -VMName (1..6|%{"NODO$_"}) -Credential $CD -ArgumentList $k { param($k)
 Add-LocalGroupMember Administrators 'MUNI\svc-respaldo' -EA 0; md C:\Operacion -Force | Out-Null
 Set-Content C:\Operacion\respaldo.ps1 @'
# Respaldo diario: cada nodo copia solo los roles que aloja en ese momento
$nas='\\172.30.40.10\Respaldos'; $f=Get-Date -f yyyyMMdd_HHmm; $yo=$env:COMPUTERNAME
function Log($t){ Add-Content C:\Operacion\respaldo.log "$(Get-Date -f s) $t" }
function Duenio($g){ (Get-ClusterGroup $g -EA 0).OwnerNode.Name -eq $yo }
if(Duenio ARCHIVOS){ $v=(Get-Volume -FileSystemLabel Archivos).DriveLetter; $d="$nas\Archivos\$f"; md $d -Force | Out-Null
 wbadmin start backup "-backupTarget:$d" "-include:${v}:\Areas,${v}:\Compartido" -vssFull -quiet | Out-File C:\Operacion\wbadmin.log; Log "ARCHIVOS codigo $LASTEXITCODE" }
if(Duenio intranet){ $d="$nas\Web\web_$f"; robocopy C:\ClusterStorage\Web $d /E /R:1 /W:2 /NP /LOG:C:\Operacion\robocopy_web.log | Out-Null; $a=@(Get-ChildItem C:\ClusterStorage\Web -Recurse -File -Force).Count; $b=@(Get-ChildItem $d -Recurse -File -Force).Count; Log "WEB $b de $a archivos, $(if($a -eq $b){'CORRECTO'}else{'INCOMPLETO'})" }
if(Duenio DHCPMUNI){ Export-DhcpServer -ComputerName dhcpmuni.muni.local -Leases -File "$nas\DHCP\dhcp_$f.xml" -Force; Log "DHCP $?" }
'@
 Register-ScheduledTask 'Respaldo diario' -Action (New-ScheduledTaskAction -Execute powershell.exe -Argument '-NoProfile -ExecutionPolicy Bypass -File C:\Operacion\respaldo.ps1') -Trigger (New-ScheduledTaskTrigger -Daily -At 20:00) -User MUNI\svc-respaldo -Password $k -RunLevel Highest -Force | Out-Null
 # La copia de SRV-DC la lanza el nodo que aloja ARCHIVOS: desde SRV-STORAGE reiniciaba ese servidor (falla de lsass.exe)
 Set-Content C:\Operacion\copia_dc.ps1 @'
if((Get-ClusterGroup ARCHIVOS -EA 0).OwnerNode.Name -ne $env:COMPUTERNAME){ return }
robocopy \\172.30.10.10\RespaldoDC$ \\172.30.40.10\Respaldos\SRV-DC /MIR /XD 'System Volume Information' '$RECYCLE.BIN' /R:2 /W:5 /NP /LOG:C:\Operacion\robocopy_dc.log | Out-Null
Add-Content C:\Operacion\respaldo.log "$(Get-Date -f s) SRV-DC robocopy $LASTEXITCODE (menos de 8 es correcto)"
'@
 Register-ScheduledTask 'Copia de SRV-DC' -Action (New-ScheduledTaskAction -Execute powershell.exe -Argument '-NoProfile -ExecutionPolicy Bypass -File C:\Operacion\copia_dc.ps1') -Trigger (New-ScheduledTaskTrigger -Daily -At 22:30) -User MUNI\svc-respaldo -Password $k -RunLevel Highest -Force | Out-Null
 "$env:COMPUTERNAME tareas " + ((Get-ScheduledTask 'Respaldo diario','Copia de SRV-DC').State -join ', ') }
"== retencion"
Invoke-Command -VMName SRV-STORAGE -Credential $CL -ArgumentList $k { param($k)
 Add-LocalGroupMember Administrators svc-respaldo -EA 0
 Set-Content C:\Operacion\nas.ps1 @'
# Aplica la retencion de la Tabla 16
$h=Get-Date
Get-ChildItem N:\Respaldos\Archivos,N:\Respaldos\Web -Directory | ? CreationTime -lt $h.AddDays(-30) | Remove-Item -Recurse -Force
Get-ChildItem N:\Respaldos\SQL -File | ? LastWriteTime -lt $h.AddDays(-30) | Remove-Item -Force
Get-ChildItem N:\Respaldos\DHCP -File | ? LastWriteTime -lt $h.AddDays(-30) | Remove-Item -Force
Add-Content C:\Operacion\nas.log "$(Get-Date -f s) retencion aplicada"
'@
 Register-ScheduledTask 'Retencion de respaldos' -Action (New-ScheduledTaskAction -Execute powershell.exe -Argument '-NoProfile -ExecutionPolicy Bypass -File C:\Operacion\nas.ps1') -Trigger (New-ScheduledTaskTrigger -Daily -At 22:00) -User "$env:COMPUTERNAME\svc-respaldo" -Password $k -RunLevel Highest -Force | Out-Null; 'NAS listo' }
