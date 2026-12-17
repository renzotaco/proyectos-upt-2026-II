. C:\ops\lib.ps1
C:\ops\nuevavm.ps1 -N SRV-STORAGE -Vlans 40,50 -Ini 1GB -Max 2GB
1..6 | % { if($_ -in 3,4){ C:\ops\nuevavm.ps1 -N "NODO$_" -Vlans 10,30,40 -Base V:\BASE\nodo.vhdx -Ini 2GB -Min 1GB -Max 6GB } else { C:\ops\nuevavm.ps1 -N "NODO$_" -Vlans 10,30,40 -Base V:\BASE\nodo.vhdx -Ini 1GB -Min 768MB -Max 3GB } }
$todas=@('SRV-STORAGE')+(1..6|%{"NODO$_"})
Esperar-VM $todas -Seg 900
foreach($n in $todas){
 $u=[int]($n -replace '\D','0'); if($n -eq 'SRV-STORAGE'){$h=10}else{$h=10+[int]$n.Substring(4)}
 Invoke-Command -VMName $n -Credential $CL -ArgumentList $h {
  param($h)
  foreach($p in Get-NetAdapterAdvancedProperty -DisplayName 'Hyper-V Network Adapter Name'){
    $v=$p.DisplayValue; if($p.Name -ne $v){ Rename-NetAdapter -Name $p.Name -NewName $v }
    $id=$v -replace '\D',''
    Set-NetIPInterface -InterfaceAlias $v -Dhcp Disabled
    Remove-NetIPAddress -InterfaceAlias $v -Confirm:$false -EA 0
    $a=@{InterfaceAlias=$v;IPAddress="172.30.$id.$h";PrefixLength=24}
    if($id -eq '10' -or ($id -eq '50')){ $a.DefaultGateway="172.30.$id.1" }
    New-NetIPAddress @a | Out-Null
    if($id -eq '10'){ Set-DnsClientServerAddress -InterfaceAlias $v -ServerAddresses 172.30.10.10 } else { Set-DnsClient -InterfaceAlias $v -RegisterThisConnectionsAddress $false; if($id -ne '50'){ Set-NetAdapterBinding -Name $v -ComponentID ms_tcpip6 -Enabled $false } }
  }
  Set-NetFirewallRule -DisplayGroup 'File and Printer Sharing','Remote Desktop','Windows Remote Management' -Enabled True -EA 0
  Enable-NetFirewallRule -Name FPS-ICMP4-ERQ-In,CoreNet-Diag-ICMP4-EchoRequest-In -EA 0
  Set-ItemProperty 'HKLM:\System\CurrentControlSet\Control\Terminal Server' fDenyTSConnections 0
  powercfg /setactive 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c
  "$env:COMPUTERNAME " + ((Get-NetIPAddress -AddressFamily IPv4 | ? IPAddress -like '172*').IPAddress -join ' ')
 } }
