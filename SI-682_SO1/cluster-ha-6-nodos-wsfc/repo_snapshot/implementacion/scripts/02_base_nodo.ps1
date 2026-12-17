& C:\ops\base.ps1
$n='V:\BASE\nodo.vhdx'
if(!(Test-Path $n)){
 New-VHD -Path $n -ParentPath V:\BASE\ws2022core.vhdx -Differencing | Out-Null
 $r=Install-WindowsFeature -Vhd $n -IncludeManagementTools -Name Failover-Clustering,FS-FileServer,Web-Server,Web-Asp-Net45,DHCP,Print-Server,Multipath-IO,RSAT-AD-PowerShell,Windows-Server-Backup
 $r.Success; $r.FeatureResult.Name -join ','
 Set-ItemProperty $n IsReadOnly $true }
"$(Get-Date -f T) nodo.vhdx listo"
