. C:\ops\lib.ps1
Invoke-Command -VMName (1..6|%{"NODO$_"}) -Credential $CL {
 $ProgressPreference='SilentlyContinue'
 Set-Service MSiSCSI -StartupType Automatic; Start-Service MSiSCSI
 $ip=(Get-NetIPAddress -InterfaceAlias VLAN40 -AddressFamily IPv4).IPAddress
 if(!(Get-IscsiTargetPortal -EA 0)){ New-IscsiTargetPortal -TargetPortalAddress 172.30.40.10 -InitiatorPortalAddress $ip | Out-Null }
 $t=Get-IscsiTarget
 if(!$t.IsConnected){ Connect-IscsiTarget -NodeAddress $t.NodeAddress -TargetPortalAddress 172.30.40.10 -InitiatorPortalAddress $ip -IsPersistent $true | Out-Null }
 Start-Sleep 3
 "$env:COMPUTERNAME $(@(Get-Disk | ? BusType -eq iSCSI).Count) discos: " + ((Get-Disk | ? BusType -eq iSCSI | sort Size | % {$_.Size/1GB}) -join ',') + " ping latido: " + (Test-Connection 172.30.30.11 -Count 1 -Quiet)
} | sort
Invoke-Command -VMName NODO1 -Credential $CL {
 $n=@{1='Testigo';40='Archivos';30='SQLDatos';2='DHCP';5='Impresion'}
 Get-Disk | ? {$_.BusType -eq 'iSCSI' -and $_.PartitionStyle -eq 'RAW'} | sort Number | % {
  $g=[int]($_.Size/1GB); $lun=(Get-CimInstance Win32_DiskDrive -Filter "Index=$($_.Number)").SCSILogicalUnit
  $et=@('Testigo','Archivos','SQLDatos','SQLRegistro','Web','DHCP','Impresion')[$lun]
  $_ | Set-Disk -IsOffline $false; $_ | Set-Disk -IsReadOnly $false
  $_ | Initialize-Disk -PartitionStyle GPT
  $au=if($et -like 'SQL*'){65536}else{4096}
  New-Partition -DiskNumber $_.Number -UseMaximumSize | Format-Volume -FileSystem NTFS -AllocationUnitSize $au -NewFileSystemLabel $et -Confirm:$false | Out-Null
  "LUN $lun $g GB -> $et" } }
