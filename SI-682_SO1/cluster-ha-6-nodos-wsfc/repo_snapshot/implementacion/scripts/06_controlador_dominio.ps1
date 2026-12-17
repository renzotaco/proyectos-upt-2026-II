. C:\ops\lib.ps1
while(!(Test-Path V:\BASE\ws2022gui.vhdx) -or !(gi V:\BASE\ws2022gui.vhdx).IsReadOnly){ Start-Sleep 5 }
C:\ops\nuevavm.ps1 -N SRV-DC -Vlans 10 -Base V:\BASE\ws2022gui.vhdx -Ini 2GB -Min 1536MB -Max 4GB
Esperar-VM SRV-DC -Seg 900
Invoke-Command -VMName SRV-DC -Credential $CL -ArgumentList $pw {
 param($pw); $ProgressPreference='SilentlyContinue'
 $a=(Get-NetAdapter)[0]; Rename-NetAdapter $a.Name VLAN10
 Set-NetIPInterface -InterfaceAlias VLAN10 -Dhcp Disabled
 New-NetIPAddress -InterfaceAlias VLAN10 -IPAddress 172.30.10.10 -PrefixLength 24 -DefaultGateway 172.30.10.1 | Out-Null
 Set-DnsClientServerAddress -InterfaceAlias VLAN10 -ServerAddresses 127.0.0.1
 (Install-WindowsFeature AD-Domain-Services,DNS,RSAT-Clustering,RSAT-DHCP,RSAT-Print-Services,GPMC,Web-Mgmt-Console -IncludeManagementTools).Success
 Install-ADDSForest -DomainName muni.local -DomainNetbiosName MUNI -InstallDns -SafeModeAdministratorPassword $pw -Force -NoRebootOnCompletion:$true -WarningAction SilentlyContinue | fl Status,Message
}
Restart-VM SRV-DC -Force -Wait -For Heartbeat
$t=Get-Date
do{ Start-Sleep 10; $ok=try{ Invoke-Command -VMName SRV-DC -Credential $CD {(Get-ADDomain -EA Stop).DNSRoot} -EA Stop }catch{} }until($ok -or ((Get-Date)-$t).TotalMinutes -gt 12)
"dominio: $ok en $([int]((Get-Date)-$t).TotalSeconds) s"
