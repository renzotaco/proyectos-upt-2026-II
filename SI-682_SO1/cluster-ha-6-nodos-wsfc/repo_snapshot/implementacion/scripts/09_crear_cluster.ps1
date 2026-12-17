. C:\ops\lib.ps1
$nodos=1..6|%{"NODO$_"}
"$(Get-Date -f T) uniendo al dominio"
Invoke-Command -VMName $nodos -Credential $CL -ArgumentList $CD { param($c)
 if(!(gcim Win32_ComputerSystem).PartOfDomain){
  for($i=0;$i -lt 10;$i++){ try{ Add-Computer -DomainName muni.local -Credential $c -EA Stop -WarningAction SilentlyContinue; "$env:COMPUTERNAME unido"; break }catch{ if($i -eq 9){"$env:COMPUTERNAME $($_.Exception.Message)"}; Start-Sleep 6 } } } }
Restart-VM $nodos -Force -Wait -For Heartbeat
Start-Sleep 20
Esperar-VM $nodos -C $CD
"$(Get-Date -f T) creando CLU-MUNI"
Invoke-Command -VMName NODO1 -Credential $CD { (Get-Service ClusSvc -EA 0).Status; hostname }
# Se ejecuta como tarea del dominio para evitar el doble salto de credenciales
Invoke-Command -VMName NODO1 -Credential $CD -ArgumentList (Get-Content C:\ops\clave.txt -Raw) { param($k)
 New-Item -ItemType Directory C:\ops -Force | Out-Null
 Set-Content C:\ops\c.ps1 @'
$ProgressPreference='SilentlyContinue'
$n=1..6|%{"NODO$_"}
New-Cluster -Name CLU-MUNI -Node $n -StaticAddress 172.30.10.20 -NoStorage -Force -WarningAction SilentlyContinue | ft Name
Get-ClusterAvailableDisk | Add-ClusterDisk | Out-Null
(Get-ClusterNetwork) | % { $r=$_; switch -Wildcard ($r.Address){ '172.30.10.0'{$r.Name='PRODUCCION';$r.Role=3} '172.30.30.0'{$r.Name='LATIDO';$r.Role=1} '172.30.40.0'{$r.Name='ISCSI';$r.Role=0} } }
Get-ClusterResource | ? ResourceType -eq 'Physical Disk' | ft Name,State,OwnerGroup -auto
Get-ClusterNode | ft Name,State,NodeWeight -auto
Get-ClusterNetwork | ft Name,Role,Address -auto
'@
 schtasks /create /tn clu /tr "cmd /c powershell -NoProfile -ExecutionPolicy Bypass -File C:\ops\c.ps1 > C:\ops\c.out 2>&1" /sc once /st 00:00 /ru MUNI\Administrator /rp $k /rl highest /f | Out-Null
 schtasks /run /tn clu | Out-Null
 do{ Start-Sleep 5 }while((schtasks /query /tn clu /fo csv /nh) -match 'Running')
 Get-Content C:\ops\c.out
}
"$(Get-Date -f T) fin"
