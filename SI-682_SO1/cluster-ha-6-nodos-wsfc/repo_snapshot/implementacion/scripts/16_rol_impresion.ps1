. C:\ops\lib.ps1
$areas='ALCALDIA','GERENCIA','RENTAS','TRAMITE','LOGISTICA','CONTABILIDAD','RRHH','URBANO','REGISTROCIVIL','TI'
"== DNS"
Invoke-Command -VMName SRV-DC -Credential $CD { if(!(Get-DnsServerResourceRecord muni.local -Name impresion -RRType A -EA 0)){ Add-DnsServerResourceRecordA -ZoneName muni.local -Name impresion -IPv4Address 172.30.10.26 } }
"== disco y grupo"
Tarea-Dom NODO6 imp1 @'
if(!(Get-ClusterGroup IMPRESION -EA 0)){ Add-ClusterGroup IMPRESION | Out-Null
 Move-ClusterResource 'Disco Impresion' -Group IMPRESION | Out-Null
 Add-ClusterResource 'IP IMPRESION' -ResourceType 'IP Address' -Group IMPRESION | Out-Null
 Get-ClusterResource 'IP IMPRESION' | Set-ClusterParameter -Multiple @{Address='172.30.10.26';SubnetMask='255.255.255.0';Network='PRODUCCION';EnableDhcp=0} }
Move-ClusterGroup IMPRESION -Node NODO6 | Out-Null; Start-ClusterGroup IMPRESION | Out-Null
Get-Volume | ? FileSystemLabel | ft DriveLetter,FileSystemLabel -auto
'@
"== colas en los tres nodos"
foreach($n in 'NODO6','NODO1','NODO2'){ Invoke-Command -VMName $n -Credential $CD -ArgumentList (,$areas) { param($areas)
 $k='HKLM:\SYSTEM\CurrentControlSet\Services\LanmanServer\Parameters'; Set-ItemProperty $k DisableStrictNameChecking 1 -Type DWord
 Set-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Print' DnsOnWire 1 -Type DWord
 New-Item 'HKLM:\SOFTWARE\Policies\Microsoft\Windows NT\Printers' -Force | Out-Null; Set-ItemProperty 'HKLM:\SOFTWARE\Policies\Microsoft\Windows NT\Printers' RegisterSpoolerRemoteRpcEndPoint 1 -Type DWord
 Set-Service Spooler -StartupType Manual; Restart-Service Spooler
 if(!(Get-PrinterDriver 'Generic / Text Only' -EA 0)){ Add-PrinterDriver 'Generic / Text Only' }
 $i=50; foreach($a in $areas){ if(!(Get-PrinterPort "IMP-$a" -EA 0)){ Add-PrinterPort -Name "IMP-$a" -PrinterHostAddress "172.30.60.$i" -PortNumber 9100 }
  if(!(Get-Printer $a -EA 0)){ Add-Printer -Name $a -DriverName 'Generic / Text Only' -PortName "IMP-$a" -Shared -ShareName $a -Comment "Cola del area $a" -Location 'Municipalidad X' }; $i++ }
 Enable-NetFirewallRule -DisplayGroup 'File and Printer Sharing' -EA 0
 "$env:COMPUTERNAME colas: " + (Get-Printer | ? Shared).Count } }
"== servicio en cluster"
Tarea-Dom NODO6 imp2 @'
$d=((Get-ClusterGroup IMPRESION | Get-ClusterResource | ? ResourceType -eq 'Physical Disk').Name)
$l=(Get-Volume -FileSystemLabel 'Impresion' -EA 0).DriveLetter
if($l){ md "${l}:\Cola" -Force | Out-Null; foreach($n in 'NODO6','NODO1','NODO2'){ Invoke-Command -ComputerName $n -ArgumentList "${l}:\Cola" { param($r) Set-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Print\Printers' DefaultSpoolDirectory $r; Stop-Service Spooler -Force } } }
if(!(Get-ClusterResource 'Servicio de impresion' -EA 0)){ Add-ClusterResource 'Servicio de impresion' -ResourceType 'Generic Service' -Group IMPRESION | Out-Null
 Get-ClusterResource 'Servicio de impresion' | Set-ClusterParameter ServiceName Spooler
 Add-ClusterResourceDependency 'Servicio de impresion' $d | Out-Null; Add-ClusterResourceDependency 'Servicio de impresion' 'IP IMPRESION' | Out-Null }
Set-ClusterOwnerNode -Group IMPRESION -Owners NODO6,NODO1,NODO2; (Get-ClusterGroup IMPRESION).FailoverThreshold=50
Start-ClusterGroup IMPRESION | ft Name,OwnerNode,State -auto
Get-ClusterGroup IMPRESION | Get-ClusterResource | ft Name,State,ResourceType -auto
'@
