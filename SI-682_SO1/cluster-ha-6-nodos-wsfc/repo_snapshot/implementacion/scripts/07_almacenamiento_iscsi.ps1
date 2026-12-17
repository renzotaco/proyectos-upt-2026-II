. C:\ops\lib.ps1
$d='V:\VM\SRV-STORAGE\DATOS.vhdx'
if(!(Test-Path $d)){ New-VHD $d -SizeBytes 120GB -Dynamic | Out-Null; Add-VMHardDiskDrive -VMName SRV-STORAGE -Path $d }
Invoke-Command -VMName SRV-STORAGE -Credential $CL {
 $ProgressPreference='SilentlyContinue'
 (Install-WindowsFeature FS-iSCSITarget-Server -IncludeManagementTools).Success
 $k=Get-Disk | ? PartitionStyle -eq RAW
 if($k){ $k | Initialize-Disk -PartitionStyle GPT -PassThru | New-Partition -UseMaximumSize -DriveLetter S | Format-Volume -FileSystem NTFS -AllocationUnitSize 65536 -NewFileSystemLabel LUN -Confirm:$false | Out-Null }
 New-Item -ItemType Directory S:\LUN -Force | Out-Null
 if(!(Get-IscsiServerTarget -TargetName CLU-MUNI -EA 0)){ New-IscsiServerTarget -TargetName CLU-MUNI -InitiatorIds (11..16|%{"IPAddress:172.30.40.$_"}) | Out-Null }
 $l=[ordered]@{Testigo=1;Archivos=40;SQLDatos=30;SQLRegistro=10;Web=10;DHCP=2;Impresion=5}
 foreach($n in $l.Keys){ $p="S:\LUN\$n.vhdx"; if(!(Test-Path $p)){ New-IscsiVirtualDisk -Path $p -SizeBytes ($l[$n]*1GB) -Description $n | Out-Null; Add-IscsiVirtualDiskTargetMapping -TargetName CLU-MUNI -Path $p } }
 Get-IscsiTargetServerSetting | % Portals | ? {$_ -notlike '172.30.40*'} | Out-Null
 Set-IscsiTargetServerPortal -IPAddress 172.30.50.10 -Enabled $false -EA 0
 (Get-IscsiServerTarget CLU-MUNI).LunMappings | ft Lun,Path -auto | Out-String
}
