. C:\ops\lib.ps1
Invoke-Command -VMName (1..6|%{"NODO$_"}) -Credential $CD {
 sc.exe failure MSiSCSI reset= 86400 actions= restart/3000/restart/5000/restart/10000 | Out-Null; sc.exe failureflag MSiSCSI 1 | Out-Null
 sc.exe config MSiSCSI depend= RpcSs/RpcEptMapper/Tcpip start= auto | Out-Null
 $d=(Get-ItemProperty HKLM:\SYSTEM\CurrentControlSet\Services\ClusSvc).DependOnService; if($d -notcontains 'MSiSCSI'){ sc.exe config ClusSvc depend= ((@($d)+'MSiSCSI') -join '/') | Out-Null }
 # Antes de que arranque el cluster: comprueba que esten los discos compartidos y, si faltan, reconecta
 md C:\Operacion -Force|Out-Null
 Set-Content C:\Operacion\discos.ps1 @'
$f=(Get-Date).AddMinutes(4); $log='C:\Operacion\discos.log'
while((Get-Date) -lt $f){ $n=@(Get-Disk | ? BusType -eq iSCSI).Count; if($n -ge 7){ Add-Content $log "$(Get-Date -f s) $n discos"; break }
 if((Get-Service MSiSCSI).Status -ne 'Running'){ Start-Service MSiSCSI -EA 0 }
 if(!(Get-IscsiSession -EA 0)){ Get-IscsiTarget -EA 0 | ? IsConnected -eq $false | Connect-IscsiTarget -IsPersistent $true -EA 0 | Out-Null }; Update-HostStorageCache -EA 0; Add-Content $log "$(Get-Date -f s) esperando discos ($n)"; Start-Sleep 5 }
if((Get-Service ClusSvc).Status -ne 'Running'){ Start-Service ClusSvc -EA 0 }
Start-Sleep 60
# Si el cluster no se formo, el servicio se reinicia una vez
try{ Get-ClusterNode -EA Stop | Out-Null }catch{ Add-Content $log "$(Get-Date -f s) reinicio de ClusSvc"; Stop-Service ClusSvc -Force -EA 0; Start-Sleep 3; Get-Process clussvc -EA 0 | Stop-Process -Force; Start-Service ClusSvc -EA 0 }
'@
 Register-ScheduledTask 'Discos compartidos' -Action (New-ScheduledTaskAction -Execute powershell.exe -Argument '-NoProfile -ExecutionPolicy Bypass -File C:\Operacion\discos.ps1') -Trigger (New-ScheduledTaskTrigger -AtStartup) -User SYSTEM -RunLevel Highest -Force | Out-Null
 "$env:COMPUTERNAME discos iscsi: $(@(Get-Disk | ? BusType -eq iSCSI).Count) | depende de: $((Get-ItemProperty HKLM:\SYSTEM\CurrentControlSet\Services\ClusSvc).DependOnService -join ',')" }
Invoke-Command -VMName NODO1 -Credential $CD { Get-ClusterGroup | ft Name,OwnerNode,State -auto }
gc C:\ops\arranque.log -tail 12
