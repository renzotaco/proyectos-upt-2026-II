. C:\ops\lib.ps1
Invoke-Command -VMName NODO1 -Credential $CD { Grant-ClusterAccess -User 'MUNI\SRV-DC$' -ReadOnly | Out-Null
 $n=@{ARCHIVOS='NODO1','NODO2','NODO3';tramite='NODO2','NODO3','NODO4';SQLMUNI='NODO3','NODO4';intranet='NODO4','NODO5','NODO6';DHCPMUNI='NODO5','NODO6','NODO1';IMPRESION='NODO6','NODO1','NODO2'}
 foreach($g in $n.Keys){ Set-ClusterOwnerNode -Group $g -Owners $n[$g] }
 Get-ClusterResource | ? Name -like 'SQL Server CEIP*' | % { $_.RestartAction=1 }
 Get-ClusterGroup | Get-ClusterOwnerNode | ft ClusterObject,OwnerNodes -auto | out-string }
Invoke-Command -VMName SRV-DC -Credential $CD {
 Set-Content C:\Operacion\alertas.ps1 @'
# Vigila nodos y roles del cluster cada 10 s; avisa por correo y deja registro (RF-11, P-13)
$prev=@{}; $cfg='C:\Operacion\correo.xml'; $log='C:\Registros\alertas.log'
if(![Diagnostics.EventLog]::SourceExists('Alertas MUNI')){ New-EventLog -LogName Application -Source 'Alertas MUNI' }
function Avisar($asunto,$texto){
 Add-Content $log "$(Get-Date -f s) $asunto | $texto"; Write-EventLog Application 'Alertas MUNI' -EventId 100 -EntryType Warning -Message "$asunto`r`n$texto"
 if(Test-Path $cfg){ $c=Import-Clixml $cfg
  for($i=0;$i -lt 5;$i++){ try{ Send-MailMessage -SmtpServer $c.Servidor -Port $c.Puerto -UseSsl -Credential $c.Credencial -From $c.De -To $c.Para -Subject "[CLU-MUNI] $asunto" -Body $texto -Encoding ([Text.Encoding]::UTF8) -EA Stop; Add-Content $log "$(Get-Date -f s) correo enviado"; break }catch{ Add-Content $log "$(Get-Date -f s) correo fallido: $($_.Exception.Message)"; Start-Sleep 15 } } } }
[Net.ServicePointManager]::SecurityProtocol='Tls12'; $fallos=0
while($true){
 try{ $e=@{}; Get-ClusterNode -Cluster CLU-MUNI -EA Stop | % { $e["Nodo $($_.Name)"]="$($_.State)" }
  Get-ClusterGroup -Cluster CLU-MUNI -EA Stop | ? Name -ne 'Available Storage' | % { $e["Rol $($_.Name)"]="$($_.State) en $($_.OwnerNode.Name)" }
  if($fallos -ge 3){ Avisar 'El cluster vuelve a responder' "Sin respuesta durante $($fallos*10) s aprox." }; $fallos=0
  if($prev.Count){ $d=@(); $g=$false; foreach($k in $e.Keys | sort){ if($prev[$k] -ne $e[$k] -and $e[$k] -notmatch 'Pending|Joining'){ $d+="${k}: $($prev[$k]) -> $($e[$k])" ; if($e[$k] -match 'Down|Offline|Failed'){$g=$true} } elseif($e[$k] -match 'Pending|Joining'){ $e[$k]=$prev[$k] } }
   if($d){ Avisar $(if($g){'ALERTA: caida detectada'}else{'Cambio de estado'}) (($d -join "`r`n")+"`r`nHora: $(Get-Date -f 'dd/MM/yyyy HH:mm:ss')") } }
  $prev=$e }catch{ $fallos++; if($fallos -eq 3){ Avisar 'ALERTA: el cluster no responde' $_.Exception.Message } }
 Start-Sleep 10 }
'@
 Register-ScheduledTask 'Alertas del cluster' -Action (New-ScheduledTaskAction -Execute powershell.exe -Argument '-NoProfile -ExecutionPolicy Bypass -File C:\Operacion\alertas.ps1') -Trigger (New-ScheduledTaskTrigger -AtStartup) -User SYSTEM -RunLevel Highest -Settings (New-ScheduledTaskSettingsSet -ExecutionTimeLimit 0 -RestartCount 99 -RestartInterval (New-TimeSpan -Minutes 1)) -Force | Out-Null
 Start-ScheduledTask 'Alertas del cluster'; Start-ScheduledTask 'Respaldo estado del sistema'; 'alertas y respaldo del DC lanzados' }
"== CAU"
Tarea-Dom NODO1 cau @'
Install-WindowsFeature RSAT-Clustering-PowerShell,RSAT-Clustering-Mgmt -EA 0 | Out-Null
try{ if(!(Get-CauClusterRole -ClusterName CLU-MUNI -EA 0)){ Add-CauClusterRole -ClusterName CLU-MUNI -DaysOfWeek Saturday -WeeksOfMonth 2 -StartDate '2027-01-09 23:00' -MaxFailedNodes 1 -MaxRetriesPerNode 2 -EnableFirewallRules -Force -EA Stop | Out-Null }; Get-CauClusterRole -ClusterName CLU-MUNI | ft -auto }catch{ "$_" }
'@
"== arranque"
$a=New-ScheduledTaskAction -Execute powershell.exe -Argument '-NoProfile -ExecutionPolicy Bypass -File C:\ops\arrancar.ps1'
$t=New-ScheduledTaskTrigger -AtStartup; $t.Delay='PT45S'
Register-ScheduledTask ArranqueOrden -Action $a -Trigger $t -Principal (New-ScheduledTaskPrincipal -UserId "$env:COMPUTERNAME\ADMIN_HOST" -LogonType S4U -RunLevel Highest) -Settings (New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Hours 1)) -Force | ft TaskName,State
Get-VM | Set-VM -AutomaticStartAction Nothing
