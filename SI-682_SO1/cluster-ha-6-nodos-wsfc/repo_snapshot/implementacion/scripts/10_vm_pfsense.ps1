# VM del cortafuegos: WAN + VLAN 10, 20, 50 y 60
$iso='V:\ISO\pfsense.iso'
if(!(Test-Path $iso)){ $i=[IO.File]::OpenRead("$iso.gz"); $o=[IO.File]::Create($iso); $g=New-Object IO.Compression.GzipStream($i,[IO.Compression.CompressionMode]::Decompress); $g.CopyTo($o); $o.Close(); $i.Close() }
$n='FW-MUNI'
New-VM $n -Generation 2 -MemoryStartupBytes 1GB -NewVHDPath "V:\VM\$n\$n.vhdx" -NewVHDSizeBytes 16GB -Path V:\VM | Out-Null
Set-VMMemory $n -DynamicMemoryEnabled $false
Set-VM $n -ProcessorCount 2 -CheckpointType Disabled -AutomaticStopAction ShutDown
Set-VMFirmware $n -EnableSecureBoot Off
Remove-VMNetworkAdapter -VMName $n
Add-VMNetworkAdapter -VMName $n -Name WAN -SwitchName WAN-NAT -StaticMacAddress 00155D500001
$m=@{10='00155D500010';20='00155D500020';50='00155D500050';60='00155D500060'}
foreach($l in 10,20,50,60){ Add-VMNetworkAdapter -VMName $n -Name "VLAN$l" -SwitchName SW-MUNI -StaticMacAddress $m[$l]; Set-VMNetworkAdapterVlan -VMName $n -VMNetworkAdapterName "VLAN$l" -Access -VlanId $l }
$d=Add-VMDvdDrive $n -Path $iso -Passthru; Set-VMFirmware $n -FirstBootDevice $d
Start-VM $n; Get-VM $n | ft Name,State
