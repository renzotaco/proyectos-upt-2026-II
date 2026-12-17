. C:\ops\lib.ps1
"== colector"
Invoke-Command -VMName SRV-DC -Credential $CD {
 wecutil qc /q:true | Out-Null; md C:\Registros\syslog,C:\Operacion -Force | Out-Null
 wevtutil sl ForwardedEvents /ms:2147483648 /rt:true /ab:true /lfn:C:\Registros\ForwardedEvents.evtx 2>$null
 wevtutil sl Security /ms:1073741824
 Set-Content C:\Operacion\sub.xml @'
<Subscription xmlns="http://schemas.microsoft.com/2006/03/windows/events/subscription"><SubscriptionId>Nodos del cluster</SubscriptionId><SubscriptionType>SourceInitiated</SubscriptionType><Description>FailoverClustering, Security y System de los nodos</Description><Enabled>true</Enabled><Uri>http://schemas.microsoft.com/wbem/wsman/1/windows/EventLog</Uri><ConfigurationMode>Custom</ConfigurationMode><Delivery Mode="Push"><Batching><MaxItems>20</MaxItems><MaxLatencyTime>30000</MaxLatencyTime></Batching><PushSettings><Heartbeat Interval="60000"/></PushSettings></Delivery><Query><![CDATA[<QueryList><Query Id="0"><Select Path="Microsoft-Windows-FailoverClustering/Operational">*</Select></Query><Query Id="1"><Select Path="System">*[System[(Level=1 or Level=2 or Level=3) or Provider[@Name='Microsoft-Windows-FailoverClustering']]]</Select></Query><Query Id="2"><Select Path="Security">*[System[(EventID=4624 or EventID=4625 or EventID=4648 or EventID=4663 or EventID=4740 or EventID=1102)]]</Select></Query></QueryList>]]></Query><ReadExistingEvents>false</ReadExistingEvents><TransportName>http</TransportName><ContentFormat>RenderedText</ContentFormat><Locale Language="en-US"/><LogFile>ForwardedEvents</LogFile><AllowedSourceNonDomainComputers/><AllowedSourceDomainComputers>O:NSG:BAD:P(A;;GA;;;DC)(A;;GA;;;NS)S:</AllowedSourceDomainComputers></Subscription>
'@
 wecutil ds 'Nodos del cluster' 2>$null; wecutil cs C:\Operacion\sub.xml
 Set-Content C:\Operacion\syslog.ps1 @'
# Receptor de syslog de pfSense; un archivo por dia, 90 dias
$u=New-Object Net.Sockets.UdpClient 514; $e=New-Object Net.IPEndPoint ([Net.IPAddress]::Any),0; $d=''
while($true){ try{ $b=$u.Receive([ref]$e); $h=Get-Date -f yyyy-MM-dd
 if($h -ne $d){ $d=$h; Get-ChildItem C:\Registros -Recurse -File | ? LastWriteTime -lt (Get-Date).AddDays(-90) | Remove-Item -Force -EA 0 }
 [IO.File]::AppendAllText("C:\Registros\syslog\$h.log","$(Get-Date -f s) $($e.Address) $([Text.Encoding]::UTF8.GetString($b).Trim())`r`n") }catch{ Start-Sleep 1 } }
'@
 if(!(Get-NetFirewallRule -DisplayName 'Syslog 514' -EA 0)){ New-NetFirewallRule -DisplayName 'Syslog 514' -Direction Inbound -Protocol UDP -LocalPort 514 -Action Allow | Out-Null }
 Register-ScheduledTask 'Receptor syslog' -Action (New-ScheduledTaskAction -Execute powershell.exe -Argument '-NoProfile -ExecutionPolicy Bypass -File C:\Operacion\syslog.ps1') -Trigger (New-ScheduledTaskTrigger -AtStartup) -User SYSTEM -Settings (New-ScheduledTaskSettingsSet -ExecutionTimeLimit 0 -RestartCount 99 -RestartInterval (New-TimeSpan -Minutes 1)) -Force | Out-Null
 Start-ScheduledTask 'Receptor syslog' }
"== nodos"
Invoke-Command -VMName (1..6|%{"NODO$_"}) -Credential $CD {
 $p='HKLM:\SOFTWARE\Policies\Microsoft\Windows\EventLog\EventForwarding\SubscriptionManager'; New-Item $p -Force | Out-Null
 Set-ItemProperty $p '1' 'Server=http://srv-dc.muni.local:5985/wsman/SubscriptionManager/WEC,Refresh=60'
 Add-LocalGroupMember 'Event Log Readers' 'NT AUTHORITY\NETWORK SERVICE' -EA 0
 wevtutil sl Security /ms:268435456; auditpol /set /category:'{69979849-797A-11D9-BED3-505054503030}' /success:enable /failure:enable | Out-Null
 gpupdate /force | Out-Null; Restart-Service WinRM -Force }
Start-Sleep 60
Invoke-Command -VMName SRV-DC -Credential $CD { wecutil gr 'Nodos del cluster'; (Get-WinEvent ForwardedEvents -MaxEvents 5 -EA 0)|ft TimeCreated,MachineName,Id -auto|out-string; dir C:\Registros\syslog|ft Name,Length|out-string }
