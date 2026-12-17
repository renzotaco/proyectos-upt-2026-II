# Conmutadores: SW-MUNI (VLAN 10/20/30/40/50/60) y WAN-NAT (salida de pfSense)
Set-VMHost -VirtualHardDiskPath V:\VM -VirtualMachinePath V:\VM
if(!(Get-VMSwitch SW-MUNI -EA 0)){ New-VMSwitch SW-MUNI -SwitchType Internal | Out-Null; Set-VMNetworkAdapterVlan -ManagementOS -VMNetworkAdapterName SW-MUNI -Access -VlanId 50; New-NetIPAddress -InterfaceAlias 'vEthernet (SW-MUNI)' -IPAddress 172.30.50.5 -PrefixLength 24 | Out-Null }
if(!(Get-VMSwitch WAN-NAT -EA 0)){ New-VMSwitch WAN-NAT -SwitchType Internal | Out-Null; New-NetIPAddress -InterfaceAlias 'vEthernet (WAN-NAT)' -IPAddress 192.168.250.1 -PrefixLength 24 | Out-Null; New-NetNat -Name NatLab -InternalIPInterfaceAddressPrefix 192.168.250.0/24 | Out-Null }
Get-VMSwitch | ft Name,SwitchType -auto; Get-NetIPAddress -AddressFamily IPv4 | ft InterfaceAlias,IPAddress -auto
