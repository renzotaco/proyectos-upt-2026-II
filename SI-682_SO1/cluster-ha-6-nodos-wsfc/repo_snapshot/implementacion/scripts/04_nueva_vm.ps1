# Crea una VM a partir de la base: nuevavm.ps1 NODO1 -Vlans 10,30,40 -Ini 1GB -Min 768MB -Max 3GB
param([string]$N,[int[]]$Vlans=@(10),[long]$Ini=1GB,[long]$Min=768MB,[long]$Max=3GB,[int]$Cpu=2,[string]$Base='V:\BASE\ws2022core.vhdx',[long]$Estatica=0,[switch]$Cliente)
$ErrorActionPreference='Stop'
if(Get-VM $N -EA 0){ "$N ya existe"; return }
$dir="V:\VM\$N"; New-Item -ItemType Directory -Force $dir | Out-Null
$vhd="$dir\$N.vhdx"; New-VHD -Path $vhd -ParentPath $Base -Differencing | Out-Null
$pw=(Get-Content C:\ops\clave.txt -Raw)
$extra=if($Cliente){"<LocalAccounts><LocalAccount wcm:action=`"add`" xmlns:wcm=`"http://schemas.microsoft.com/WMIConfig/2002/State`"><Name>soporte</Name><Group>Administrators</Group><Password><Value>$pw</Value><PlainText>true</PlainText></Password></LocalAccount></LocalAccounts>"}else{''}
$un=@"
<?xml version="1.0" encoding="utf-8"?>
<unattend xmlns="urn:schemas-microsoft-com:unattend"><settings pass="specialize">
<component name="Microsoft-Windows-Shell-Setup" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS"><ComputerName>$N</ComputerName><TimeZone>SA Pacific Standard Time</TimeZone></component></settings>
<settings pass="oobeSystem">
<component name="Microsoft-Windows-International-Core" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS"><InputLocale>080a:0000080a</InputLocale><SystemLocale>en-US</SystemLocale><UILanguage>en-US</UILanguage><UserLocale>es-PE</UserLocale></component>
<component name="Microsoft-Windows-Shell-Setup" processorArchitecture="amd64" publicKeyToken="31bf3856ad364e35" language="neutral" versionScope="nonSxS"><OOBE><HideEULAPage>true</HideEULAPage><HideOnlineAccountScreens>true</HideOnlineAccountScreens><HideWirelessSetupInOOBE>true</HideWirelessSetupInOOBE><ProtectYourPC>3</ProtectYourPC></OOBE><UserAccounts><AdministratorPassword><Value>$pw</Value><PlainText>true</PlainText></AdministratorPassword>$extra</UserAccounts></component></settings></unattend>
"@
$v=Mount-VHD $vhd -Passthru | Get-Disk | Get-Partition | ? Type -eq Basic
if(!$v.DriveLetter){ $v | Add-PartitionAccessPath -AssignDriveLetter; $v=Get-Partition -DiskNumber $v.DiskNumber -PartitionNumber $v.PartitionNumber }
$p="$($v.DriveLetter):\Windows\Panther"; New-Item -ItemType Directory -Force $p | Out-Null
[IO.File]::WriteAllText("$p\unattend.xml",$un); Dismount-VHD $vhd
New-VM -Name $N -Generation 2 -MemoryStartupBytes $Ini -VHDPath $vhd -Path V:\VM | Out-Null
if($Estatica){ Set-VMMemory $N -DynamicMemoryEnabled $false -StartupBytes $Estatica } else { Set-VMMemory $N -DynamicMemoryEnabled $true -MinimumBytes $Min -StartupBytes $Ini -MaximumBytes $Max -Buffer 10 }
Set-VM $N -ProcessorCount $Cpu -AutomaticCheckpointsEnabled $false -CheckpointType Disabled -AutomaticStopAction ShutDown -AutomaticStartAction Nothing
Remove-VMNetworkAdapter -VMName $N
foreach($l in $Vlans){ Add-VMNetworkAdapter -VMName $N -Name "VLAN$l" -SwitchName SW-MUNI -DeviceNaming On; Set-VMNetworkAdapterVlan -VMName $N -VMNetworkAdapterName "VLAN$l" -Access -VlanId $l }
Start-VM $N; "$N iniciado"
