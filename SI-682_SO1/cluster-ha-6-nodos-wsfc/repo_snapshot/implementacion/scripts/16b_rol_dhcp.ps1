. C:\ops\lib.ps1
Invoke-Command -VMName (1..6|%{"NODO$_"}) -Credential $CD { Set-ItemProperty HKLM:\SOFTWARE\Microsoft\ServerManager\Roles\12 ConfigurationState 2 -EA 0; netsh dhcp add securitygroups | Out-Null; Stop-Service DHCPServer -Force -EA 0; Set-Service DHCPServer -StartupType Manual }
Invoke-Command -VMName NODO5 -Credential $CD {
 $L=(Get-Volume | ? FileSystemLabel -eq DHCP).DriveLetter+':'
 if(!(Get-ClusterGroup DHCPMUNI -EA 0)){
  Add-ClusterServerRole -Name DHCPMUNI -Storage 'Disco DHCP' -StaticAddress 172.30.10.25 | ft Name,OwnerNode,State -auto
  Move-ClusterGroup DHCPMUNI -Node NODO5 | Out-Null
  New-Item -ItemType Directory "$L\DHCP\backup" -Force | Out-Null
  $r=Add-ClusterResource -Name 'Servicio DHCP' -ResourceType 'DHCP Service' -Group DHCPMUNI
  $r | Set-ClusterParameter -Multiple @{DatabasePath="$L\DHCP\";LogFilePath="$L\DHCP\";BackupPath="$L\DHCP\backup\"}
  Get-ClusterResource -Name 'Servicio DHCP' | Set-ClusterResourceDependency -Dependency "[Disco DHCP] and [$((Get-ClusterGroup DHCPMUNI | Get-ClusterResource | ? ResourceType -eq 'Network Name').Name)] and [$((Get-ClusterGroup DHCPMUNI | Get-ClusterResource | ? ResourceType -eq 'IP Address').Name)]"
  Start-ClusterResource 'Servicio DHCP' | ft Name,State -auto }
 Set-ClusterOwnerNode -Group DHCPMUNI -Owners NODO5,NODO6,NODO1
 Start-Sleep 5
 try{ Add-DhcpServerInDC -DnsName dhcpmuni.muni.local -IPAddress 172.30.10.25 -EA Stop }catch{ $_.Exception.Message }
 $s='dhcpmuni.muni.local'
 Add-DhcpServerv4Scope -ComputerName $s -Name USUARIOS -StartRange 172.30.20.50 -EndRange 172.30.21.250 -SubnetMask 255.255.254.0 -LeaseDuration 8.00:00:00 -EA 0
 Set-DhcpServerv4OptionValue -ComputerName $s -ScopeId 172.30.20.0 -Router 172.30.20.1 -DnsServer 172.30.10.10 -DnsDomain muni.local -Force
 Add-DhcpServerv4Scope -ComputerName $s -Name IMPRESORAS -StartRange 172.30.60.50 -EndRange 172.30.60.100 -SubnetMask 255.255.255.0 -EA 0
 Set-DhcpServerv4OptionValue -ComputerName $s -ScopeId 172.30.60.0 -Router 172.30.60.1
 (Get-ClusterResource 'Servicio DHCP').RestartAction=2
 $i=50; foreach($a in 'Alcaldia','Gerencia','Rentas','Tramite','Logistica','Contabilidad','RRHH','DesarrolloUrbano','RegistroCivil','TI'){ Add-DhcpServerv4Reservation -ComputerName $s -ScopeId 172.30.60.0 -IPAddress "172.30.60.$i" -ClientId ('00-15-5D-60-00-{0:X2}' -f $i) -Name "IMP-$a"; $i++ }
 Set-DhcpServerv4DnsSetting -ComputerName $s -DynamicUpdates Always -DeleteDnsRRonLeaseExpiry $true
 Get-DhcpServerv4Scope -ComputerName $s | ft ScopeId,Name,StartRange,EndRange,State -auto
 Get-ClusterGroup DHCPMUNI | Get-ClusterResource | ft Name,State,ResourceType -auto
 Get-DhcpServerInDC | ft }
