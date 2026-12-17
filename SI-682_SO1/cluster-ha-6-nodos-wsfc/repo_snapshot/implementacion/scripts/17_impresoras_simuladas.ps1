. C:\ops\lib.ps1
C:\ops\nuevavm.ps1 -N IMPRESORAS -Vlans 60 -Ini 768MB -Min 512MB -Max 1GB -Cpu 1
Stop-VM IMPRESORAS -TurnOff -Force; Set-VMNetworkAdapter IMPRESORAS -StaticMacAddress 00155D600032; Start-VM IMPRESORAS
Esperar-VM IMPRESORAS -Seg 900
Invoke-Command -VMName IMPRESORAS -Credential $CL {
 $n=(Get-NetAdapter | select -First 1).Name
 netsh interface ipv4 set interface "$n" dhcpstaticipcoexistence=enabled | Out-Null
 51..59 | % { New-NetIPAddress -InterfaceAlias $n -IPAddress "172.30.60.$_" -PrefixLength 24 -SkipAsSource $true -EA 0 | Out-Null }
 New-NetFirewallRule -DisplayName 'Impresora 9100' -Direction Inbound -Protocol TCP -LocalPort 9100 -Action Allow | Out-Null
 Enable-NetFirewallRule -Name FPS-ICMP4-ERQ-In
 md C:\Impresos -Force | Out-Null
 Set-Content C:\Impresos\impresora.ps1 @'
$l=New-Object Net.Sockets.TcpListener ([Net.IPAddress]::Any),9100; $l.Start()
$nom='ALCALDIA','GERENCIA','RENTAS','TRAMITE','LOGISTICA','CONTABILIDAD','RRHH','URBANO','REGISTROCIVIL','TI'
while($true){ try{ $c=$l.AcceptTcpClient(); $c.ReceiveTimeout=15000; $u=[int]($c.Client.LocalEndPoint.Address.ToString().Split('.')[3]); $s=$c.GetStream(); $m=New-Object IO.MemoryStream; $b=New-Object byte[] 65536
 try{ while(($k=$s.Read($b,0,$b.Length)) -gt 0){ $m.Write($b,0,$k) } }catch{}
 if($m.Length){ $f="C:\Impresos\$($nom[$u-50])_$(Get-Date -f yyyyMMdd_HHmmss_fff).txt"; [IO.File]::WriteAllBytes($f,$m.ToArray()); Add-Content C:\Impresos\registro.csv "$(Get-Date -f s),$($nom[$u-50]),$($c.Client.RemoteEndPoint.Address),$($m.Length)" }; $c.Close() }catch{ Start-Sleep 1 } }
'@
 Register-ScheduledTask Impresora -Action (New-ScheduledTaskAction -Execute powershell.exe -Argument '-NoProfile -ExecutionPolicy Bypass -File C:\Impresos\impresora.ps1') -Trigger (New-ScheduledTaskTrigger -AtStartup) -User SYSTEM -Settings (New-ScheduledTaskSettingsSet -ExecutionTimeLimit 0 -RestartCount 99 -RestartInterval (New-TimeSpan -Minutes 1)) -Force | Out-Null
 Start-ScheduledTask Impresora; Start-Sleep 15
 Get-NetIPAddress -AddressFamily IPv4 | ft IPAddress,PrefixOrigin -auto | out-string
 "puerto: " + [bool](Get-NetTCPConnection -LocalPort 9100 -State Listen -EA 0) }
