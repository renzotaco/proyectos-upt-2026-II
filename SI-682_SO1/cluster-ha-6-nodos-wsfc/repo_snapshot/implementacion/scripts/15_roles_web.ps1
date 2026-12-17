. C:\ops\lib.ps1
"== cuenta administrada gmsa"
Invoke-Command -VMName SRV-DC -Credential $CD {
 if(!(Get-KdsRootKey)){ Add-KdsRootKey -EffectiveTime (Get-Date).AddHours(-10) | Out-Null }
 $n='NODO2','NODO3','NODO4' | % { Get-ADComputer $_ }
 if(!(Get-ADServiceAccount -Filter "Name -eq 'svc-tramite'")){ New-ADServiceAccount svc-tramite -DNSHostName svc-tramite.muni.local -PrincipalsAllowedToRetrieveManagedPassword $n -Description 'Grupo de aplicaciones del sistema de tramite' }
 (Get-ADServiceAccount svc-tramite).SamAccountName }
"== CSV"
Tarea-Dom NODO4 csv1 @'
if(!(Get-ClusterSharedVolume)){ Move-ClusterGroup 'Available Storage' -Node NODO4 | Out-Null; Add-ClusterSharedVolume 'Disco Web' | Out-Null }
$v=(Get-ClusterSharedVolume).SharedVolumeInfo.FriendlyVolumeName; if($v -ne 'C:\ClusterStorage\Web'){ Rename-Item $v Web }
(Get-ClusterSharedVolume).SharedVolumeInfo.FriendlyVolumeName
$b='C:\ClusterStorage\Web'; 'tramite','intranet','claves' | % { md "$b\$_" -Force | Out-Null }
icacls "$b\tramite" /grant '*S-1-5-32-568:(OI)(CI)RX' 'MUNI\svc-tramite$:(OI)(CI)RX' | Out-Null
icacls "$b\intranet" /grant '*S-1-5-32-568:(OI)(CI)RX' '*S-1-5-17:(OI)(CI)RX' | Out-Null
icacls "$b\claves" /inheritance:r /grant 'SYSTEM:(OI)(CI)F' 'Administrators:(OI)(CI)F' 'MUNI\svc-tramite$:(OI)(CI)M' | Out-Null
'@
"== contenido"
$s=New-PSSession -VMName NODO4 -Credential $CD
Copy-Item C:\ops\tramite.zip,C:\ops\intranet.zip C:\ops\ -ToSession $s
Invoke-Command $s { Expand-Archive C:\ops\tramite.zip C:\ClusterStorage\Web\tramite -Force; Expand-Archive C:\ops\intranet.zip C:\ClusterStorage\Web\intranet -Force; (dir C:\ClusterStorage\Web -Recurse -File).Count }
Remove-PSSession $s
"== IIS en los nodos"
Invoke-Command -VMName NODO2,NODO3,NODO4,NODO5,NODO6 -Credential $CD -ArgumentList (gc C:\ops\sitio_tramite.vbs -Raw),(gc C:\ops\sitio_intranet.vbs -Raw) { param($t,$i)
 Import-Module WebAdministration
 md C:\ops,C:\Windows\Cluster\Sitios,C:\inetpub\nodo -Force | Out-Null
 Set-Content C:\Windows\Cluster\Sitios\tramite.vbs $t -Encoding ASCII; Set-Content C:\Windows\Cluster\Sitios\intranet.vbs $i -Encoding ASCII
 Get-Website 'Default Web Site' -EA 0 | Remove-Website
 $e=$env:COMPUTERNAME
 $l=@(); if($e -in 'NODO2','NODO3','NODO4'){$l+=,@('Tramite','172.30.10.22')}; if($e -in 'NODO4','NODO5','NODO6'){$l+=,@('Intranet','172.30.10.24')}
 foreach($x in $l){ $n=$x[0]
  if(!(Test-Path "IIS:\AppPools\$n")){ New-WebAppPool $n | Out-Null }
  Set-ItemProperty "IIS:\AppPools\$n" managedRuntimeVersion ''; Set-ItemProperty "IIS:\AppPools\$n" startMode AlwaysRunning; Set-ItemProperty "IIS:\AppPools\$n" autoStart $false
  Set-ItemProperty "IIS:\AppPools\$n" processModel.idleTimeout ([TimeSpan]::Zero); Set-ItemProperty "IIS:\AppPools\$n" recycling.periodicRestart.time ([TimeSpan]::Zero)
  if($n -eq 'Tramite'){ Set-ItemProperty "IIS:\AppPools\$n" processModel -Value @{identityType=3;userName='MUNI\svc-tramite$';password=''} }
  if(!(Get-Website $n)){ New-Website $n -PhysicalPath "C:\ClusterStorage\Web\$($n.ToLower())" -ApplicationPool $n -IPAddress $x[1] -Port 80 | Out-Null; Stop-Website $n }
  Set-ItemProperty "IIS:\Sites\$n" serverAutoStart $false
  if($n -eq 'Intranet'){ if(!(Get-WebVirtualDirectory -Site $n -Name nodo)){ New-WebVirtualDirectory -Site $n -Name nodo -PhysicalPath C:\inetpub\nodo | Out-Null } } }
 Set-Content C:\inetpub\nodo\nodo.js "document.addEventListener('DOMContentLoaded',function(){var f=document.querySelector('footer')||document.body,d=document.createElement('p');d.textContent='Atendido por $e';d.style.cssText='text-align:center;font-size:.85rem;opacity:.85;margin:0;padding:.6rem';f.appendChild(d);});" -Encoding ASCII
 "$e sitios: " + ((Get-Website | % { $_.Name+' '+$_.state }) -join ', ') + ' ancm=' + [bool](Get-WebGlobalModule AspNetCoreModuleV2) }
"== roles"
Tarea-Dom NODO4 roles1 @'
foreach($x in @('tramite','172.30.10.22',@('NODO2','NODO3','NODO4')),@('intranet','172.30.10.24',@('NODO4','NODO5','NODO6'))){ $n=$x[0]
 if(!(Get-ClusterGroup $n -EA 0)){ Add-ClusterServerRole -Name $n -StaticAddress $x[1] -WarningAction SilentlyContinue | Out-Null
  $g=(Get-ClusterGroup $n)
  Add-ClusterResource "Sitio $n" -ResourceType 'Generic Script' -Group $n | Out-Null
  Get-ClusterResource "Sitio $n" | Set-ClusterParameter ScriptFilepath "C:\Windows\Cluster\Sitios\$n.vbs"
  Add-ClusterResourceDependency "Sitio $n" $n | Out-Null }
 Set-ClusterOwnerNode -Group $n -Owners $x[2]
 Get-ClusterResource | ? OwnerGroup -eq $n | % { Set-ClusterOwnerNode -Resource $_.Name -Owners $x[2] }
 (Get-ClusterGroup $n).FailoverThreshold=50
 Move-ClusterGroup $n -Node $x[2][0] | Out-Null; Start-ClusterGroup $n | Out-Null }
Get-ClusterGroup | ft Name,OwnerNode,State -auto; Get-ClusterResource | ? State -ne Online | ft Name,State
'@
